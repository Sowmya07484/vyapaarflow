 <div align="center">

<img src="assets/vyapaarflow-banner.svg" alt="VyapaarFlow — Every order. Understood." width="100%">

**AI-powered order intelligence for small businesses.**

[![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![Django](https://img.shields.io/badge/Django-092E20?style=flat-square&logo=django&logoColor=white)](https://djangoproject.com)
[![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![Superlinked](https://img.shields.io/badge/Inference-Superlinked_FFCA28?style=flat-square&logoColor=black)](https://superlinked.com)

</div>

## Overview

VyapaarFlow transforms informal customer order messages into structured orders that businesses can review and process.

**Message → Extract → Match → Verify → Approve**

## Product

![VyapaarFlow dashboard](assets/dashboard.png)

## Architecture

```mermaid
flowchart TD
    A["Customer Order Message"] --> B["React Dashboard"]
    B --> C["Django REST API"]
    C --> D["Superlinked SIE"]
    D --> E["GLiNER2 Extraction"]
    E --> F["Product Catalogue Matching"]
    F --> G["Stock Verification"]
    G --> H["Business Owner Review"]
    H --> I["Order Approval / Rejection"]

    style A fill:#202020,stroke:#F5C842,color:#fff
    style D fill:#F5C842,stroke:#F5C842,color:#111
    style H fill:#202020,stroke:#F5C842,color:#fff
    style I fill:#202020,stroke:#F5C842,color:#fff
```

## Superlinked SIE

The extraction layer uses **Superlinked Inference Engine (SIE)** through its Python SDK.

- Model: `fastino/gliner2-large-v1`
- Extracts: product names, quantities and units.
- Uses structured extraction to convert free-form order text into processable data.

The extracted products are matched against the business catalogue using Python similarity matching. Stock verification is handled by the Django backend.

[Superlinked SIE](https://github.com/superlinked/sie) · [Documentation](https://superlinked.com/docs)

## Core workflow

| Stage | Implementation |
|---|---|
| Order extraction | Superlinked SIE |
| Catalogue matching | Python `difflib` |
| Stock verification | Django business logic |
| Order management | Django REST Framework |
| Dashboard | React |

Stock results: `AVAILABLE` · `INSUFFICIENT_STOCK` · `NEEDS_REVIEW`

Orders remain pending for business-owner review. Stock verification does not deduct inventory or automatically approve orders.

## Tech stack

**Frontend:** React · Vite

**Backend:** Python · Django · Django REST Framework

**AI:** Superlinked SIE · GLiNER2

**Database:** SQLite (local development)

**Authentication:** JWT

## Run locally

**1. Clone the repository**

```bash
git clone https://github.com/Sowmya07484/vyapaarflow.git
cd vyapaarflow
```

**2. Start the backend**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate

pip install django djangorestframework django-cors-headers djangorestframework-simplejwt python-dotenv sie-sdk

python manage.py migrate
python manage.py runserver
```

Configure the required SIE API credentials and Django environment variables locally. Never commit secrets.

**3. Start the frontend**

In a second terminal:

```bash
cd vyapaarflow
npm install
```

Create a root `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Then run:

```bash
npm run dev
```

Open the local Vite URL in your browser.

---

<div align="center">

**VYAPAARFLOW**

*Every order. Understood.*

Built with Python, React and Superlinked SIE.

</div>
