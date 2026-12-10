<div align="center">

<img src="./assets/vyapaarflow-hero.webp" width="100%" alt="VyapaarFlow">

**AI-powered order intelligence for small businesses.**

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=flat-square&logo=django&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Superlinked SIE](https://img.shields.io/badge/AI-Superlinked_SIE-F5C842?style=flat-square)

</div>

## App link: https://vyapaarflow-iota.vercel.app/

## Overview

VyapaarFlow transforms informal customer order messages into structured orders ready for business review.

**Message → Extract → Match → Verify → Approve**

## Product

![VyapaarFlow Dashboard](./assets/dashboard.png)

## Architecture

```mermaid
flowchart TD
    A["Customer Order Message"] --> B["React Dashboard"]
    B --> C["Django REST API"]
    C --> D["Superlinked SIE"]
    D --> E["GLiNER2 Extraction"]
    E --> F["Catalogue Matching"]
    F --> G["Stock Verification"]
    G --> H["Business Owner Review"]
    H --> I["Approval / Rejection"]

    style D fill:#F5C842,stroke:#F5C842,color:#111
    style H fill:#202020,stroke:#F5C842,color:#fff
    style I fill:#202020,stroke:#F5C842,color:#fff
```

## Superlinked SIE

Uses **Superlinked Inference Engine (SIE)** through its Python SDK for structured extraction from incoming order messages.

- Model: `fastino/gliner2-large-v1`
- Extracts product names, quantities and units.
- Python similarity matching connects extracted products to the business catalogue.
- Django handles stock verification and order management.

[Superlinked SIE](https://github.com/superlinked/sie) · [Documentation](https://superlinked.com/docs)

### SIE extraction implementation

VyapaarFlow uses the Superlinked Inference Engine Python SDK to extract structured order information.

```python
result = client.extract(
    "fastino/gliner2-large-v1",
    Item(text=message),
    labels=["product", "quantity", "unit"]
)
```

The extracted entities are then processed by Python catalogue-matching logic before Django performs stock verification.

## Core workflow

| Stage | Technology |
|---|---|
| Information extraction | Superlinked SIE |
| Catalogue matching | Python `difflib` |
| Stock verification | Django |
| Order management | Django REST Framework |
| Dashboard | React + Vite |

Stock statuses: `AVAILABLE` · `INSUFFICIENT_STOCK` · `NEEDS_REVIEW`

Orders remain pending for human review. Stock verification does not automatically deduct inventory or approve orders.

## Tech stack

- **Frontend:** React, Vite
- **Backend:** Python, Django, Django REST Framework
- **Inference:** Superlinked SIE, GLiNER2
- **Database:** PostgreSQL(render deployed)
- **Authentication:** JWT

## 🚀 Deployment

VyapaarFlow is deployed with a separate frontend and backend architecture.

| Component | Platform | Status |
|---|---|---|
| Frontend | Vercel | 🟢 Live |
| Backend API | Render | 🟢 Live |
| Database | Render PostgreSQL | 🟢 Connected |
| AI Extraction | Superlinked SIE | Integrated |

### 🔗 Live Application

- **Frontend:** https://vyapaarflow-iota.vercel.app/
- **Backend API:** https://vyapaarflow-api.onrender.com/api/


## Run locally

**Backend**

```bash
git clone https://github.com/Sowmya07484/vyapaarflow.git
cd vyapaarflow/backend

python3 -m venv .venv
source .venv/bin/activate

pip install django djangorestframework django-cors-headers djangorestframework-simplejwt python-dotenv sie-sdk

python manage.py migrate
python manage.py runserver
```

Configure your Django and SIE credentials in local environment variables. Never commit secrets.

**Frontend**

Open a second terminal:

```bash
cd vyapaarflow
npm install
```

Create a root `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Start the frontend:

```bash
npm run dev
```

Sign in using an existing Django account.

---

<div align="center">

**VYAPAARFLOW**

*Every order. Understood.*

Built with Python · React · Superlinked SIE

</div>
