import { Task } from "./types.js";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

function layout(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mini Task Tracker</title>
  <style>
    :root { color-scheme: light; --blue:#2563eb; --dark:#172554; --muted:#64748b; }
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; max-width: 860px; margin: 36px auto; padding: 0 18px; background:#f1f5f9; color:#1e293b; }
    main { background:#fff; padding:28px; border-radius:14px; box-shadow:0 8px 30px rgba(15,23,42,.07); }
    h1 { margin-top:0; color:var(--dark); }
    h2 { margin-top:8px; }
    a, button { display:inline-block; padding:9px 13px; margin:5px 4px 5px 0; text-decoration:none; background:var(--blue); color:white; border:0; border-radius:7px; cursor:pointer; font-size:14px; }
    a.secondary { background:#475569; }
    button.danger, a.danger { background:#dc2626; }
    input, textarea { display:block; width:100%; padding:11px; margin:8px 0 16px; border:1px solid #cbd5e1; border-radius:7px; font:inherit; }
    textarea { min-height:110px; resize:vertical; }
    label { font-weight:600; }
    ul { list-style:none; padding:0; }
    li { margin:13px 0; padding:16px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:9px; }
    .task-title { font-size:18px; font-weight:700; margin-right:10px; }
    .done { color:#15803d; font-weight:700; }
    .pending { color:#b45309; font-weight:700; }
    .muted { color:var(--muted); }
    .inline-form { display:inline; }
    .inline-form button { margin-left:0; }
    .error { color:#b91c1c; background:#fef2f2; padding:10px; border-radius:7px; }
    .empty { color:var(--muted); padding:18px; background:#f8fafc; border-radius:8px; }
    .actions { margin-top:14px; }
    @media (max-width:560px) { main { padding:19px; } body { margin:18px auto; } }
  </style>
</head>
<body><main><h1>Mini Task Tracker</h1>${content}</main></body>
</html>`;
}

export function taskListPage(tasks: Task[]): string {
  const items = tasks.map((task) => `
    <li>
      <span class="task-title">${escapeHtml(task.title)}</span>
      <span class="${task.isCompleted ? "done" : "pending"}">${task.isCompleted ? "Completed" : "Pending"}</span>
      <p class="muted">Due: ${escapeHtml(task.dueDate)}</p>
      <a href="/tasks/${task.id}">Details</a>
      <form class="inline-form" action="/tasks/${task.id}/toggle" method="POST">
        <button type="submit">${task.isCompleted ? "Mark Pending" : "Mark Completed"}</button>
      </form>
    </li>`).join("");

  return layout(`
    <a href="/tasks/create">Create New Task</a>
    <h2>Task List</h2>
    ${tasks.length === 0 ? '<p class="empty">No tasks have been registered.</p>' : `<ul>${items}</ul>`}
  `);
}

export function taskDetailPage(task: Task): string {
  return layout(`
    <h2>${escapeHtml(task.title)}</h2>
    <p>${escapeHtml(task.description) || '<span class="muted">No description provided.</span>'}</p>
    <p><strong>Due date:</strong> ${escapeHtml(task.dueDate)}</p>
    <p><strong>Status:</strong> <span class="${task.isCompleted ? "done" : "pending"}">${task.isCompleted ? "Completed" : "Pending"}</span></p>
    <p class="muted"><strong>Created:</strong> ${escapeHtml(task.createdAt)}</p>
    <div class="actions">
      <a class="secondary" href="/">Back to list</a>
      <a href="/tasks/${task.id}/edit">Edit</a>
      <a class="danger" href="/tasks/${task.id}/delete">Delete</a>
    </div>
  `);
}

export function taskFormPage(task?: Task, error?: string): string {
  const isEdit = task !== undefined;
  return layout(`
    <h2>${isEdit ? "Edit Task" : "Create Task"}</h2>
    ${error ? `<p class="error">${escapeHtml(error)}</p>` : ""}
    <form action="${isEdit ? `/tasks/${task.id}/edit` : "/tasks/create"}" method="POST">
      <label for="title">Title</label>
      <input id="title" type="text" name="title" required maxlength="200" value="${escapeHtml(task?.title ?? "")}">
      <label for="description">Description</label>
      <textarea id="description" name="description">${escapeHtml(task?.description ?? "")}</textarea>
      <label for="dueDate">Due Date</label>
      <input id="dueDate" type="date" name="dueDate" required value="${escapeHtml(task?.dueDate ?? "")}">
      <label><input type="checkbox" name="isCompleted" ${task?.isCompleted ? "checked" : ""} style="display:inline;width:auto;margin-right:6px">Completed</label>
      <div><button type="submit">Save</button></div>
    </form>
    <a class="secondary" href="/">Back to list</a>
  `);
}

export function deleteConfirmationPage(task: Task): string {
  return layout(`
    <h2>Delete Task</h2>
    <p>Are you sure you want to delete <strong>${escapeHtml(task.title)}</strong>?</p>
    <form action="/tasks/${task.id}/delete" method="POST">
      <button class="danger" type="submit">Confirm Delete</button>
      <a class="secondary" href="/tasks/${task.id}">Cancel</a>
    </form>
  `);
}

export function notFoundPage(): string {
  return layout('<h2>404 - Task Not Found</h2><a href="/">Back to list</a>');
}
