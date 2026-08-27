"""
AthletiBase - Full Demo Seeding Script
======================================
Popola il database con ruoli, gerarchie di impersonificazione, utenti,
soci (atleti e staff con genitori), pagamenti, gruppi, allegati crittografati AES-256-GCM
e log di audit per simulare l'applicativo a pieno regime.
"""

from datetime import date, datetime, timedelta
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from database import SessionLocal
import models
import attachments as attachment_service

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def seed():
    db: Session = SessionLocal()
    try:
        print("[*] Avvio popolamento database con dati demo completi...")

        # ----------------------------------------------------
        # 1. RUOLI E GERARCHIA DI IMPERSONIFICAZIONE
        # ----------------------------------------------------
        print("[*] Configurazione Ruoli...")
        role_coach = db.query(models.Role).filter(models.Role.name == "Staff Tecnico (Coach)").first()
        if not role_coach:
            role_coach = models.Role(
                name="Staff Tecnico (Coach)",
                is_system=False,
                permissions=["members:read", "attachments:read"],
                can_impersonate_role_ids=[],
            )
            db.add(role_coach)
            db.flush()

        role_doctor = db.query(models.Role).filter(models.Role.name == "Medico Sociale").first()
        if not role_doctor:
            role_doctor = models.Role(
                name="Medico Sociale",
                is_system=False,
                permissions=["members:read", "attachments:read", "attachments:create", "attachments:delete"],
                can_impersonate_role_ids=[],
            )
            db.add(role_doctor)
            db.flush()

        role_treasurer = db.query(models.Role).filter(models.Role.name == "Tesoriere").first()
        if not role_treasurer:
            role_treasurer = models.Role(
                name="Tesoriere",
                is_system=False,
                permissions=["payments:read", "payments:create", "payments:update", "payments:delete", "attachments:read", "attachments:create"],
                can_impersonate_role_ids=[],
            )
            db.add(role_treasurer)
            db.flush()

        role_secretary = db.query(models.Role).filter(models.Role.name == "Segreteria").first()
        if not role_secretary:
            role_secretary = models.Role(
                name="Segreteria",
                is_system=False,
                permissions=[
                    "members:read", "members:create", "members:update",
                    "payments:read", "payments:create", "payments:update",
                    "attachments:read", "attachments:create", "attachments:delete",
                    "users:read", "roles:read", "logs:read"
                ],
                can_impersonate_role_ids=[role_coach.id, role_doctor.id],
            )
            db.add(role_secretary)
            db.flush()
        else:
            role_secretary.can_impersonate_role_ids = [role_coach.id, role_doctor.id]

        db.commit()

        # ----------------------------------------------------
        # 2. UTENTI
        # ----------------------------------------------------
        print("[*] Creazione Utenti demo...")
        users_data = [
            ("segreteria@athletibase.it", "Segreteria2026!", role_secretary.id),
            ("coach.mario@athletibase.it", "Coach2026!", role_coach.id),
            ("medico.laura@athletibase.it", "Medico2026!", role_doctor.id),
            ("tesoriere@athletibase.it", "Tesoriere2026!", role_treasurer.id),
        ]

        for email, pwd, r_id in users_data:
            existing = db.query(models.User).filter(models.User.email == email).first()
            if not existing:
                db.add(models.User(
                    email=email,
                    hashed_password=hash_password(pwd),
                    role_id=r_id,
                    is_active=True,
                    created_by="admin@admin.it",
                ))
        db.commit()

        # ----------------------------------------------------
        # 3. SOCI (ATLETI E STAFF)
        # ----------------------------------------------------
        print("[*] Inserimento Soci (Atleti e Staff)...")
        members_data = [
            # 1. Atleta Minorenne - Certificato Valido
            {
                "first_name": "Leonardo",
                "last_name": "Ferrari",
                "date_of_birth": date(2013, 6, 14),
                "birth_place": "Milano",
                "birth_province": "MI",
                "nationality": "Italiana",
                "sex": "M",
                "phone": "+39 338 1234567",
                "fiscal_code": "FRRLND13H14F205Z",
                "address_residence": "Via Garibaldi 12, Milano (MI)",
                "email": "famiglia.ferrari@gmail.com",
                "allergies": "Nessuna allergia nota",
                "has_104_certification": False,
                "is_minor": True,
                "kit_size": "YM",
                "association_role": "athlete",
                "jersey_number": 7,
                "fibs_card_number": "FIBS-2026-00412",
                "medical_certificate_expiry": date(2027, 3, 15),
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": [
                    {
                        "first_name": "Marco",
                        "last_name": "Ferrari",
                        "phone": "+39 338 1234567",
                        "fiscal_code": "FRRMRC80A01F205K",
                        "relationship_type": "father"
                    },
                    {
                        "first_name": "Elena",
                        "last_name": "Bianchi",
                        "phone": "+39 339 7654321",
                        "fiscal_code": "BNCLNE82B41F205T",
                        "relationship_type": "mother"
                    }
                ]
            },
            # 2. Atleta Minorenne - Certificato SCADUTO
            {
                "first_name": "Sofia",
                "last_name": "Romano",
                "date_of_birth": date(2011, 3, 22),
                "birth_place": "Monza",
                "birth_province": "MB",
                "nationality": "Italiana",
                "sex": "F",
                "phone": "+39 347 9876543",
                "fiscal_code": "RMNSFO11C62F704Y",
                "address_residence": "Via Roma 45, Monza (MB)",
                "email": "sofia.romano.baseball@gmail.com",
                "allergies": "Allergia alle graminacee",
                "has_104_certification": False,
                "is_minor": True,
                "kit_size": "YL",
                "association_role": "athlete",
                "jersey_number": 24,
                "fibs_card_number": "FIBS-2026-00413",
                "medical_certificate_expiry": date(2026, 7, 10), # SCADUTO
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": [
                    {
                        "first_name": "Giuseppe",
                        "last_name": "Romano",
                        "phone": "+39 347 9876543",
                        "fiscal_code": "RMNGPP75C12F704A",
                        "relationship_type": "father"
                    }
                ]
            },
            # 3. Atleta Minorenne - Certificato IN SCADENZA (< 30 giorni)
            {
                "first_name": "Matteo",
                "last_name": "Colombo",
                "date_of_birth": date(2010, 9, 8),
                "birth_place": "Sesto San Giovanni",
                "birth_province": "MI",
                "nationality": "Italiana",
                "sex": "M",
                "phone": "+39 320 4455667",
                "fiscal_code": "CLBMTT10P08I690X",
                "address_residence": "Viale Gramsci 102, Sesto S.G. (MI)",
                "email": "matteo.colombo.sport@yahoo.it",
                "allergies": "Nessuna",
                "has_104_certification": False,
                "is_minor": True,
                "kit_size": "S",
                "association_role": "athlete",
                "jersey_number": 10,
                "fibs_card_number": "FIBS-2026-00414",
                "medical_certificate_expiry": date(2026, 9, 15), # In scadenza
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": [
                    {
                        "first_name": "Andrea",
                        "last_name": "Colombo",
                        "phone": "+39 320 4455667",
                        "fiscal_code": "CLBNDR78A15I690M",
                        "relationship_type": "father"
                    }
                ]
            },
            # 4. Atleta Adulto - Certificato Valido
            {
                "first_name": "Alessandro",
                "last_name": "Ricci",
                "date_of_birth": date(2003, 11, 30),
                "birth_place": "Milano",
                "birth_province": "MI",
                "nationality": "Italiana",
                "sex": "M",
                "phone": "+39 333 8899001",
                "fiscal_code": "RCCLSN03S30F205P",
                "address_residence": "Corso Buenos Aires 80, Milano (MI)",
                "email": "alessandro.ricci.pitcher@gmail.com",
                "allergies": "Intolleranza al lattosio",
                "has_104_certification": False,
                "is_minor": False,
                "kit_size": "L",
                "association_role": "athlete",
                "jersey_number": 99,
                "fibs_card_number": "FIBS-2026-00101",
                "medical_certificate_expiry": date(2027, 4, 30),
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": []
            },
            # 5. Atleta Adulto - Certificato SCADUTO
            {
                "first_name": "Davide",
                "last_name": "Marino",
                "date_of_birth": date(2001, 4, 18),
                "birth_place": "Cinisello Balsamo",
                "birth_province": "MI",
                "nationality": "Italiana",
                "sex": "M",
                "phone": "+39 349 1122334",
                "fiscal_code": "MRNDVD01D18C728J",
                "address_residence": "Via Libertà 22, Cinisello Balsamo (MI)",
                "email": "d.marino.catcher@outlook.com",
                "allergies": "Nessuna",
                "has_104_certification": False,
                "is_minor": False,
                "kit_size": "XL",
                "association_role": "athlete",
                "jersey_number": 2,
                "fibs_card_number": "FIBS-2026-00102",
                "medical_certificate_expiry": date(2026, 6, 20), # SCADUTO
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": []
            },
            # 6. Atleta Minorenne - Certificato Valido
            {
                "first_name": "Chiara",
                "last_name": "Galli",
                "date_of_birth": date(2014, 1, 25),
                "birth_place": "Rho",
                "birth_province": "MI",
                "nationality": "Italiana",
                "sex": "F",
                "phone": "+39 340 5566778",
                "fiscal_code": "GLLCHR14A65H264K",
                "address_residence": "Via Matteotti 5, Rho (MI)",
                "email": "famiglia.galli.rho@gmail.com",
                "allergies": "Nessuna",
                "has_104_certification": False,
                "is_minor": True,
                "kit_size": "YS",
                "association_role": "athlete",
                "jersey_number": 15,
                "fibs_card_number": "FIBS-2026-00415",
                "medical_certificate_expiry": date(2027, 2, 28),
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": [
                    {
                        "first_name": "Fabio",
                        "last_name": "Galli",
                        "phone": "+39 340 5566778",
                        "fiscal_code": "GLLFBA76A10H264O",
                        "relationship_type": "father"
                    }
                ]
            },
            # 7. Atleta Minorenne - Certificato IN SCADENZA
            {
                "first_name": "Gabriele",
                "last_name": "Conti",
                "date_of_birth": date(2012, 12, 5),
                "birth_place": "Monza",
                "birth_province": "MB",
                "nationality": "Italiana",
                "sex": "M",
                "phone": "+39 345 6677889",
                "fiscal_code": "CNTGBR12T05F704L",
                "address_residence": "Via Appiani 18, Monza (MB)",
                "email": "conti.gabriele@athletibase.it",
                "allergies": "Nessuna",
                "has_104_certification": False,
                "is_minor": True,
                "kit_size": "YM",
                "association_role": "athlete",
                "jersey_number": 42,
                "fibs_card_number": "FIBS-2026-00416",
                "medical_certificate_expiry": date(2026, 9, 20), # In scadenza
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": [
                    {
                        "first_name": "Roberta",
                        "last_name": "Sala",
                        "phone": "+39 345 6677889",
                        "fiscal_code": "SLARBR83T45F704Z",
                        "relationship_type": "mother"
                    }
                ]
            },
            # 8. Staff Tecnico - Head Coach
            {
                "first_name": "Mario",
                "last_name": "Rossi",
                "date_of_birth": date(1982, 5, 10),
                "birth_place": "Bologna",
                "birth_province": "BO",
                "nationality": "Italiana",
                "sex": "M",
                "phone": "+39 335 1122334",
                "fiscal_code": "RSSMRA82E10A944D",
                "address_residence": "Via Andrea Doria 14, Milano (MI)",
                "email": "mario.rossi.coach@athletibase.it",
                "allergies": "Nessuna",
                "has_104_certification": False,
                "is_minor": False,
                "kit_size": "XL",
                "association_role": "coach",
                "jersey_number": 55,
                "fibs_card_number": "FIBS-TECH-00088",
                "medical_certificate_expiry": date(2027, 6, 30),
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": []
            },
            # 9. Staff - Medico Sociale
            {
                "first_name": "Laura",
                "last_name": "De Luca",
                "date_of_birth": date(1985, 8, 14),
                "birth_place": "Milano",
                "birth_province": "MI",
                "nationality": "Italiana",
                "sex": "F",
                "phone": "+39 339 9988776",
                "fiscal_code": "DLCLRA85M54F205W",
                "address_residence": "Via Pisani 20, Milano (MI)",
                "email": "dr.deluca@athletibase.it",
                "allergies": "Nessuna",
                "has_104_certification": False,
                "is_minor": False,
                "kit_size": "M",
                "association_role": "doctor",
                "jersey_number": None,
                "fibs_card_number": "FIBS-MED-00012",
                "medical_certificate_expiry": date(2027, 12, 31),
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": []
            },
            # 10. Staff - Dirigente Accompagnatore
            {
                "first_name": "Giovanni",
                "last_name": "Fontana",
                "date_of_birth": date(1974, 10, 3),
                "birth_place": "Cremona",
                "birth_province": "CR",
                "nationality": "Italiana",
                "sex": "M",
                "phone": "+39 348 2233445",
                "fiscal_code": "FNTGNN74R03D150J",
                "address_residence": "Via Larga 8, Milano (MI)",
                "email": "g.fontana.manager@athletibase.it",
                "allergies": "Nessuna",
                "has_104_certification": False,
                "is_minor": False,
                "kit_size": "L",
                "association_role": "manager",
                "jersey_number": None,
                "fibs_card_number": "FIBS-DIR-00045",
                "medical_certificate_expiry": date(2027, 9, 30),
                "membership_fee_expiry": date(2026, 12, 31),
                "is_registered": True,
                "created_by": "admin@admin.it",
                "parents": []
            }
        ]

        created_members = []
        for m_data in members_data:
            parents = m_data.pop("parents", [])
            m = models.Member(**m_data)
            db.add(m)
            db.flush()
            created_members.append(m)

            for p_data in parents:
                p = models.MemberParent(member_id=m.id, **p_data)
                db.add(p)

        db.commit()

        # ----------------------------------------------------
        # 4. GRUPPI / SQUADRE
        # ----------------------------------------------------
        print("[*] Creazione Gruppi Squadra...")
        g_u12 = models.Group(
            name="Under 12 Baseball",
            description="Squadra giovanile categoria Ragazzi Under 12",
            color="#0066cc",
            logic="AND",
            created_by="admin@admin.it"
        )
        db.add(g_u12)
        db.flush()
        db.add(models.GroupRule(group_id=g_u12.id, field="association_role", operator="eq", value="athlete"))
        db.add(models.GroupRule(group_id=g_u12.id, field="age", operator="lte", value="12"))

        g_u15 = models.Group(
            name="Under 15 Baseball",
            description="Squadra allievi Under 15 campionato regionale",
            color="#2e7d32",
            logic="AND",
            created_by="admin@admin.it"
        )
        db.add(g_u15)
        db.flush()
        db.add(models.GroupRule(group_id=g_u15.id, field="association_role", operator="eq", value="athlete"))
        db.add(models.GroupRule(group_id=g_u15.id, field="age", operator="between", value="13", value2="15"))

        g_senior = models.Group(
            name="Prima Squadra (Serie C)",
            description="Squadra Seniores Baseball Federale FIBS",
            color="#d90429",
            logic="AND",
            created_by="admin@admin.it"
        )
        db.add(g_senior)
        db.flush()
        db.add(models.GroupRule(group_id=g_senior.id, field="association_role", operator="eq", value="athlete"))
        db.add(models.GroupRule(group_id=g_senior.id, field="age", operator="gte", value="18"))

        g_staff = models.Group(
            name="Staff & Direttivo",
            description="Tutti i tecnici, medici e dirigenti societari",
            color="#8e24aa",
            logic="OR",
            created_by="admin@admin.it"
        )
        db.add(g_staff)
        db.flush()
        db.add(models.GroupRule(group_id=g_staff.id, field="association_role", operator="eq", value="coach"))
        db.add(models.GroupRule(group_id=g_staff.id, field="association_role", operator="eq", value="doctor"))
        db.add(models.GroupRule(group_id=g_staff.id, field="association_role", operator="eq", value="manager"))

        db.commit()

        # ----------------------------------------------------
        # 5. PAGAMENTI QUOTE ASSOCIATIVE
        # ----------------------------------------------------
        print("[*] Inserimento Quote e Pagamenti...")
        payments_data = [
            (created_members[0].id, 350.00, date(2026, 1, 15), "Stagione 2026", "Quota annuale Under 12 con kit gara"),
            (created_members[0].id, 60.00,  date(2026, 3, 20), "Torneo Pasqua", "Iscrizione e trasferta Torneo di Primavera"),
            (created_members[1].id, 350.00, date(2026, 2, 10), "Stagione 2026", "Quota annuale Under 15 - Bonifico Unicredit"),
            (created_members[2].id, 180.00, date(2026, 1, 20), "1° Rata 2026", "Acconto iscrizione agonistica"),
            (created_members[2].id, 170.00, date(2026, 4, 15), "2° Rata 2026", "Saldo quota annuale"),
            (created_members[3].id, 420.00, date(2026, 1, 10), "Stagione 2026", "Quota Seniores Serie C"),
            (created_members[4].id, 420.00, date(2026, 2, 5),  "Stagione 2026", "Quota Seniores Serie C"),
            (created_members[5].id, 300.00, date(2026, 2, 18), "Stagione 2026", "Quota Mini Baseball"),
        ]

        created_payments = []
        for mem_id, amt, p_date, period, notes in payments_data:
            pay = models.MemberPayment(
                member_id=mem_id,
                amount=amt,
                payment_date=p_date,
                period=period,
                notes=notes,
                created_by="tesoriere@athletibase.it"
            )
            db.add(pay)
            db.flush()
            created_payments.append(pay)

        db.commit()

        # ----------------------------------------------------
        # 6. ALLEGATI CRITTOGRAFATI AES-256-GCM (Certificati e Ricevute)
        # ----------------------------------------------------
        print("[*] Caricamento Allegati Crittografati AES-256-GCM...")

        # Sample PDF dummy bytes
        dummy_pdf_cert = b"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 595 842]>>endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000052 00000 n \n0000000101 00000 n \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n162\n%%EOF\n"
        dummy_pdf_receipt = b"%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n"

        # Allegato 1: Certificato Medico per Leonardo Ferrari (Member 0)
        stored_fn, sha, fsize = attachment_service.save_encrypted_attachment(dummy_pdf_cert)
        db.add(models.Attachment(
            entity_type="member",
            entity_id=created_members[0].id,
            category="medical_certificate",
            original_filename="certificato_medico_ferrari_leonardo_2027.pdf",
            stored_filename=stored_fn,
            content_type="application/pdf",
            file_size_bytes=fsize,
            file_hash_sha256=sha,
            description="Certificato medico idoneità agonistica tipo B1 rilasciato da Medico dello Sport",
            created_by="medico.laura@athletibase.it"
        ))

        # Allegato 2: Certificato Medico per Alessandro Ricci (Member 3)
        stored_fn2, sha2, fsize2 = attachment_service.save_encrypted_attachment(dummy_pdf_cert)
        db.add(models.Attachment(
            entity_type="member",
            entity_id=created_members[3].id,
            category="medical_certificate",
            original_filename="visita_agonistica_ricci_alessandro.pdf",
            stored_filename=stored_fn2,
            content_type="application/pdf",
            file_size_bytes=fsize2,
            file_hash_sha256=sha2,
            description="Visita medica annuale idoneità Serie C",
            created_by="medico.laura@athletibase.it"
        ))

        # Allegato 3: Contabile / Ricevuta per il pagamento di Marco Ferrari (Payment 0)
        stored_fn3, sha3, fsize3 = attachment_service.save_encrypted_attachment(dummy_pdf_receipt)
        db.add(models.Attachment(
            entity_type="payment",
            entity_id=created_payments[0].id,
            category="payment_receipt",
            original_filename="bonifico_quota_ferrari_2026.pdf",
            stored_filename=stored_fn3,
            content_type="application/pdf",
            file_size_bytes=fsize3,
            file_hash_sha256=sha3,
            description="Distinta contabile bonifico bancario quota annuale",
            created_by="tesoriere@athletibase.it"
        ))

        db.commit()

        # ----------------------------------------------------
        # 7. LOG DI AUDIT INIZIALI
        # ----------------------------------------------------
        print("[*] Inserimento Log di Audit...")
        audit_events = [
            ("admin@admin.it", "create", "role", role_secretary.id, "Segreteria"),
            ("admin@admin.it", "create", "role", role_coach.id, "Staff Tecnico (Coach)"),
            ("admin@admin.it", "create", "user", None, "segreteria@athletibase.it"),
            ("admin@admin.it", "create", "user", None, "coach.mario@athletibase.it"),
            ("segreteria@athletibase.it", "create", "member", created_members[0].id, "Leonardo Ferrari"),
            ("segreteria@athletibase.it", "create", "member", created_members[1].id, "Sofia Romano"),
            ("tesoriere@athletibase.it", "create", "payment", created_payments[0].id, "Quota 350.00 €"),
            ("medico.laura@athletibase.it", "create", "attachment", None, "certificato_medico_ferrari_leonardo_2027.pdf"),
        ]

        for u_email, act, r_type, r_id, r_lbl in audit_events:
            db.add(models.AuditLog(
                user_email=u_email,
                action=act,
                resource_type=r_type,
                resource_id=r_id,
                resource_label=r_lbl,
            ))

        db.commit()
        print("[+] SEEDING COMPLETATO CON SUCCESSO!")
        print("    - 10 Soci (7 Atleti con vari stati medici, 3 Staff)")
        print("    - 4 Gruppi Squadra con regole dinamiche")
        print("    - 4 Ruoli Personalizzati con Gerarchia di Impersonificazione")
        print("    - 4 Utenti Operativi con relative password")
        print("    - 8 Pagamenti e Quote Associative")
        print("    - 3 Documenti Allegati Crittografati AES-256-GCM")
        print("    - 8 Voci di Log di Audit")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
