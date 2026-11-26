# Features & Design Showcase

Task Manager Portal — Angular 20, Kanban, projects, comments, soft delete admin-only.

---

## Core Features

### 1. Kanban Board (`/board`)

- Coloane: **To Do**, **In Progress**, **Done**
- Drag-and-drop (Angular CDK) actualizează `status` (+ `is_completed` când e Done)
- Filtru pe proiect
- Assignee (avatar + nume) pe card
- Exclude task-urile soft-deleted

### 2. Dashboard (`/dashboard`)

- Carduri clickable: **To Do** / **In Progress** / **Done** → navigare la `/tasks?status=...`
- Quick actions: Create Task, View All Tasks
- Recent tasks (doar active)

### 3. Task Management

**List (`/tasks`)**
- Badge status (fără dropdown pe card)
- Filtre: search, project, status, priority
- Due date overdue / due-soon
- Soft-deleted: vizibile doar pentru admin (badge **Deleted**)
- Delete: doar admin

**Form (`/tasks/new`, `/tasks/edit/:id`)**
- Title, description, status, priority, assignee, project (`project_id` required), due date
- Comments pe edit: listă, add, delete
- Assignee dropdown: doar useri activi (non-deleted)

### 4. Projects

- CRUD: name, **key** (cod scurt 2–10 chars, ex. `WEB`), description
- Key = identificator scurt pe UI (chip-uri, filtre); ID numeric e auto-generat
- Task-urile se grupează pe `project_id`

### 5. User Management

- Listă clickable → edit
- Create/edit: email, username, password, full name, active, **Admin** (`is_superuser`)
- Soft delete (admin only); deleted vizibile doar adminilor
- Nu poți șterge userul cu care acționezi

### 6. Acting as (header)

- Selector de actor (useri activi)
- Trimite `X-Actor-User-Id` pe request-uri (interceptor)
- Privilegiile de admin (delete, `include_deleted`) depind de actorul selectat

### 7. Soft delete

| Actor | Delete | Vede deleted |
|-------|--------|--------------|
| Non-admin | Nu | Nu |
| Admin | Soft (`deleted_at`) | Da, pe Tasks/Users cu badge |

Board / Dashboard / actor switcher: doar active.

### 8. Desktop Windows

- Electron: pornește UI + FastAPI
- Pack: `npm run electron:pack` → `desktop-build/`
- Config: `electron/backend.config.json` (`backend.root` absolut pentru packaged app)

---

## Technical Architecture

```
KanbanBoard → TaskService (status update on drop)
TaskList / UserList → include_deleted când actor e admin
TaskForm → ProjectService + CommentService + UserService
CurrentUserService → actor + isAdmin$
ActorInterceptor → X-Actor-User-Id
```

---

## Validation (client)

- Task: title min 3, owner, project, status, priority required
- Project: name min 2, key 2–10
- User: email, username, password (create)

---

## Docs

- `README.md` — overview
- `QUICK_START.md` / `GETTING_STARTED.md` — setup
- `API_DOCUMENTATION.md` — API
- `PROJECT_SUMMARY.md` — status proiect

---

**Last Updated**: November 26, 2025
