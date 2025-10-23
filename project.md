# 🧾 Product Requirements Document (PRD) – PdfDocumenty MVP

## 1. Overview

**Product Name:** PdfDocumenty  
**Alternative Names:** DokumentPDF, DrukomatAI  
**Version:** MVP v1.0  
**Owner:** Solo founder / small dev team  
**Purpose:** Provide a simple API and dashboard to generate PDF documents from user-defined HTML templates and JSON data.

### Summary

PdfDocumenty is a SaaS tool that lets users and developers automatically generate PDF files (invoices, reports, forms) via a REST API or web interface.  
It targets small to medium businesses, automation specialists, and software developers who need fast, automated PDF generation.

---

## 2. Goals & Non-Goals

### ✅ Goals
- Build a functioning MVP with a working REST API for PDF generation.  
- Allow users to upload or define HTML templates with placeholders.  
- Enable PDF creation via API call or web dashboard form.  
- Store generated PDFs and return download URLs.  
- Provide a simple authentication and usage tracking system.
- Supports Polish language.

### ❌ Non-Goals
- Advanced template designer (drag-and-drop) – future phase.
- Complex user management (teams, roles) – future phase.

---

## 3. Core User Stories

### 👤 User Story 1: Developer Integration  
**As a** developer  
**I want** to send JSON data and a template ID to the API  
**So that** I can automatically generate a PDF and get a download link.

### 👤 User Story 2: Template Management  
**As a** user  
**I want** to upload or paste my HTML template with placeholders  
**So that** I can reuse it for generating different PDF documents.

### 👤 User Story 3: PDF Preview & Download  
**As a** user  
**I want** to preview and download generated PDFs from the dashboard  
**So that** I can verify the output before automating it.

### 👤 User Story 4: Usage Monitoring  
**As a** user  
**I want** to see how many PDFs I’ve generated this month  
**So that** I can track my usage within my subscription limits.

---

## 4. Functional Requirements

### 4.1 Authentication
- Simple email + password registration and login (JWT-based).  
- API key generation for each user (for integration).  
- Rate limit enforcement per plan (Starter: 100/month, Pro: 1000/month).

---

### 4.2 Template Management

**Endpoints:**  
- **POST /templates** – create new template (HTML + name)  
- **GET /templates** – list templates  
- **GET /templates/:id** – get template details  
- **DELETE /templates/:id** – delete template  

**Data model:**  
{"id": "template_001","user_id": "user_001","name": "Invoice Template","html": "<html><body><h1>{{company}}</h1><p>{{amount}}</p></body></html>","created_at": "2025-10-23T10:00:00Z"}


text
---

### 4.3 PDF Generation

**Endpoint:**  
POST /generate

**Input:**  
- template_id  
- data (JSON key-value pairs)

**Output:**  
- PDF file download URL

**Request Example:**  
{"template_id": "template_001","data": {"company": "TechFlow Sp. z o.o.","amount": "1999 PLN"}}


text
**Response Example:**  
{"pdf_url": "https://cdn.pdfdokumenty.pl/pdfs/techflow_1999.pdf"}


text
---

### 4.4 PDF Storage
- Store generated PDFs in local `/pdfs` folder or S3-compatible bucket.  
- Retain for 7 days (auto-delete older files via cron).

---

### 4.5 Dashboard (Frontend MVP)

- Hosted on: Netlify  
- Features:  
  - Login / Register  
  - Template creation (HTML + live preview)  
  - “Generate PDF” form (select template, JSON input, generate)  
  - List recent generated PDFs  
  - Usage counter (remaining credits)  
- Framework: React + TailwindCSS

---

## 5. Technical Design

### 5.1 Architecture

| Component | Technology                          |
|-----------|-----------------------------------|
| Frontend  | React + TailwindCSS (Netlify)     |
| Backend   | Node.js (Express) or Flask (Python) |
| Database  | MongoDB (Atlas)                   |
| Queue     | BullMQ (Redis) or simple async tasks |
| PDF Engine| Puppeteer (Headless Chrome) or wkhtmltopdf |
| Storage   | Local filesystem for MVP, AWS S3 for scaling |
| Auth      | JWT tokens (Auth0 or self-managed) |
| CI/CD     | GitHub → Netlify (frontend), Render/Fly.io (backend) |

---

### 5.2 API Endpoints Summary

| Method | Endpoint              | Description                        |
|--------|-----------------------|----------------------------------|
| POST   | /auth/register        | Create account                   |
| POST   | /auth/login           | Authenticate user               |
| POST   | /templates            | Create new HTML template         |
| GET    | /templates            | List all templates               |
| GET    | /templates/:id        | Retrieve template                |
| DELETE | /templates/:id        | Delete template                 |
| POST   | /generate             | Generate PDF from template & data|
| GET    | /usage                | Get current user’s monthly usage stats |

---

## 6. Non-Functional Requirements

- Performance: Generate and return PDFs within 5 seconds for typical templates.  
- Security: All endpoints HTTPS-only; sanitize HTML inputs.  
- Reliability: Handle up to 10 concurrent PDF generations.  
- Scalability: Support stateless backend (ready for scaling later).  
- Storage Management: Auto-cleanup of old PDFs daily.

---

## 7. Testing & Validation

- Unit Tests  
  - Validate template creation and data merging.  
  - Validate PDF generation output (file not empty, MIME type = PDF).  
  - Auth and rate-limit logic.

- Integration Tests  
  - Full flow: register → upload template → generate PDF → retrieve URL.

- Manual QA  
  - Test in browser dashboard with real JSON examples.

---

## 8. Roadmap

| Phase   | Duration | Deliverables                        |
|---------|----------|-----------------------------------|
| Week 1  | Backend MVP (API + PDF generation)            |
| Week 2  | Frontend dashboard on Netlify                 |
| Week 3  | Authentication, usage tracking, cleanup cron  |
| Week 4  | Public beta release (pdfdokumenty.pl)          |

---

## 9. Future Enhancements

- Template visual editor (no-code builder)  
- Team workspaces and billing integration  
- Webhooks for PDF completion  
- Polish and English localization  
- Custom domains and white-label API

---

## 10. References

- [Netlify](https://www.netlify.com/) – hosting for frontend  
- [Render.com](https://render.com/) or [Fly.io](https://fly.io/) – hosting backend  
- [Puppeteer](https://pptr.dev/) – for headless Chrome PDF generation  
- [n8n.io](https://n8n.io/) – for workflow automation demos  

