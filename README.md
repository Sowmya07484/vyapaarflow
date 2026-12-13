# VyapaarFlow

![VyapaarFlow Hero](./assets/vyapaarflow-hero.webp)

### AI-powered order intelligence for small businesses.

**Every order. Understood.**

[![Live App](https://img.shields.io/badge/OPEN_LIVE_APP-Visit_VyapaarFlow-F5C842?style=for-the-badge&logo=vercel&logoColor=111111)](https://vyapaarflow-iota.vercel.app/)
[![GitHub](https://img.shields.io/badge/SOURCE_CODE-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/Sowmya07484/vyapaarflow)
[![API](https://img.shields.io/badge/BACKEND-Django_REST-092E20?style=for-the-badge&logo=django)](https://vyapaarflow-api.onrender.com/api/)

<p align="center">

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=flat-square&logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-A30000?style=flat-square)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Superlinked](https://img.shields.io/badge/Superlinked_SIE-F5C842?style=flat-square&logoColor=111111)
![GLiNER2](https://img.shields.io/badge/GLiNER2-AI_Extraction-7057FF?style=flat-square)
![JWT](https://img.shields.io/badge/JWT-Authentication-000000?style=flat-square&logo=jsonwebtokens)

</p>

---

## 01 / The idea

Small businesses receive orders in everyday language.

A customer might send a message like:

> "I need 20 kg basmati rice and 5 oil tins."

Turning that message into a business-ready order involves understanding the products, identifying quantities, matching catalogue entries, and checking stock.

**VyapaarFlow brings these steps into one workflow.**

It converts informal order messages into structured orders that business owners can review before accepting.

---

## 02 / See it in action

![VyapaarFlow Dashboard](./assets/dashboard.png)

### A real extraction example

<text-placeholder />

**Incoming message**

```text
20 kg basmati rice and 5 oil tins
```

**Information extracted**

| Entity | Extracted value |
|---|---|
| Product | Basmati rice |
| Quantity | 20 |
| Unit | kg |
| Product | Oil |
| Quantity | 5 |
| Unit | tins |

<text-placeholder />

This example was tested during development. The extracted entities are passed to catalogue-matching and inventory-verification logic.

---

## 03 / How the system works

```mermaid
flowchart TD
    A["Customer Message"] --> B["React Dashboard"]
    B --> C["Django REST API"]
    C --> D["Superlinked SIE"]
    D --> E["GLiNER2 Extraction"]
    E --> F["Catalogue Matching"]
    F --> G["Stock Verification"]
    G --> H["Pending Approval"]
    H --> I["Owner Approves / Rejects"]

    style D fill:#F5C842,stroke:#D6A900,color:#111
    style H fill:#202020,stroke:#F5C842,color:#fff
    style I fill:#202020,stroke:#F5C842,color:#fff
```

| Step | What happens |
|---|---|
| 01. Input | Customer order message enters the application |
| 02. Extract | AI identifies product names, quantities, and units |
| 03. Match | Python logic matches extracted products with the catalogue |
| 04. Verify | Django checks requested quantities against available stock |
| 05. Review | Business owner reviews the structured order |

---

## 04 / The AI behind it

### Superlinked Inference Engine

VyapaarFlow integrates the **Superlinked Inference Engine (SIE)** using its Python SDK.

The extraction model used is:

`fastino/gliner2-large-v1`

It identifies relevant entities from an incoming order message.

```python
result = client.extract(
    "fastino/gliner2-large-v1",
    Item(text=message),
    labels=["product", "quantity", "unit"]
)
```

### What happens after extraction?

AI extraction is only one part of the workflow.

- **Extraction:** GLiNER2 identifies relevant entities.
- **Matching:** Python `difflib` helps match extracted product names against the business catalogue.
- **Verification:** Django checks inventory against the requested quantities.
- **Decision:** The business owner reviews the order.

**The important distinction:** AI interprets the message; application logic handles business rules.

Resources: [Superlinked SIE](https://github.com/superlinked/sie) · [Superlinked Documentation](https://superlinked.com/docs)

---

## 05 / Features

| Capability | Implementation |
|---|---|
| Structured order extraction | Superlinked SIE + GLiNER2 |
| Product catalogue matching | Python similarity matching |
| Inventory verification | Django backend |
| Order management | Django REST Framework |
| Business authentication | JWT |
| Owner approval workflow | Pending order review |

### Inventory decision states

- `AVAILABLE` — Requested quantity is available.
- `INSUFFICIENT_STOCK` — Available quantity is not enough.
- `NEEDS_REVIEW` — Product matching or extracted information needs attention.

**Human-in-the-loop by design:** Orders remain pending until the owner reviews them. Stock verification does not automatically approve orders or deduct inventory.

---

## 06 / Technology

<p align="center">

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

</p>

| Layer | Stack |
|---|---|
| Frontend | React, Vite |
| Backend | Python, Django, Django REST Framework |
| AI extraction | Superlinked SIE, GLiNER2 |
| Matching | Python `difflib` |
| Database | PostgreSQL |
| Authentication | JWT |
| Deployment | Vercel, Render |

---

## 07 / Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Database | Render PostgreSQL |

- **Application:** https://vyapaarflow-iota.vercel.app/
- **Backend:** https://vyapaarflow-api.onrender.com/api/

---

## 08 / Run locally

### Clone the repository

```bash
git clone https://github.com/Sowmya07484/vyapaarflow.git
cd vyapaarflow
```

### Backend

```bash
cd backend

python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Configure the required Django settings, database connection, and SIE credentials through environment variables.

### Frontend

Open another terminal in the project root:

```bash
npm install
```

Create a root `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Run:

```bash
npm run dev
```

Sign in using an existing Django account.

Keep credentials and secret keys in environment variables. Never commit secrets.

---

## Built with purpose.

<p align="center">

**VYAPAARFLOW**

*Every order. Understood.*

Python · Django · React · Superlinked SIE

[Live Application](https://vyapaarflow-iota.vercel.app/) · [GitHub Repository](https://github.com/Sowmya07484/vyapaarflow)

</p>
