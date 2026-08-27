# AthletiBase — Security & Data Protection Architecture

This document provides a comprehensive overview of the technical, architectural, and procedural security measures implemented in **AthletiBase** to safeguard sensitive personal data (PII), special category health data (medical fitness certificates under **GDPR Art. 9**), and financial records (membership fee payments and receipts).

---

## 1. Executive Summary & Compliance Posture

AthletiBase follows a strict **Defense-in-Depth** and **Principle of Least Privilege** model:
- **No direct exposure**: Database engines and filesystem storages are isolated and accessible only via the authenticated API layer.
- **Zero-trust storage**: All sensitive database records and disk attachments are encrypted at rest using industry-standard authenticated cryptography.
- **Strict Authorization Guardrails**: Administrative actions, role escalations, and user impersonations are strictly monitored and constrained.

```mermaid
graph TD
    Client["Client Browser (HTTPS)"] -->|JWT Bearer / CORS| API["FastAPI Backend (/app)"]
    API -->|AES-256-GCM Decrypt/Encrypt| DB[("PostgreSQL Database (athletibase-db)")]
    API -->|AES-256-GCM Binary Ciphers| Filesystem[("Encrypted Attachments (/app/attachments)")]
    API -->|Encrypted Dumps| Backups[("Backup Volume (/app/backups)")]
    API -.->|Direct DB Access| Blocked["❌ Direct Web DB Clients Removed (No Adminer)"]
```

---

## 2. Data Encryption at Rest (GDPR Art. 9 & Art. 32)

### 2.1 Column-Level Database Encryption (AES-256-GCM)
All personally identifiable information (PII) and sensitive attributes stored in PostgreSQL are automatically encrypted before insertion and decrypted upon retrieval using SQLAlchemy TypeDecorators:
- **Algorithm**: `AES-256-GCM` (Galois/Counter Mode).
- **Key Size**: 256-bit symmetric key (`ENCRYPTION_KEY`).
- **Initialization Vector**: Cryptographically secure 12-byte random nonce (`os.urandom(12)`) generated per write operation to ensure distinct ciphertexts for identical plaintexts.
- **Encrypted Attributes**:
  - Athletes / Staff: First Name, Last Name, Fiscal Code (Codice Fiscale), Identity Card Number, Date of Birth, Address, Domicile, Phone Number, Email, Allergies, Medical Expiry Date, Disability (Law 104) flags.
  - Parents / Guardians: First Name, Last Name, Phone Number, Fiscal Code.

### 2.2 Sensitive Document & File Encryption (`./attachments/`)
Medical certificates (scans/PDFs) and payment receipts uploaded to the system are never stored in plaintext on disk:
1. **Binary Blob Encryption**: The raw file bytes are encrypted with AES-256-GCM before writing to the filesystem.
2. **UUID File Obfuscation**: Files are saved with randomized UUID v4 names (e.g. `e4f1a28c-9b73-4f21-88de-1e3d4891a27b.enc`). The original human-readable filename is encrypted inside the database.
3. **No Public Static Directory**: The `attachments/` folder is not served statically via Nginx or web servers. Access is strictly mediated by the backend through authenticated streaming endpoints.
4. **Streaming Decryption**: Decryption occurs on-the-fly directly into the HTTP response stream (`inline` for in-app preview, `attachment` for download).

---

## 3. Network Isolation & Removal of Direct Database Access

1. **Elimination of Web Database Frontends**:
   - Direct web-based database management tools (such as Adminer or phpPgAdmin) have been completely removed from `docker-compose.yml` to prevent automated credential bruteforce or session hijacking attacks against the database port.
2. **Docker Internal Network Isolation**:
   - The PostgreSQL instance (`athletibase-db`) communicates exclusively with the backend service over Docker's internal container network.
3. **Strict CORS Policies**:
   - The backend API rejects cross-origin requests from unauthorized domains, restricting browser access to the configured frontend origin (`http://localhost:3000`).

---

## 4. Authentication, Session & Token Security

1. **JSON Web Tokens (JWT)**:
   - User sessions are authenticated using signed JWT tokens (HS256).
   - Tokens embed user subject (`sub`), active role (`role`), and fine-grained permissions array.
2. **Session Lifetimes & Proactive Logout**:
   - Configurable session durations (e.g. `8h`, `24h`) defined in system configuration.
   - Frontend monitors token expiration and automatically clears credentials on expiry.
3. **HTTP Basic Auth for Machine Integration**:
   - Dedicated endpoints (such as Google Sheets integration) utilize constant-time string comparison (`secrets.compare_digest`) to prevent timing attack vulnerabilities.
4. **Password Security**:
   - Passwords are hashed using bcrypt with salt rounds.
   - Passwords must satisfy complexity constraints: minimum 8 characters, at least 1 uppercase letter, 1 number, and 1 special symbol.

---

## 5. Role-Based Access Control (RBAC) & Impersonation Guardrails

The system enforces a hierarchical RBAC architecture:

```mermaid
graph LR
    Superadmin["⭐ Superadmin (System Role)"] -->|Can Impersonate| SubordinateRoles["Custom Roles (e.g. Segreteria, Coach)"]
    SubordinateRoles -->|Can Impersonate| DesignatedSubordinates["Explicitly Permitted Subordinate Roles"]
    SubordinateRoles -.->|FORBIDDEN| Superadmin
```

### 5.1 Superadmin Immutability
- The default `superadmin` role is permanent and cannot be deleted or downgraded.
- **Strict Non-Impersonation Rule**: No user or custom role can ever impersonate a Superadmin account. Any attempt triggers immediate `HTTP 403 Forbidden` response and an audit security alert.

### 5.2 Configurable Role Hierarchy
- Custom roles can only impersonate other roles if explicitly permitted in `Role.can_impersonate_role_ids`.
- **Anti-Chaining / Anti-Nesting**: If a user is currently in an impersonated session, starting a nested impersonation is blocked.

### 5.3 GDPR Legal Liability Warning for Superadmins
- When the Superadmin creates or edits a custom role and assigns sensitive permissions (`members:read`, `payments:read`, `attachments:read`), the system prompts a mandatory **GDPR Compliance & Legal Liability Dialog**.
- The administrator must acknowledge their legal responsibility as data controller before the sensitive role can be activated.

---

## 6. Input Validation, Magic Bytes & Anti-Malware

1. **Magic Bytes MIME Validation**:
   - File uploads are validated by reading the true binary header bytes (`%PDF-`, `\xFF\xD8\xFF`, `\x89PNG`, `RIFF....WEBP`), preventing attackers from uploading malicious executables with spoofed file extensions.
2. **Strict File Size Limits**:
   - Maximum upload limit is strictly enforced at **10 MB per file** to mitigate Denial of Service (DoS) and disk exhaustion attacks.
3. **Path Traversal Protection**:
   - All filesystem operations force `os.path.basename` extraction, blocking directory traversal attempts (`../../etc/passwd`).
4. **Data Integrity (SHA-256 Checksums)**:
   - Every file calculates a SHA-256 checksum during upload, recorded in the database to verify integrity during its retention lifecycle.

---

## 7. Disaster Recovery & Backup Integrity

1. **Automated Scheduled Backups**:
   - Configurable cron scheduler generates daily database dumps at designated off-peak hours.
2. **Encrypted Archive Retention**:
   - Retention policy automatically purges expired backups after the configured retention window (e.g. 30 days).
3. **Hot Restore Mechanism**:
   - Point-in-time database restoration executes in isolated transactions with automatic schema rebuilding.

---

## 8. Summary of Security Matrix

| Security Domain | Defense Mechanism | Implementation Detail |
|---|---|---|
| **Database Encryption** | AES-256-GCM | Column-level TypeDecorator with 12-byte random nonce |
| **File Storage** | AES-256-GCM + UUID | Binary envelope encryption on disk, UUID v4 filenames |
| **File Validation** | Magic Bytes Inspection | Inspects header signatures for PDF, PNG, JPG, WEBP |
| **Access Control** | JWT + Granular RBAC | Token-verified permission matrix on all API endpoints |
| **Direct DB Access** | Prohibited | Adminer removed, raw database port unexposed to web |
| **Impersonation** | Anti-Escalation & Guardrails | Superadmin locked, no chaining, hierarchy checks |
| **GDPR Compliance** | Mandatory Superadmin Consent | Confirmation dialog required when delegating sensitive data access |
| **Disaster Recovery** | Automated Compressed Backups | Daily cron-scheduled dumps with automatic cleanup |
