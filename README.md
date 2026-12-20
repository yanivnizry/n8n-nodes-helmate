# n8n community node — Helmate

Public API actions for Helmate (construction management). Auth: API key `hlm_…` from Profile → API keys.

**Docs:** https://helmate.ai/en/api

Install in n8n: **Settings → Community nodes → Install** `n8n-nodes-helmate`.

## Operations (against `https://app.helmate.ai`)

| Operation | Method | Scope |
|-----------|--------|--------|
| Get Me | `GET /api/v1/me` | any |
| List Projects | `GET /api/v1/projects` | `projects:read` |
| Create Expense | `POST /api/v1/projects/{id}/expenses` | `expenses:write` |
| List Expenses | `GET /api/v1/projects/{id}/expenses` | `expenses:read` |
| Create Work Diary | `POST /api/v1/projects/{id}/work-diaries` | `work_diaries:write` |
| List Work Diaries | `GET /api/v1/projects/{id}/work-diaries` | `work_diaries:read` |

Create a Helmate API key, add **Helmate API** credentials in n8n, then pick a resource and operation.

Build before publishing:

```bash
npm install
npm run build
```
