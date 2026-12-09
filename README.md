 <div align="center">

<img src="assets/vyapaarflow-banner.svg" width="100%" alt="VyapaarFlow — Every order. Understood."/>

<br/>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=19&pause=1100&color=28CDB3&center=true&vCenter=true&width=850&height=55&lines=AI-powered+order+processing;Powered+by+Superlinked+SIE;Extract+%E2%86%92+Match+%E2%86%92+Verify+%E2%86%92+Approve" alt="VyapaarFlow animated tagline"/>

<br/>

[![GitHub Stars](https://img.shields.io/github/stars/Sowmya07484/vyapaarflow?style=for-the-badge&logo=github&color=102B2A)](https://github.com/Sowmya07484/vyapaarflow/stargazers)
[![Forks](https://img.shields.io/github/forks/Sowmya07484/vyapaarflow?style=for-the-badge&color=28A991)](https://github.com/Sowmya07484/vyapaarflow/forks)
[![Issues](https://img.shields.io/github/issues/Sowmya07484/vyapaarflow?style=for-the-badge&color=28A991)](https://github.com/Sowmya07484/vyapaarflow/issues)
[![Last Commit](https://img.shields.io/github/last-commit/Sowmya07484/vyapaarflow?style=for-the-badge&color=102B2A)](https://github.com/Sowmya07484/vyapaarflow/commits/master)

**Turning unstructured customer messages into structured, stock-verified business orders.**

[Explore Repository](https://github.com/Sowmya07484/vyapaarflow) · [Report an Issue](https://github.com/Sowmya07484/vyapaarflow/issues)

</div>

---

## The Problem

Small businesses often receive customer orders through informal messages containing inconsistent product names, quantities and units.

Manually understanding these messages, finding catalogue matches and checking inventory creates unnecessary work and opportunities for errors.

## The Solution

**VyapaarFlow** is an AI-powered order management platform that transforms informal customer messages into structured, catalogue-matched and stock-verified orders.

It helps businesses move from receiving an order to reviewing it through one connected workflow.

## Product Preview

<img src="assets/dashboard.png" width="100%" alt="VyapaarFlow application dashboard"/>

## Powered by Superlinked SIE

<div align="center">

### SUPERLINKED INFERENCE ENGINE

**The intelligence behind our extraction pipeline.**

</div>

VyapaarFlow integrates the **Superlinked Inference Engine (SIE)** through its Python SDK.

We use the `fastino/gliner2-large-v1` model to identify structured entities from incoming order messages.

| Extraction label | Example |
|---|---|
| Product | basmati rice |
| Quantity | 20 |
| Unit | kg |

The extracted entities are passed into our Django processing pipeline for catalogue matching and stock verification.

**Why SIE?**

- Model-based entity extraction.
- Structured information from unstructured text.
- Integration through the native Python SDK.
- A foundation for extending the order-understanding pipeline.

[Superlinked SIE Documentation](https://superlinked.com/docs) · [SIE GitHub Repository](https://github.com/superlinked/sie)

## How It Works

```mermaid
flowchart TD
    A["Customer Order Message"] --> B["React Frontend"]
    B --> C["Django REST API"]
    C --> D["Superlinked SIE"]
    D --> E["GLiNER2 Entity Extraction"]
    E --> F["Product Catalogue Matching"]
    F --> G["Stock Verification"]
    G --> H["Pending Approval"]
    H --> I["Business Owner Review"]

    style D fill:#D7F5EC,stroke:#168B75,color:#102B2A
    style I fill:#102B2A,stroke:#28CDB3,color:#FFFFFF
```

## Core Features

- **AI Entity Extraction** — Extract product names, quantities and units from customer messages.
- **Catalogue Matching** — Match extracted product names against business-specific product records.
- **Stock Verification** — Check whether available inventory can fulfil requested quantities.
- **Order Review** — Keep the business owner in control of final approval.
- **Business Management** — Manage products, customers and orders.
- **Secure API** — JWT-based authentication for protected operations.

## Stock Verification

Every matched order item receives a stock status:

| Status | Meaning |
|---|---|
| `AVAILABLE` | Sufficient stock is available. |
| `INSUFFICIENT_STOCK` | Available stock is below the requested quantity. |
| `NEEDS_REVIEW` | No sufficiently confident catalogue match was found. |

Stock verification reports current inventory. It does not automatically deduct stock or approve orders.

## Technology Stack

<div align="center">

[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Superlinked](https://img.shields.io/badge/Superlinked-SIE-102B2A?style=for-the-badge)](https://superlinked.com/)

</div>

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, Django, Django REST Framework |
| AI inference | Superlinked SIE |
| Extraction model | GLiNER2 Large |
| Catalogue matching | Python `difflib` |
| Authentication | SimpleJWT |
| Local database | SQLite |

## Getting Started

### Prerequisites

- Python
- Node.js and npm
- Superlinked SIE API key

### Clone the repository

```bash
git clone https://github.com/Sowmya07484/vyapaarflow.git
cd vyapaarflow
```

### Backend setup

```bash
cd backend

python3 -m venv .venv
source .venv/bin/activate

pip install django djangorestframework django-cors-headers python-dotenv djangorestframework-simplejwt sie-sdk

python manage.py migrate
python manage.py runserver
```

Configure your backend `.env` file with the required `SIE_API_KEY`. Never commit API keys or other secrets.

### Frontend setup

Open another terminal at the repository root:

```bash
npm install
npm run dev
```

Open the local URL displayed by Vite.

Sign in using an existing Django account.

## Current Scope

The implemented order-processing workflow currently supports text-based incoming orders.

Image, PDF and audio ingestion, automated notifications and additional business automation are future extensions.

## GitHub Activity

<div align="center">

### Maintainer Statistics

<img height="170" src="https://github-readme-stats.vercel.app/api?username=Sowmya07484&show_icons=true&include_all_commits=true&hide_border=true&bg_color=FFFFFF&title_color=102B2A&text_color=52615D&icon_color=28CDB3" alt="GitHub statistics"/>

<img height="170" src="https://github-readme-stats.vercel.app/api/top-langs/?username=Sowmya07484&layout=compact&hide_border=true&bg_color=FFFFFF&title_color=102B2A&text_color=52615D" alt="Most used languages"/>

### Contribution Timeline

<img src="https://github-readme-activity-graph.vercel.app/graph?username=Sowmya07484&theme=github-compact&hide_border=true" width="100%" alt="GitHub contribution activity graph"/>

</div>

## Hackathon

**Infer-a-thon with Superlinked**

Built as part of an exploration into practical AI inference applications, demonstrating how unstructured business messages can become useful structured workflows.

## License

MIT License.

