# Contributing

## Getting Started

1. Fork the repository.
2. Clone your fork.
3. Set up the environment (see [README](./README.md#installation)).
4. Create a branch: `git checkout -b feat/your-feature`.

## Development

```bash
# Backend
cd backend && npm run dev

# Frontend (separate terminal)
cd frontend && npm run dev
```

## Code Standards

| Rule | Guideline |
|------|-----------|
| **No placeholders** | Never put `e.g.` or sample text in inputs — labels only |
| **No demo data** | Never add seed scripts, startup inserts, or GET‑endpoint data creation |
| **No console.log** | Remove all debug logs before committing (keep operational logs: server start, DB connect) |
| **Theme** | Always use `ThemeContext` CSS variables, never hardcoded colours |
| **Glass** | All cards use `--glass-bg` / `--glass-border` / `--glass-shadow` tokens |
| **Components** | Prefer `GlassInput` over native `<input>`, `<select>`, `<textarea>` |
| **Animations** | Framer Motion for anything that moves; `AnimatePresence` for lists |
| **Notifications** | Only create from real backend events, never from the frontend or seed |
| **State** | `useSearchParams` for persisted filter state; local state for ephemeral UI |
| **API** | Axios instance from `services/api.js`; never raw `fetch` |
| **Imports** | Group: React → libraries → project modules → styles |

## Commit Messages

```
type(scope): short description

- bullet points for details if needed
```

Types: `feat`, `fix`, `refactor`, `style`, `docs`, `chore`.

## Before Submitting

1. `npm run build` — must pass with zero errors.
2. Backend starts and all 12+ route groups mount without crashing.
3. No `console.log` in any `.js` / `.jsx` file (check with `rg 'console\.log'`).
4. Theme changes work globally (switch in Profile → check Navbar, cards, buttons).
5. Attendance flow: conduct class → mark present/absent → toggle → stats update.

## Pull Requests

- Keep PRs focused on a single concern.
- Reference the issue number if applicable.
- Provide a clear description of what changed and why.

## Questions

Open a [GitHub Discussion](https://github.com/your-username/student-task-attendance/discussions).
