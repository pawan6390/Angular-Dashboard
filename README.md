# User Dashboard — Angular 18

A fully-featured User Management Dashboard built with **Angular 18 Standalone Components**, **RxJS BehaviorSubject**, **Chart.js** (lazy-loaded), and a lazy-loaded modal form.

---

## 📁 Project Structure

```
user-dashboard/
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   │   └── dashboard.component.ts     ← Main dashboard (table + chart + controls)
│   │   ├── user-form/
│   │   │   └── user-form.component.ts     ← Lazy-loaded modal form (separate chunk)
│   │   ├── services/
│   │   │   └── user.service.ts            ← RxJS BehaviorSubject state management
│   │   ├── models/
│   │   │   └── user.model.ts              ← User & UserRole interfaces
│   │   ├── app.component.ts               ← Root component
│   │   ├── app.config.ts                  ← Angular 18 app config
│   │   └── app.routes.ts                  ← Lazy-loaded routes
│   ├── index.html
│   ├── main.ts                            ← bootstrapApplication (standalone)
│   └── styles.scss                        ← Global styles + CSS variables
├── angular.json
├── package.json
├── tsconfig.json
└── tsconfig.app.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18 or v20
- **npm** v9+

### Installation

```bash
# 1. Go into project folder
cd user-dashboard

# 2. Install dependencies
npm install

# 3. Start dev server
npm start
```

Open your browser at **http://localhost:4200**

### Build for Production

```bash
npm run build
```

Output will be in `dist/user-dashboard/`.

---

## ✅ Features Implemented

| Feature | Details |
|---|---|
| **User Table** | Name, Email, Role, Added — updates reactively |
| **Pie/Doughnut Chart** | Chart.js — lazy-loaded on component init |
| **Add User Modal** | Lazy-loaded Angular chunk on first click |
| **Form Validation** | Required, minLength, email validators via ReactiveFormsModule |
| **RxJS BehaviorSubject** | `UserService.users$` drives all reactive updates |
| **Lazy Loading** | `UserFormComponent` → separate JS chunk; Chart.js → dynamic import |
| **Search** | Live filter by name or email |
| **Role Filter** | Dropdown filter by Admin / Editor / Viewer |
| **Pagination** | 6 users per page |
| **Export CSV** | Downloads all users as .csv |
| **Toast Notifications** | Appears on user add / export |
| **Stat Cards** | Live counts for Total, Admin, Editor, Viewer |

---

## 🏗️ Architecture

### Angular 18 Patterns Used
- **Standalone Components** — no NgModule
- **`bootstrapApplication()`** — modern bootstrap
- **`loadComponent()`** — route-level lazy loading
- **`import()`** — component-level lazy loading for UserFormComponent
- **`ChangeDetectionStrategy.OnPush`** — performance optimised
- **`ngComponentOutlet`** — dynamic component rendering

### RxJS Flow
```
UserService._users$ (BehaviorSubject)
    │
    ├── users$          → DashboardComponent → table re-render
    └── roleCounts$     → DashboardComponent → chart update
```

---

## 🎨 Design Tokens

| Token | Value |
|---|---|
| Primary | `#1c4980` |
| Surface | `#383838` |
| Button/Input height | `48px` |
| Theme | Dark |
