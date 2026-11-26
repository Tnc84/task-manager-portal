# Task Manager Portal

Portal Angular 20 pentru gestionarea task-urilor, proiectelor și userilor, cu board Kanban și aplicație desktop Windows.

## Features

- **Kanban Board** (`/board`): coloane To Do / In Progress / Done, drag-and-drop pe status
- **Projects**: CRUD proiecte cu `key` scurt (ex. `WEB`) și legătură `project_id` pe task
- **Tasks**: workflow `todo` | `in_progress` | `done`, assignee, prioritate, due date, filtre
- **Comments**: comentarii pe pagina de edit task
- **Users**: listă clickable, create/edit, rol Admin (`is_superuser`)
- **Acting as**: selector de actor în header; trimite `X-Actor-User-Id`
- **Admin-only delete**: soft delete pe task-uri și useri; doar adminii văd înregistrările șterse
- **Dashboard**: carduri clickable To Do / In Progress / Done + recent tasks
- **Desktop Windows `.exe`**: Electron + backend FastAPI local

## Architecture

- Standalone components, OnPush unde e cazul, RxJS + BehaviorSubject
- Separation of concerns: UI în components, API în services, tipuri în models
- SOLID / DRY / KISS / YAGNI

## Getting Started

### Prerequisites

- Node.js 22.19.0+, npm 11.6.0+, Angular CLI 20.3.2
- Backend FastAPI pe `http://localhost:8000` (repo `Task_Manager`)
- PostgreSQL dacă backend-ul îl folosește

### Install & run (web)

```bash
npm install
ng serve
```

App: `http://localhost:4200` (redirect default → `/board`)

### Production build

```bash
ng build --configuration production
```

### Desktop Application (Windows `.exe`)

`.exe`-urile **nu** sunt în Git. Build local:

```bash
npm install
npm run electron:pack
```

Output în `desktop-build/` (gitignored):

| File | Description |
|------|-------------|
| `TaskManagerPortal-Portable.exe` | Portable |
| `Task Manager Portal Setup 1.0.0.exe` | Installer |

Dev Electron (fără pack):

```bash
npm run electron:dev
```

**Notes:**
- La pornire, Electron pornește și backend-ul FastAPI, apoi UI-ul
- Config SSOT: `electron/backend.config.json`
- Pentru `.exe` packaged, `backend.root` trebuie să fie **path absolut** către `Task_Manager`
- La închidere, procesul de backend pornit de app se oprește

## Project Structure

```
src/app/
├── components/
│   ├── kanban-board/       # Board DnD
│   ├── dashboard/
│   ├── task-list/
│   ├── task-form/          # + comments
│   ├── project-list/
│   ├── project-form/
│   ├── user-list/
│   └── user-form/
├── models/                 # task, user, project, comment
├── services/               # task, user, project, comment, current-user, api.config
│                           # + actor.interceptor
├── app.routes.ts
└── app.config.ts
electron/                   # main, backend-launcher, pack-win, config
```

## Routes

| Route | Description |
|-------|-------------|
| `/board` | Kanban (default) |
| `/projects`, `/projects/new`, `/projects/edit/:id` | Projects |
| `/tasks`, `/tasks/new`, `/tasks/edit/:id` | Tasks |
| `/dashboard` | Stats overview |
| `/users`, `/users/new`, `/users/edit/:id` | Users |

## Soft delete & admin

- `DELETE` pe task/user setează `deleted_at` (nu șterge fizic)
- Listările obișnuite exclud soft-deleted
- Admin cu `include_deleted=true` vede itemele șterse (badge **Deleted**) pe listele Tasks/Users
- Board, Dashboard și selectorul de actor arată doar active
- Header obligatoriu pentru acțiuni admin: `X-Actor-User-Id`

## API

Base: `http://localhost:8000/api/v1`

| Area | Endpoints |
|------|-----------|
| Users | `GET/POST /users`, `GET/PUT/DELETE /users/{id}` |
| Tasks | `GET/POST /tasks`, `GET/PUT/DELETE /tasks/{id}` (+ `project_id`, `status`, `include_deleted`) |
| Projects | `GET/POST /projects`, `GET/PUT/DELETE /projects/{id}` |
| Comments | `GET/POST /tasks/{id}/comments`, `PUT/DELETE /tasks/{id}/comments/{comment_id}` |

Detalii: `API_DOCUMENTATION.md`

## Tech stack

- Angular 20.3.2, TypeScript, RxJS
- Angular CDK Drag-Drop
- Electron + electron-builder (desktop)
- FastAPI backend (extern)

## Changelog (2025-11-26)

- Status workflow To Do / In Progress / Done (sincronizat cu `is_completed`)
- Projects + `key` + filtrare task pe proiect
- Kanban Board cu drag-and-drop
- Comments pe task
- Assignee vizibil pe carduri
- Nav: Board → Projects → Tasks → Dashboard → Users
- Acting as + delete admin-only
- Soft delete task/user; vizibil doar pentru admin
- Desktop pack → `desktop-build/`
- Fix persistare checkbox Admin (`is_superuser`)

---

**Last Updated**: November 26, 2025  
**Version**: 1.1.0
