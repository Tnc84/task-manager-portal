# Quick Start Guide

## Start (web)

```bash
cd task-manager-portal
npm install
npm start
```

App: **http://localhost:4200** (deschide pe `/board`)

Backend FastAPI: **http://localhost:8000**

## Desktop Windows

```bash
npm run electron:pack
```

`.exe` în `desktop-build/`. Dev: `npm run electron:dev`.

În `electron/backend.config.json`, pentru pack, setează `backend.root` absolut către `Task_Manager`.

## First steps

1. **Board** — mută carduri între To Do / In Progress / Done
2. **Projects** — creează un proiect (name + **key**, ex. `WEB`)
3. **Tasks** — creează task cu project + assignee; pe edit adaugă comments
4. **Users** — creează user; bifează Admin dacă e nevoie
5. **Acting as** (header) — alege un admin pentru delete / vedere soft-deleted

## Scripts

| Script | Role |
|--------|------|
| `npm start` | Dev server :4200 |
| `npm run build` | Production build |
| `npm run electron:dev` | Electron fără pack |
| `npm run electron:pack` | Build `.exe` → `desktop-build/` |

## Tips

- Task fără proiect nu trece validarea
- Delete pe task/user = soft delete; doar admin le vede după
- Board nu arată task-uri șterse
- Dacă API e down: verifică backend + CORS + PostgreSQL

## Troubleshooting

- Port 4200 ocupat → `ng serve --port 4300`
- Fără date → backend pe :8000 + header actor dacă e cazul
- Packaged `.exe` nu pornește backend → path absolut în `backend.config.json`

---

**Last Updated**: November 26, 2025
