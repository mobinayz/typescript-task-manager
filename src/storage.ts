import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Task } from "./types.js";

const DATA_FILE = join(process.cwd(), "data", "tasks.json");

async function ensureDataFile(): Promise<void> {
  await mkdir(dirname(DATA_FILE), { recursive: true });
  try {
    await readFile(DATA_FILE, "utf8");
  } catch {
    await writeFile(DATA_FILE, "[]", "utf8");
  }
}

export async function getTasks(): Promise<Task[]> {
  await ensureDataFile();
  const data = await readFile(DATA_FILE, "utf8");
  const parsed: unknown = JSON.parse(data);
  if (!Array.isArray(parsed)) {
    throw new Error("The tasks.json file must contain a JSON array.");
  }
  return parsed as Task[];
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  await ensureDataFile();
  await writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), "utf8");
}

export async function getTaskById(id: number): Promise<Task | undefined> {
  const tasks = await getTasks();
  return tasks.find((task) => task.id === id);
}

export async function createTask(
  taskData: Omit<Task, "id" | "createdAt">
): Promise<Task> {
  const tasks = await getTasks();
  const newTask: Task = {
    id: tasks.length > 0 ? Math.max(...tasks.map((task) => task.id)) + 1 : 1,
    ...taskData,
    createdAt: new Date().toISOString(),
  };
  tasks.push(newTask);
  await saveTasks(tasks);
  return newTask;
}

export async function updateTask(
  id: number,
  updates: Partial<Omit<Task, "id" | "createdAt">>
): Promise<Task | undefined> {
  const tasks = await getTasks();
  const task = tasks.find((item) => item.id === id);
  if (!task) return undefined;
  Object.assign(task, updates);
  await saveTasks(tasks);
  return task;
}

export async function deleteTask(id: number): Promise<boolean> {
  const tasks = await getTasks();
  const filteredTasks = tasks.filter((task) => task.id !== id);
  if (filteredTasks.length === tasks.length) return false;
  await saveTasks(filteredTasks);
  return true;
}
