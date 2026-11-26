# Getting Started with Task Manager Portal

## Prerequisites

- Node.js 22.19.0+, npm 11.6.0+, Angular CLI 20.3.2
- Backend Task Manager pe `http://localhost:8000`
- PostgreSQL (dacă e cerut de backend)

```bash
node --version
npm --version
ng version
```

## Setup

```bash
cd task-manager-portal
npm install
```

Verifică backend: `http://localhost:8000/docs`

```bash
npm start
```

Browser: **http://localhost:4200** → redirect la **Board**.

## Navigation

```
Board | Projects | Tasks | Dashboard | Users
[+ Acting as selector]
```

## Try these

### Board
1. Deschide `/board`
2. Filtrează pe proiect (opțional)
3. Drag un card în altă coloană → status se salvează

### Project
1. Projects → Create
2. Name + **Key** (ex. `API`) + description
3. Key = cod scurt pe UI; ID numeric e auto

### Task
1. Tasks → Create
2. Completează title, status, priority, assignee, **project**, due date
3. Edit → adaugă comments

### Admin / soft delete
1. Acting as → user Admin
2. Delete pe task sau user
3. Itemul rămâne cu badge **Deleted** doar pentru admin
4. Board / Dashboard nu îl mai arată

### Desktop
```bash
npm run electron:pack
```
Vezi `desktop-build/`. Config: `electron/backend.config.json`.

## Routes

| URL | Page |
|-----|------|
| `/board` | Kanban |
| `/projects` | Projects |
| `/tasks` | Task list |
| `/tasks/new` | Create task |
| `/tasks/edit/:id` | Edit + comments |
| `/dashboard` | Stats |
| `/users` | Users |

## Commands

```bash
npm start
npm run build
npm run electron:dev
npm run electron:pack
```

## Troubleshooting

- **Nu se încarcă datele** → backend :8000, Network tab, actor header
- **403 la delete / include_deleted** → Acting as pe un admin
- **`.exe` fără API** → `backend.root` absolut + PostgreSQL pornit
- **Module not found** → `npm install` din nou

## More docs

- `README.md`, `FEATURES.md`, `QUICK_START.md`, `API_DOCUMENTATION.md`, `PROJECT_SUMMARY.md`

---

**Last Updated**: November 26, 2025
