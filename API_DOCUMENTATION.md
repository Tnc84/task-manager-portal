# Task Manager API Documentation

**Version:** 1.1.0  
**Base URL:** `http://localhost:8000`  
**API Prefix:** `/api/v1`

---

## Table of Contents

- [Overview](#overview)
- [Acting User Header](#acting-user-header)
- [Soft Delete](#soft-delete)
- [Users](#users-endpoints)
- [Tasks](#tasks-endpoints)
- [Projects](#projects-endpoints)
- [Comments](#comments-endpoints)
- [Data Models](#data-models)
- [Error Responses](#error-responses)
- [Getting Started](#getting-started)

---

## Overview

REST API (FastAPI) for users, tasks, projects, and comments. Used by Task Manager Portal (Angular + Electron).

### Key features (updated 2025-11-26)

- Task workflow: `status` = `todo` | `in_progress` | `done` (kept in sync with `is_completed`)
- Tasks linked to projects via `project_id`
- Projects with short `key` (e.g. `WEB`)
- Comments on tasks
- Soft delete on users/tasks (`deleted_at`)
- Admin-only delete and `include_deleted`
- Actor header `X-Actor-User-Id`

### Interactive docs

- Swagger: http://localhost:8000/docs  
- ReDoc: http://localhost:8000/redoc  

---

## Acting User Header

| Header | Required for | Description |
|--------|--------------|-------------|
| `X-Actor-User-Id` | Admin actions (delete, `include_deleted=true`) | ID-ul userului „Acting as” din UI |

- Userul trebuie să existe, să fie activ și **neșters**
- Delete task/user → actor trebuie `is_superuser`
- `include_deleted=true` → doar admin

**403** dacă lipsește adminul sau actorul e invalid.

---

## Soft Delete

- `DELETE /users/{id}` și `DELETE /tasks/{id}` setează `deleted_at` (nu hard delete)
- Listările default: `deleted_at IS NULL`
- `?include_deleted=true` — doar admin + header actor

---

## Users Endpoints

### Get all users

`GET /api/v1/users/`

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| skip | int | 0 | Offset |
| limit | int | 100 | Page size |
| include_deleted | bool | false | Admin only |

### Get user by ID

`GET /api/v1/users/{user_id}`  
Query: `include_deleted` (admin only)

### Create user

`POST /api/v1/users/`

```json
{
  "email": "newuser@example.com",
  "username": "newuser",
  "password": "securepassword123",
  "full_name": "New User",
  "is_active": true,
  "is_superuser": false
}
```

Required: `email`, `username`, `password`  
Optional: `full_name`, `is_active`, `is_superuser`

### Update user

`PUT /api/v1/users/{user_id}`  
Body (all optional): `email`, `username`, `password`, `full_name`, `is_active`, `is_superuser`

### Soft delete user

`DELETE /api/v1/users/{user_id}`  
Requires: admin actor header  
Response: **204**

---

## Tasks Endpoints

### Get all tasks

`GET /api/v1/tasks/`

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| skip | int | 0 | Offset |
| limit | int | 100 | Page size |
| project_id | int | — | Filter by project |
| include_deleted | bool | false | Admin only |

Example response item:

```json
{
  "id": 1,
  "title": "Complete project documentation",
  "description": "...",
  "is_completed": false,
  "status": "todo",
  "priority": "high",
  "due_date": "2025-10-10T13:34:16",
  "owner_id": 1,
  "project_id": 1,
  "created_at": "2025-10-03T13:34:16",
  "updated_at": null,
  "deleted_at": null
}
```

### Get task by ID

`GET /api/v1/tasks/{task_id}`  
Query: `include_deleted` (admin only)

### Create task

`POST /api/v1/tasks/`

```json
{
  "title": "New Task",
  "description": "Task description",
  "is_completed": false,
  "status": "todo",
  "priority": "high",
  "due_date": "2025-10-15T10:00:00",
  "owner_id": 1,
  "project_id": 1
}
```

Required: `title`, `owner_id`  
Optional: `description`, `is_completed`, `status`, `priority`, `due_date`, `project_id`

### Update task

`PUT /api/v1/tasks/{task_id}`  
Optional fields: `title`, `description`, `is_completed`, `status`, `priority`, `due_date`, `owner_id`, `project_id`

### Soft delete task

`DELETE /api/v1/tasks/{task_id}`  
Requires: admin actor header  
Response: **204**

---

## Projects Endpoints

### List / get / create / update / delete

| Method | Path |
|--------|------|
| GET | `/api/v1/projects/` |
| GET | `/api/v1/projects/{project_id}` |
| POST | `/api/v1/projects/` |
| PUT | `/api/v1/projects/{project_id}` |
| DELETE | `/api/v1/projects/{project_id}` |

**Create body:**

```json
{
  "name": "Website Redesign",
  "key": "WEB",
  "description": "Optional description"
}
```

- `key`: 2–10 chars, short project code (not the DB id)
- `name`: min 2 chars

---

## Comments Endpoints

Nested under tasks:

| Method | Path |
|--------|------|
| GET | `/api/v1/tasks/{task_id}/comments` |
| POST | `/api/v1/tasks/{task_id}/comments` |
| PUT | `/api/v1/tasks/{task_id}/comments/{comment_id}` |
| DELETE | `/api/v1/tasks/{task_id}/comments/{comment_id}` |

**Create body:**

```json
{
  "content": "Looks good",
  "author_id": 1
}
```

**Update body:** `{ "content": "Updated text" }`

---

## Data Models

### User

```typescript
interface User {
  id: number;
  email: string;
  username: string;
  full_name: string | null;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
}
```

### Task

```typescript
interface Task {
  id: number;
  title: string;
  description: string | null;
  is_completed: boolean;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  owner_id: number;
  project_id: number | null;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
}
```

### Project

```typescript
interface Project {
  id: number;
  name: string;
  description: string | null;
  key: string;
  created_at: string;
  updated_at: string | null;
}
```

### Comment

```typescript
interface Comment {
  id: number;
  content: string;
  task_id: number;
  author_id: number;
  created_at: string;
  updated_at: string | null;
}
```

---

## Error Responses

| Code | Meaning |
|------|---------|
| 200 / 201 / 204 | Success |
| 400 / 422 | Validation |
| 401 | Missing/invalid actor |
| 403 | Not admin / cannot view deleted |
| 404 | Not found |
| 500 | Server error |

```json
{ "detail": "Only admins can view deleted records" }
```

---

## Getting Started

1. Start API on `:8000`
2. Use `Content-Type: application/json` for POST/PUT
3. For admin delete / include_deleted, send `X-Actor-User-Id: <admin_id>`
4. After schema changes (`deleted_at`, etc.), restart backend (auto-migrate on startup)

### Example: list tasks including deleted (admin)

```http
GET /api/v1/tasks/?include_deleted=true
X-Actor-User-Id: 1
```

### Example: soft delete task

```http
DELETE /api/v1/tasks/7
X-Actor-User-Id: 1
```

---

## Resources

- Swagger: http://localhost:8000/docs  
- ReDoc: http://localhost:8000/redoc  
- Health: http://localhost:8000/health  

Portal docs: `README.md`, `FEATURES.md`, `QUICK_START.md`

---

**Last Updated:** November 26, 2025
