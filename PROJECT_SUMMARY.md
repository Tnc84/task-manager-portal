# Task Manager Portal — Project Summary

Status curent al portalului Angular + integrare FastAPI + desktop Electron.

---

## Structure

```
task-manager-portal/
├── src/app/
│   ├── components/
│   │   ├── kanban-board/
│   │   ├── dashboard/
│   │   ├── task-list/ + task-form/
│   │   ├── project-list/ + project-form/
│   │   └── user-list/ + user-form/
│   ├── models/          # task, user, project, comment
│   ├── services/        # + current-user, actor interceptor
│   ├── app.routes.ts    # default → /board
│   └── app.config.ts
├── electron/            # desktop pack + backend launcher
├── desktop-build/       # gitignored .exe output
├── README.md
├── FEATURES.md
├── QUICK_START.md
├── GETTING_STARTED.md
├── API_DOCUMENTATION.md
└── PROJECT_SUMMARY.md
```

---

## Implemented (incl. 2025-11-26)

| Area | Status |
|------|--------|
| Dashboard To Do / In Progress / Done (clickable) | Done |
| Task CRUD + status workflow + project filter | Done |
| Kanban + CDK drag-drop | Done |
| Projects + key | Done |
| Assignee pe carduri | Done |
| Comments pe task edit | Done |
| User CRUD + Admin checkbox (`is_superuser`) | Done |
| Acting as + `X-Actor-User-Id` | Done |
| Admin-only soft delete (tasks/users) | Done |
| Deleted vizibile doar admin | Done |
| Desktop Windows pack → `desktop-build/` | Done |

---

## Routes

| Route | Component |
|-------|-----------|
| `/board` | KanbanBoard |
| `/dashboard` | Dashboard |
| `/tasks`, `/tasks/new`, `/tasks/edit/:id` | Task list/form |
| `/projects`, `/projects/new`, `/projects/edit/:id` | Project list/form |
| `/users`, `/users/new`, `/users/edit/:id` | User list/form |

---

## Soft delete model

- Coloană `deleted_at` pe `tasks` și `users`
- `DELETE` = soft delete (admin + header actor)
- `include_deleted=true` doar pentru admin
- UI: badge Deleted pe listă; Board/Dashboard filtrează active

---

## Stack

- Angular 20.3.2, TypeScript, RxJS, CDK Drag-Drop
- Electron + electron-builder
- Backend: FastAPI `Task_Manager` (`:8000`)

---

## Run

```bash
npm install
npm start                 # web → :4200
npm run electron:pack     # .exe → desktop-build/
```

Backend trebuie repornit după migrări (`deleted_at`, etc.).

---

## Docs map

1. **README** — overview + desktop + changelog
2. **FEATURES** — feature breakdown
3. **QUICK_START** / **GETTING_STARTED** — setup
4. **API_DOCUMENTATION** — contract API

---

**Last Updated**: November 26, 2025  
**Version**: 1.1.0
