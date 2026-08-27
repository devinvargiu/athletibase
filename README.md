# 🏆 AthletiBase — Sports Club & Athlete Management Platform

[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React_18_%2B_Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Material 3](https://img.shields.io/badge/UI-Material_Design_3-757575?logo=mui&logoColor=white)](https://mui.com/)
[![Security](https://img.shields.io/badge/Encryption-AES--256--GCM-E50914)](docs/SECURITY.md)

**AthletiBase** is a modern, privacy-first, self-hosted management platform designed for any sports club, amateur sports association (A.S.D. / S.S.D.), academy, or sports team.

It provides a comprehensive solution for managing athletes, staff, medical certificates, squad categories, membership fee payments, encrypted attachments, and audit logging — fully customizable and adaptable to any sport.

---

## 🌟 Key Features

- 🏃 **Athletes & Staff Registry**: Complete member directory with contact details, fiscal data, emergency contacts, parent/guardian links for minors, and uniform jersey numbers.
- 🩺 **Medical Certificates & Compliance**: Automated tracking of medical certificate expiry dates with drill-down filters (🔴 *Expired*, 🟡 *Expiring Soon*, 🟢 *Valid*) and compliance rates.
- 💳 **Membership Fees & Receipts**: Track payments, membership renewal deadlines, printable payment receipts, and real-time current-year revenue KPI widgets.
- 📂 **AES-256-GCM Encrypted Attachments**: Secure upload and in-app streaming preview for sensitive medical certificates and financial receipts (stored encrypted on disk).
- 👥 **Dynamic Squad Groups**: Organize athletes into categories (e.g. *Under 12*, *Under 15*, *Senior Team*) using dynamic query rules or manual assignment.
- 🛡️ **Role-Based Access Control (RBAC)**: Fine-grained permissions matrix, Superadmin hierarchical impersonation, and mandatory GDPR warnings for sensitive data access.
- 📜 **Tamper-Evident Audit Logs**: Comprehensive activity logging tracking who accessed, created, updated, or deleted any resource.
- 🎨 **White-Label & Multi-Sport Branding**: Adapt the system to any club with dynamic Favicons, custom brand logos, primary colors, and 9 discipline presets (Baseball ⚾, Soccer ⚽, Basketball 🏀, Volleyball 🏐, Running 🏃, Swimming 🏊, Martial Arts 🥋, Trophy 🏆, Shield 🛡️).

---

## ⚡ Quick Start (Setup in 2 Minutes)

### 1. Clone the Repository
```bash
git clone https://github.com/your-org/athletibase.git
cd athletibase
```

### 2. Generate Cryptographic Keys & Configure `.env`
Run the automated setup script to generate high-entropy random secrets for AES-256 encryption, JWT authentication, and your Superadmin account:

```bash
# Interactive or default generation
python scripts/setup_env.py --club-name "My Sports Club ASD" --sport soccer --admin-email "admin@myclub.it"
```

> **Note**: Save the **Superadmin Password** printed in the terminal!

### 3. Launch with Docker Compose
```bash
docker compose up -d --build
```

### 4. Access the Platform
- **Web Application**: Open [http://localhost:3000](http://localhost:3000)
- **API Documentation (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Log in** with the Superadmin credentials generated in Step 2.

---

## 🎨 White-Label Customization

You can personalize AthletiBase for your sports organization in two ways:

### Option A: Via the Web Interface (Settings Page)
1. Log in as Superadmin and navigate to **Impostazioni (Settings)**.
2. Under **Profilo Club & Personalizzazione**, you can change:
   - Club Name & Subtitle
   - Primary Sport Discipline (updates app icon & browser Favicon)
   - Brand Color (interactive color picker)
   - Legal Entity Name, Tax Code / P.IVA, and Federation / EPS code.
   - Custom Logo URL.
3. Click **Salva Profilo Club** — changes apply instantly across the UI!

### Option B: Via Environment File (`.env`)
Adjust the branding variables in `.env`:
```env
APP_NAME=AthletiBase
CLUB_NAME="Olimpia Basket ASD"
CLUB_SUBTITLE="Associazione Sportiva Dilettantistica"
CLUB_SPORT=basketball
CLUB_PRIMARY_COLOR=#e65100
CLUB_LEGAL_NAME="Olimpia Basket A.S.D."
CLUB_TAX_CODE=97865430152
CLUB_FEDERATION_CODE=FIP-LOM-0123
```

---

## ⚙️ Environment Variables Reference

| Variable | Description | Default / Example |
|---|---|---|
| `APP_NAME` | Name of the platform engine | `AthletiBase` |
| `CLUB_NAME` | Name of your sports club | `My Sports Club ASD` |
| `CLUB_SPORT` | Sport discipline preset | `baseball`, `soccer`, `basketball`, `volleyball`, etc. |
| `CLUB_PRIMARY_COLOR` | Brand hex color | `#d90429` |
| `POSTGRES_USER` | PostgreSQL database user | `club_user` |
| `POSTGRES_PASSWORD` | PostgreSQL database password | *Generated random string* |
| `POSTGRES_DB` | PostgreSQL database name | `club_db` |
| `ENCRYPTION_KEY` | AES-256-GCM symmetric key (32 bytes) | *Generated 32-byte key* |
| `JWT_SECRET` | Secret key for JWT session tokens | *Generated 64-byte token* |
| `SUPERADMIN_EMAIL` | Initial superadmin email | `admin@admin.it` |
| `SUPERADMIN_PASSWORD` | Initial superadmin password | *Generated password* |
| `BACKUP_DIR` | Directory for database SQL dumps | `/app/backups` |
| `ATTACHMENTS_DIR` | Directory for encrypted file blobs | `/app/attachments` |

---

## 🔒 Security & Data Protection

AthletiBase is engineered according to **GDPR Art. 9 & Art. 32** data protection standards:

1. **Column-Level Database Encryption**: Sensitive personal attributes (fiscal codes, identity documents, phone numbers, addresses, medical details) are encrypted with **AES-256-GCM** before writing to PostgreSQL.
2. **Encrypted Attachments Volume**: PDF files and scans uploaded to `/app/attachments` are encrypted with binary AES-256-GCM and stored with obfuscated UUID filenames. Decryption happens on-the-fly via authenticated streaming.
3. **No Direct Database Web Exposure**: Direct web database administration interfaces (e.g. Adminer/phpPgAdmin) are eliminated to prevent bypass of the encryption layer.
4. **Anti-Escalation RBAC**: Users cannot grant permissions they do not possess, and impersonation requires strict hierarchical authorization.

For technical details, see the complete [Security Manual](docs/SECURITY.md).

---

## 🛠️ Useful Commands

### Populate Demo Data (for testing)
```bash
docker compose exec backend python /app/seed_full_demo.py
```

### Create an On-Demand Backup
```bash
# Via UI: Settings -> Trigger Backup, or via terminal:
docker compose exec backend python -c "import scheduler; from database import SessionLocal; scheduler.run_backup()"
```

### View Application Logs
```bash
docker compose logs -f backend
docker compose logs -f frontend
```

### Restart Services
```bash
docker compose restart
```

---

## 📄 License
This project is open-source and available under the **MIT License**.
