# VyapaarFlow



\<h3 align="center">AI-powered order intelligence for small businesses.\</h3>

\<p align="center">
&#x20; \<strong>Every order. Understood.\</strong>
\</p>

\<p align="center">
&#x20; \<a href="[https://vyapaarflow-iota.vercel.app/](https://vyapaarflow-iota.vercel.app/)">Live Application\</a> ·
&#x20; \<a href="[https://github.com/Sowmya07484/vyapaarflow](https://github.com/Sowmya07484/vyapaarflow)">Source Code\</a> ·
&#x20; \<a href="[https://vyapaarflow-api.onrender.com/api/](https://vyapaarflow-api.onrender.com/api/)">Backend API\</a>
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white](https://img.shields.io/badge/Python-3776AB?style=for-the-badge\&logo=python\&logoColor=white)" />
&#x20; \<img src="[https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white](https://img.shields.io/badge/Django-092E20?style=for-the-badge\&logo=django\&logoColor=white)" />
&#x20; \<img src="[https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB](https://img.shields.io/badge/React-20232A?style=for-the-badge\&logo=react\&logoColor=61DAFB)" />
&#x20; \<img src="[https://img.shields.io/badge/Superlinked_SIE-F5C842?style=for-the-badge&logoColor=111111](https://img.shields.io/badge/Superlinked_SIE-F5C842?style=for-the-badge\&logoColor=111111)" />
&#x20; \<img src="[https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge\&logo=postgresql\&logoColor=white)" />
\</p>

---

## The Problem

Small businesses often receive customer orders through informal messages. Manually interpreting these messages, identifying products, checking inventory, and creating orders can become repetitive and error-prone.

## The Solution

**VyapaarFlow converts informal order messages into structured, review-ready orders.**

It combines AI-based information extraction with catalogue matching and inventory verification, helping business owners process incoming orders more efficiently.

### How it works

`Customer Message` → `Entity Extraction` → `Product Matching` → `Stock Verification` → `Owner Approval`

## Product Preview



## System Architecture

```mermaid
flowchart TD
    A["Customer Order Message"] --> B["React Dashboard"]
    B --> C["Django REST API"]
    C --> D["Superlinked Inference Engine"]
    D --> E["GLiNER2 Entity Extraction"]
    E --> F["Python Catalogue Matching"]
    F --> G["Inventory Verification"]
    G --> H["Pending Owner Review"]
    H --> I["Approve / Reject"]

    style D fill:#F5C842,stroke:#F5C842,color:#111
    style H fill:#202020,stroke:#F5C842,color:#fff
    style I fill:#202020,stroke:#F5C842,color:#fff
```

## AI Integration — Superlinked SIE

VyapaarFlow integrates the **Superlinked Inference Engine (SIE)** through its Python SDK for structured information extraction.

The integration uses:

- **Model:** `fastino/gliner2-large-v1`
- **Extraction labels:** Product, quantity, and unit.
- **Catalogue matching:** Python similarity matching using `difflib`.
- **Business logic:** Django handles inventory checks and order management.

### Extraction implementation

```python
result = client.extract(
    "fastino/gliner2-large-v1",
    Item(text=message),
    labels=["product", "quantity", "unit"]
)
```

The extracted information is passed through catalogue-matching logic before inventory verification.

**Why this approach?**

Instead of treating an incoming message as unstructured text, the system converts relevant information into entities that can be processed by the business application.

Resources: [Superlinked SIE](https://github.com/superlinked/sie) · [Documentation](https://superlinked.com/docs)

## Core Features

| Feature                | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| Order extraction       | Identifies products, quantities, and units           |
| Catalogue matching     | Matches extracted products against business products |
| Inventory verification | Checks requested quantities against available stock  |
| Order management       | Creates structured orders through the backend        |
| Approval workflow      | Keeps orders pending for owner review                |
| Authentication         | JWT-based authentication                             |

### Inventory Statuses

- `AVAILABLE` — Requested stock is available.
- `INSUFFICIENT_STOCK` — Available stock does not meet the requested quantity.
- `NEEDS_REVIEW` — The extracted information or product match requires attention.

**Human-in-the-loop design:** Orders remain pending until the business owner reviews them. Inventory verification does not automatically approve orders or deduct stock.

## Technology Stack

| Layer           | Technologies                          |
| --------------- | ------------------------------------- |
| Frontend        | React, Vite                           |
| Backend         | Python, Django, Django REST Framework |
| AI / Extraction | Superlinked SIE, GLiNER2              |
| Matching        | Python, `difflib`                     |
| Database        | PostgreSQL                            |
| Authentication  | JWT                                   |
| Deployment      | Vercel, Render                        |

## Deployment

VyapaarFlow uses a separate frontend and backend deployment.

| Component   | Platform          |
| ----------- | ----------------- |
| Frontend    | Vercel            |
| Backend API | Render            |
| Database    | Render PostgreSQL |

### Try the application

[**Open VyapaarFlow →**](https://vyapaarflow-iota.vercel.app/)

Backend: [API endpoint](https://vyapaarflow-api.onrender.com/api/)

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Sowmya07484/vyapaarflow.git
cd vyapaarflow
```

### 2. Start the backend

```bash
cd backend

python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Configure the required Django settings, database connection, and SIE credentials using environment variables.

### 3. Start the frontend

Open another terminal:

```bash
cd vyapaarflow
npm install
```

Create a root `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Start the development server:

```bash
npm run dev
```

Sign in using an existing Django account.

**Security:** Keep API credentials, Django secret keys, and other sensitive configuration in environment variables. Never commit secrets to the repository.

---

\<p align="center">   \<strong>VYAPAARFLOW\</strong>\<br/>   \<em>Every order. Understood.\</em>\<br/>\<br/>   Built with Python · React · Superlinked SIE \</p>
