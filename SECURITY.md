# Security Policy

## Supported Versions

| Version | Supported          |
|---------|-------------------|
| 1.0.x   | ✅ Active development |

## Reporting a Vulnerability

Open a GitHub issue with the label `security` or email the maintainer directly.

Do **not** file a public issue for critical vulnerabilities — use a private disclosure channel.

## Security Measures

| Area | Implementation |
|------|---------------|
| **Passwords** | bcryptjs (12 salt rounds), never stored in plain text |
| **Authentication** | JWT with 7‑day expiry, signed with server‑side secret |
| **Authorization** | Route‑level `protect` + `admin` middleware on every protected endpoint |
| **Input validation** | express‑validator on all mutation routes |
| **HTTP headers** | CORS whitelist (origin + credentials), helmet recommended |
| **Environment** | All secrets in `.env`, never committed |
| **Database** | MongoDB parameterised queries via Mongoose; no raw string interpolation |
| **XSS** | React JSX auto‑escapes output; no `dangerouslySetInnerHTML` |
| **Logging** | Zero `console.log` in controllers; production logs are intentional (server start, DB connect) |

## Dependencies

Keep dependencies current. Run `npm audit` regularly:

```bash
cd backend && npm audit
cd frontend && npm audit
```

## Reporting

Contact: [GitHub Issues](https://github.com/your-username/student-task-attendance/issues)
