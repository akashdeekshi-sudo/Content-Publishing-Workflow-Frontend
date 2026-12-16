# Content Publishing Workflow System — Frontend (FSD-28)

A modern, role-based React 19 editorial dashboard for the **Content Publishing Workflow System**, built with **Vite**, **React Router**, **Axios**, and **Lucide React**, integrated with the Spring Boot 3.5.7 / MongoDB Atlas REST API.

- **Live Frontend (Vercel):** https://content-publishing-workflow-fronten.vercel.app
- **Live Backend API (Render):** https://content-publishing-workflow-api.onrender.com
- **Frontend Repository:** https://github.com/akashdeekshi-sudo/Content-Publishing-Workflow-Frontend
- **Backend Repository:** https://github.com/akashdeekshi-sudo/Content-Publishing-Workflow-API

---

## 1. Project Overview

**PublishFlow** streamlines the end-to-end editorial publishing lifecycle with strict role separation and published-content immutability:

- **Authors** create drafts, edit draft articles, submit manuscripts for editorial review, track live status transitions, and view editorial rejection feedback.
- **Editors** review submitted manuscripts, read complete articles, publish approved content, or reject submissions with required editorial feedback.
- **Published Immutability** ensures that once content transitions to `PUBLISHED`, it cannot be edited in either the UI or the backend API (`409 Conflict`).

---

## 2. Main Features

- **JWT Authentication & Session Management**: Login and registration pages with client-side validation, password visibility toggles, loading states, automatic token attachment, expiration detection, and `401` session cleanup.
- **Role-Based Access Control (RBAC)**: Separate workspaces, navigation, and protected routes for `AUTHOR` and `EDITOR`, plus a dedicated `403 Access Restricted` view for cross-role route attempts.
- **Author Studio**:
  - Live dashboard statistics derived from `GET /api/author/contents/my` (`Total`, `Drafts`, `Submitted`, `Published`, `Rejected`).
  - Create content as `DRAFT` or **Create & Submit for Review** in one flow.
  - Edit existing `DRAFT` articles (`PUT /api/author/contents/{id}`).
  - Search, status filtering, sorting, and pagination across author articles.
  - Highlighted rejection reasons for `REJECTED` content and refresh controls on dashboard, list, and detail views.
- **Editorial Desk**:
  - Live submission queue (`GET /api/editor/submissions`).
  - Full-article review view with word count and timestamps.
  - Confirmation modal for publishing (`POST /api/editor/contents/{id}/publish`) and feedback modal for rejections (`POST /api/editor/contents/{id}/reject`).
  - Session decision tracking for items published or rejected during the active session.
- **Published Content Immutability Enforcement**:
  - Edit actions hidden/replaced with a `Locked` / `Immutable` indicator for `PUBLISHED` content.
  - Direct navigation to `/author/contents/:id/edit` for non-draft or `PUBLISHED` content renders a read-only immutability lock screen rather than an editable form.
  - Client-side status check before any `PUT` request, backed by Spring Boot's `409 Conflict` guard.
- **Responsive UI**: Collapsible mobile navigation drawer, responsive tables, clean SaaS styling, loading skeletons, toast notifications, and confirmation dialogs.

---

## 3. Technology Stack

- **React 19** (functional components and hooks)
- **Vite 6**
- **React Router 7** (`react-router-dom`)
- **Axios** (centralized HTTP client and interceptors)
- **Lucide React** (icons)
- **CSS3 & HTML5** (custom design tokens and responsive layout)

---

## 4. Application Architecture

- `src/api/client.js` — Centralized Axios instance, base URL configuration, Bearer JWT request interceptor, and global `401` response handler.
- `src/api/authApi.js` — Authentication API wrappers (`/api/auth/login`, `/api/auth/register`).
- `src/api/contentApi.js` — Author and Editor content workflow API wrappers.
- `src/auth/AuthContext.jsx` — Persistent JWT session state, token expiry check, multi-tab sync, login/register/logout actions, and role-to-home routing.
- `src/auth/ProtectedRoute.jsx` & `src/auth/RoleBasedRoute.jsx` — Route guards enforcing authentication and exact role membership.
- `src/hooks/useContentFilter.js` — Reusable search, status filter, sort, and pagination hook.
- `src/components/` — Reusable UI primitives (`AppShell`, `StatusBadge`, `ConfirmDialog`, `RejectModal`, `ToastContext`, `LoadingSkeleton`, `EmptyState`, `ErrorAlert`, `ContentForm`, `ContentListControls`, `Pagination`).
- `src/pages/` — Role-scoped pages for Auth, Author, and Editor workflows.

---

## 5. Role Permissions

### `AUTHOR` Permissions
- Register/sign in as an `AUTHOR`
- Access `/author`, `/author/contents`, `/author/contents/new`, `/author/contents/:id`, and `/author/contents/:id/edit`
- Create new `DRAFT` articles and edit their own `DRAFT` articles
- Submit `DRAFT` articles for editorial review (`DRAFT` → `SUBMITTED`)
- View status updates and editorial rejection reasons for their own articles
- Cannot edit `SUBMITTED`, `REJECTED`, or `PUBLISHED` content; cannot access `/editor/*` routes

### `EDITOR` Permissions
- Register/sign in as an `EDITOR`
- Access `/editor`, `/editor/submissions`, and `/editor/review/:id`
- View the live queue of `SUBMITTED` content
- Read full article titles, bodies, and metadata
- Publish `SUBMITTED` content (`SUBMITTED` → `PUBLISHED`)
- Reject `SUBMITTED` content with a required reason (`SUBMITTED` → `REJECTED`)
- Cannot create/edit author content or access `/author/*` routes

---

## 6. Authentication Mechanism

- The Spring Boot backend uses **stateless JWT Bearer authentication** (`Authorization: Bearer <token>`), with BCrypt password hashing and no server-side session cookies or CSRF tokens.
- On `POST /api/auth/login` or `POST /api/auth/register`, the backend returns `{ token, id, name, email, role }`.
- The frontend stores this session in `localStorage` (`cpw_auth_session`), validates token `exp` client-side on boot (without ever embedding or using JWT signing secrets), attaches `Authorization: Bearer <token>` to every protected request, and clears the session automatically on `401 Unauthorized` responses.

---

## 7. Backend API Integration

All endpoints match the Spring Boot backend (`Content-Publishing-Workflow-API`):

| Method | Endpoint | Role | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register `AUTHOR` or `EDITOR` |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `POST` | `/api/author/contents` | `AUTHOR` | Create a new `DRAFT` |
| `GET` | `/api/author/contents/my` | `AUTHOR` | List authenticated author's content |
| `GET` | `/api/author/contents/{id}` | `AUTHOR` | Get one owned content item |
| `PUT` | `/api/author/contents/{id}` | `AUTHOR` | Edit a `DRAFT` (`409` if `PUBLISHED` or non-draft) |
| `POST` | `/api/author/contents/{id}/submit` | `AUTHOR` | Submit `DRAFT` for review |
| `GET` | `/api/editor/submissions` | `EDITOR` | List `SUBMITTED` items awaiting review |
| `POST` | `/api/editor/contents/{id}/publish` | `EDITOR` | Publish `SUBMITTED` content |
| `POST` | `/api/editor/contents/{id}/reject` | `EDITOR` | Reject `SUBMITTED` content with `{ reason }` |

> **Backend Scope Note:** `GET /api/editor/submissions` returns `SUBMITTED` items only. Items published or rejected by an editor during the current browser session are displayed in the Editor Dashboard's Published/Rejected tabs directly from the live `ContentResponse` objects returned by the publish/reject endpoints.

---

## 8. Environment Variables

Create a `.env` file from `.env.example` (never commit `.env`):

```env
# Leave empty in local development to proxy /api requests via Vite (avoids CORS issues).
# For cross-origin production deployments (with backend CORS enabled), set the backend origin URL.
VITE_API_BASE_URL=

# Target Spring Boot server for Vite dev/preview proxy when VITE_API_BASE_URL is empty
VITE_API_PROXY_TARGET=http://localhost:8080
```

> **CORS Note:** The Spring Boot backend (`SecurityConfig.java`) does not define global CORS headers by default. Keeping `VITE_API_BASE_URL=` empty during local `vite dev` / `vite preview` routes `/api/*` through the Vite proxy (`vite.config.js`) to `VITE_API_PROXY_TARGET`.

---

## 9. Project Folder Structure

```text
Content-Publishing-Workflow-Frontend/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── .gitignore
├── README.md
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── api/
    │   ├── authApi.js
    │   ├── client.js
    │   └── contentApi.js
    ├── auth/
    │   ├── AuthContext.jsx
    │   ├── ProtectedRoute.jsx
    │   └── RoleBasedRoute.jsx
    ├── components/
    │   ├── common/
    │   ├── content/
    │   └── layout/
    ├── hooks/
    │   └── useContentFilter.js
    ├── pages/
    │   ├── auth/
    │   ├── author/
    │   └── editor/
    ├── styles/
    │   ├── components.css
    │   ├── global.css
    │   ├── layout.css
    │   └── variables.css
    └── utils/
        ├── constants.js
        ├── editorHistory.js
        ├── errorUtils.js
        ├── formatters.js
        └── jwt.js
```

---

## 10. Installation & Local Development

### Prerequisites
- Node.js 20+ and npm
- Running instance of `Content-Publishing-Workflow-API` on `http://localhost:8080` (or configured via `VITE_API_PROXY_TARGET`)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/akashdeekshi-sudo/Content-Publishing-Workflow-Frontend.git
cd Content-Publishing-Workflow-Frontend

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Start the development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 11. Production Build & Deployment

```bash
# Build optimized static bundle into dist/
npm run build

# Preview production build locally (with /api proxy)
npm run preview
```

### Deployment Notes
- `vercel.json` is included for Vercel deployments: it rewrites `/api/*` requests to `https://content-publishing-workflow-api.onrender.com/api/*` (avoiding browser CORS blocks) and falls back all client routes to `/index.html` for React Router.
- When deploying on Vercel with `vercel.json`, leave `VITE_API_BASE_URL` **empty/unset** in Vercel Environment Variables so requests route through `/api/*`.
- If hosting elsewhere on a separate origin with backend CORS enabled, set `VITE_API_BASE_URL` to your deployed API URL before running `npm run build`.
