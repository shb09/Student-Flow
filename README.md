# Student Task & Attendance — Swiss Brutalism Edition

A full‑stack MERN application that reimagines the college dashboard as a brutalist‑editorial interface. Attendance, tasks, pomodoro, music, feedback, and admin controls — all housed in a single premium‑glass UI with zero placeholders, zero demo data, and zero compromise.

---

## UI Philosophy

Every screen is designed as a **printed page**:

| Principle | Implementation |
|-----------|----------------|
| **Brutalist grid** | 4px solid `#1C1C1C` borders, `0` border‑radius, rigid column layouts |
| **Editorial typography** | Monument‑scale headings (64–96px), serif body (`IBM Plex Serif`), heavy weights |
| **Monochromatic palette** | `#F5F3EE` ground, `#1C1C1C` ink, red `#CC3333` for danger |
| **Glass‑premium accents** | `--glass-bg`, `blur(22px) saturate(180%)`, animated sheen, cursor spotlight |
| **Motion** | Framer Motion spring transitions, `AnimatePresence` for all lists, `layoutId` pill animation |
| **No cruft** | Zero placeholder text, zero demo data, zero `console.log` in production |

---

## Features

### Authentication & Onboarding
- Register / Login / Email‑OTP verification
- JWT‑based bearer auth (7‑day expiry)
- Floating‑label glass inputs (600px / 32px radius card)
- 5‑layer animated background (navy + radial gradients + particles + glow + spotlight)
- Onboarding tour: ultra‑dark glass modal, animated particles, capsule progress

### Dashboard
- Today’s tasks, deadlines, focus time, streak, pomodoro sessions
- Motivational quote display
- All‑animated count‑up stats (Framer Motion + react‑countup)

### Task Management
- **Academic** (admin‑created, assigned) & **Personal** (private, student‑created)
- Full Kanban: Not Started → In Progress → Submitted → Completed (+ Late + Reviewed + Graded)
- Drag‑and‑drop with `@dnd-kit` + animated item movement
- Categories: assignment, quiz, exam, theory, lab, mini/major project, viva, workshop, seminar, todo, reminder, goal, habit
- Priority (low / medium / high / critical), difficulty (easy / medium / hard / expert)
- Progress quick‑set (0% / 25% / 50% / 75% / 100%)
- Learning resources, reminders (3d / 1d / 6h / 1h), drag‑drop attachments
- Pin / bookmark, smart sorting, filters via `useSearchParams`

### Attendance — Swiss Brutalist Edition
- Session‑based tracking per subject (theory / lab3 / lab4)
- Mark Present / Absent with toggle (always visible, dimmed inactive)
- Tap‑to‑switch hint immediately after marking
- Live stats: total units, present, percentage, projected
- Poster‑style subject cards: 4px border, editorial layout, status ribbons
- **Newspaper Calculator** — simulator with separate future‑day rows for theory, lab3, lab4
- Animated percentage gauge (`PieChart` → single‑cell donut)
- Calendar heatmap (activity grid, 52 columns)
- Silent background refresh (buttons stay visible)
- No locked banner — "✓ Recorded · You can switch between Present/Absent above"

### Pomodoro Timer
- Modes: 25/5, 50/10, 90/20, Custom
- Stats tracking, keyboard shortcuts, fullscreen, ambient sounds
- Main navigation item

### Music Hub
- Dedicated page (not widget)
- YouTube / Spotify embeds
- Local playlists, lo‑fi / coding / classical / ambient
- Mini player, favorites, recently played

### Feedback System
- Suggestions, feature requests, bug reports, complaints, general feedback
- Admin reply, resolve, filter, search
- In‑app + email notifications with `actionUrl`

### Admin Panel
- Manage subjects, view all users, oversee tasks
- Create academic tasks with full metadata
- Filter, search, and resolve feedback tickets
- Attendance overview across all students

### Profile & Themes
- 300px cover image with parallax, 128px avatar overlapping cover
- Camera uploads for cover + avatar
- 5 themes: Dark / Midnight / Ocean / Aurora / Graphite
- Global `ThemeContext` sets CSS variables on `document.documentElement`
- All glass elements update instantly on theme change

### Navbar
- Floating: 92% width, margin auto, top 12–18px, `border-radius: 26px`
- Disappears on scroll-down, compact icon‑only mode when scrolled
- Animated active pill (`layoutId="navPill"`)
- Cursor spotlight + liquid sheen
- Clock display in expanded mode

### Notifications
- Backend‑driven (no seeded documents, no GET‑endpoint mutation)
- Unread badge always dynamic from `Notification.countDocuments`
- Mark‑read (single / all), clear all
- In‑app dropdown + email delivery
- Action navigation via `actionUrl`

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite 5, React Router 6 |
| **Backend** | Node.js, Express 4 |
| **Database** | MongoDB, Mongoose 8 |
| **Auth** | JWT (jsonwebtoken 9), bcryptjs |
| **Animation** | Framer Motion 12, react‑countup |
| **Drag & Drop** | @dnd‑kit (core / sortable / modifiers) |
| **Charts** | Recharts 3 (PieChart, BarChart) |
| **UI Icons** | react‑icons (Feather) |
| **HTTP** | Axios |
| **Email** | Nodemailer |

---

## Folder Structure

```
student-task-attendance/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   ├── attendanceController.js
│   │   ├── subjectController.js
│   │   ├── profileController.js
│   │   ├── dashboardController.js
│   │   ├── feedbackController.js
│   │   ├── notificationController.js
│   │   ├── pomodoroController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validate.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Task.js
│   │   ├── Subject.js
│   │   ├── Attendance.js
│   │   ├── ClassSession.js
│   │   ├── Feedback.js
│   │   ├── Notification.js
│   │   └── PomodoroSession.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   ├── attendanceRoutes.js
│   │   ├── subjectRoutes.js
│   │   ├── profileRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── feedbackRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── pomodoroRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── uploadRoutes.js
│   │   └── migrateRoutes.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── sendEmail.js
│   ├── validators/
│   │   ├── authValidators.js
│   │   ├── taskValidators.js
│   │   └── attendanceValidators.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   └── GlassInput.jsx
│   │   │   ├── common/
│   │   │   │   ├── ProtectedRoute.jsx
│   │   │   │   └── AdminRoute.jsx
│   │   │   └── layout/
│   │   │       ├── AppLayout.jsx
│   │   │       ├── AdaptiveNavbar.jsx
│   │   │       ├── Footer.jsx
│   │   │       └── NotificationsDropdown.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── Register.jsx
│   │   │   │   └── VerifyEmail.jsx
│   │   │   ├── dashboard/
│   │   │   ├── tasks/
│   │   │   │   ├── TaskList.jsx
│   │   │   │   ├── TaskForm.jsx
│   │   │   │   └── TaskDetail.jsx
│   │   │   ├── attendance/
│   │   │   │   └── AttendancePage.jsx
│   │   │   ├── pomodoro/
│   │   │   ├── music/
│   │   │   ├── feedback/
│   │   │   ├── profile/
│   │   │   ├── settings/
│   │   │   ├── admin/
│   │   │   ├── focus/
│   │   │   ├── academics/
│   │   │   ├── timetable/
│   │   │   └── account/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── .gitignore
├── SECURITY.md
├── CONTRIBUTING.md
└── README.md
```

---

## Installation

### Prerequisites
- Node.js 18+
- MongoDB 6+ (local or Atlas)
- npm 9+

### 1. Clone
```bash
git clone https://github.com/your-username/student-task-attendance.git
cd student-task-attendance
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # edit with your values
npm install
npm run dev                 # starts on :5000
```

**`.env`**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/student_task_attendance
JWT_SECRET=your_secure_random_string
JWT_EXPIRES_IN=7d
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # starts on :5173
```

**`.env`**
```
VITE_API_URL=http://localhost:5000/api
```

---

## API Overview

| Group | Endpoints | Auth |
|-------|-----------|------|
| **Auth** | `POST /register`, `POST /login`, `POST /verify-otp`, `GET /me` | Public / Private |
| **Dashboard** | `GET /stats` | Private |
| **Tasks** | Full CRUD + timeline + pin + bookmark + status + solution | Private |
| **Attendance** | `GET /today`, `GET /history`, `GET /stats`, `POST /mark`, `POST /conduct`, `GET /simulate` | Private |
| **Subjects** | `GET`, `POST`, `DELETE` | Private |
| **Profile** | `PUT /update`, `PUT /password`, `PUT /theme`, avatar/cover upload | Private |
| **Feedback** | `POST /create`, `GET /`, `POST /:id/reply`, `PATCH /:id/resolve` | Private |
| **Notifications** | `GET /`, `PATCH /read-all`, `PATCH /:id/read`, `DELETE /all` | Private |
| **Pomodoro** | `POST /session`, `GET /stats` | Private |
| **Admin** | `GET /users`, `DELETE /users/:id` | Admin |

---

## Build

```bash
cd frontend
npm run build               # outputs to dist/
```

**Current build stats:** ~1 MB JS, ~37 KB CSS, 1117 modules, zero errors.

---

## Design Principles

1. **No placeholders** — every input uses labels only, no `e.g.` text.
2. **No demo data** — no seed scripts, no startup inserts, no GET‑endpoint mutation.
3. **Single source of truth** — ThemeContext drives all theme state; Profile calls `setTheme()`.
4. **Backend‑driven notifications** — only real events create notifications.
5. **Explicit find‑then‑update** — attendance uses `findOne({user, session})` → update/create, never raw upsert.
6. **Weight stored once** — session weight is computed in pre‑save hook, never recalculated.
7. **No `console.log` in production** — all debug logs removed from controllers and frontend.

---

## License

MIT
