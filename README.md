# n8n community node: Helmate

The Helmate node talks to the Helmate public API. You can list projects, create and list expenses, and create and list work diaries.

API docs: [https://helmate.ai/en/api](https://helmate.ai/en/api)

## Installation

In n8n, open **Settings → Community nodes → Install**. Enter the package name `n8n-nodes-helmate`.

## Credentials

The node needs a Helmate API key.

1. Sign in to the Helmate app: [https://app.helmate.ai](https://app.helmate.ai).
2. Open **Profile → API keys**.
3. Enter a key name. Pick the scopes the key can use. Tap **Create key**.
   Scopes: `projects:read`, `expenses:read`, `expenses:write`, `work_diaries:read`, `work_diaries:write`.
   For the expense example below, the key needs `projects:read` and `expenses:write`.
4. Copy the `hlm_...` key. Helmate shows it only once.
5. In n8n, open the Helmate node. Create new credentials of type **Helmate API**. Paste the key into the **API Key** field and save. n8n tests the key with `GET /api/v1/me`.

More on keys and scopes: [https://helmate.ai/en/api](https://helmate.ai/en/api)

## Operations (against `https://app.helmate.ai`)

| Operation | Method | Scope |
|-----------|--------|--------|
| Get Me | `GET /api/v1/me` | any |
| List Projects | `GET /api/v1/projects` | `projects:read` |
| Create Expense | `POST /api/v1/projects/{id}/expenses` | `expenses:write` |
| List Expenses | `GET /api/v1/projects/{id}/expenses` | `expenses:read` |
| Create Work Diary | `POST /api/v1/projects/{id}/work-diaries` | `work_diaries:write` |
| List Work Diaries | `GET /api/v1/projects/{id}/work-diaries` | `work_diaries:read` |

## Usage example: create an expense for a project

### Step 1: list projects

Add a Helmate node.

- **Resource**: Project
- **Operation**: List

The node returns one item per project. Each item has `id`, `name`, `status`, and `role`.

Sample output:

```json
{
  "id": "proj_123",
  "name": "Beach house reno",
  "status": "active",
  "role": "owner"
}
```

### Step 2: create the expense

Add another Helmate node.

- **Resource**: Expense
- **Operation**: Create
- **Project ID**: `proj_123`, or an expression such as `{{ $json.id }}`
- **Amount**: `120`
- Under **Additional Fields**:
  - **Description**: Cement bags
  - **Date**: `2026-12-09` (YYYY-MM-DD)
  - **Vendor Name**: Building supply

The create request returns HTTP 201. The node output includes `id`, `projectId`, `amount`, and `description`. It includes `date` only if you sent a date. It does not include `vendorName`.

Sample output:

```json
{
  "id": "exp_456",
  "projectId": "proj_123",
  "amount": 120,
  "description": "Cement bags",
  "date": "2026-12-09"
}
```

### List expenses

To list expenses on a project, add a Helmate node with **Resource**: Expense, **Operation**: List, a **Project ID**, and a **Limit**.

Each listed expense has `id`, `description`, `amount`, `date`, `category`, and `vendorName`.

## Errors

- **401**: missing or invalid API key
- **403**: the key is missing the required scope, or you do not have access to the project
- **429**: too many requests

Developers: see [DEVELOPMENT.md](https://github.com/yanivnizry/n8n-nodes-helmate/blob/main/DEVELOPMENT.md)
