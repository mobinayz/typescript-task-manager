import express from "express";
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from "./storage.js";
import {
  taskListPage,
  taskDetailPage,
  taskFormPage,
  deleteConfirmationPage,
  notFoundPage,
} from "./views.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);
app.use(express.urlencoded({ extended: false }));

function validId(rawId: string): number | undefined {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

app.get("/", async (_req, res, next) => {
  try {
    res.send(taskListPage(await getTasks()));
  } catch (error) { next(error); }
});

app.get("/tasks/create", (_req, res) => res.send(taskFormPage()));

app.post("/tasks/create", async (req, res, next) => {
  try {
    const title = String(req.body.title ?? "").trim();
    const description = String(req.body.description ?? "").trim();
    const dueDate = String(req.body.dueDate ?? "");
    const isCompleted = req.body.isCompleted === "on";
    if (!title || !validDate(dueDate)) {
      res.status(400).send(taskFormPage(undefined, "A title and a valid due date are required."));
      return;
    }
    if (title.length > 200) {
      res.status(400).send(taskFormPage(undefined, "Title must be 200 characters or fewer."));
      return;
    }
    await createTask({ title, description, dueDate, isCompleted });
    res.redirect("/");
  } catch (error) { next(error); }
});

app.get("/tasks/:id", async (req, res, next) => {
  try {
    const id = validId(req.params.id);
    if (!id) { res.status(404).send(notFoundPage()); return; }
    const task = await getTaskById(id);
    if (!task) { res.status(404).send(notFoundPage()); return; }
    res.send(taskDetailPage(task));
  } catch (error) { next(error); }
});

app.get("/tasks/:id/edit", async (req, res, next) => {
  try {
    const id = validId(req.params.id);
    if (!id) { res.status(404).send(notFoundPage()); return; }
    const task = await getTaskById(id);
    if (!task) { res.status(404).send(notFoundPage()); return; }
    res.send(taskFormPage(task));
  } catch (error) { next(error); }
});

app.post("/tasks/:id/edit", async (req, res, next) => {
  try {
    const id = validId(req.params.id);
    if (!id) { res.status(404).send(notFoundPage()); return; }
    const task = await getTaskById(id);
    if (!task) { res.status(404).send(notFoundPage()); return; }
    const title = String(req.body.title ?? "").trim();
    const description = String(req.body.description ?? "").trim();
    const dueDate = String(req.body.dueDate ?? "");
    const isCompleted = req.body.isCompleted === "on";
    if (!title || !validDate(dueDate)) {
      res.status(400).send(taskFormPage(task, "A title and a valid due date are required."));
      return;
    }
    if (title.length > 200) {
      res.status(400).send(taskFormPage(task, "Title must be 200 characters or fewer."));
      return;
    }
    await updateTask(id, { title, description, dueDate, isCompleted });
    res.redirect(`/tasks/${id}`);
  } catch (error) { next(error); }
});

app.get("/tasks/:id/delete", async (req, res, next) => {
  try {
    const id = validId(req.params.id);
    if (!id) { res.status(404).send(notFoundPage()); return; }
    const task = await getTaskById(id);
    if (!task) { res.status(404).send(notFoundPage()); return; }
    res.send(deleteConfirmationPage(task));
  } catch (error) { next(error); }
});

app.post("/tasks/:id/delete", async (req, res, next) => {
  try {
    const id = validId(req.params.id);
    if (!id) { res.status(404).send(notFoundPage()); return; }
    const deleted = await deleteTask(id);
    if (!deleted) { res.status(404).send(notFoundPage()); return; }
    res.redirect("/");
  } catch (error) { next(error); }
});

app.post("/tasks/:id/toggle", async (req, res, next) => {
  try {
    const id = validId(req.params.id);
    if (!id) { res.status(404).send(notFoundPage()); return; }
    const task = await getTaskById(id);
    if (!task) { res.status(404).send(notFoundPage()); return; }
    await updateTask(id, { isCompleted: !task.isCompleted });
    res.redirect("/");
  } catch (error) { next(error); }
});

app.use((_req, res) => res.status(404).send(notFoundPage()));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  res.status(500).send("<h1>500 - Internal Server Error</h1><p>Please check the server terminal.</p>");
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
