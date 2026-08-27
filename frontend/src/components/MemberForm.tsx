import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MemberPayload } from "../api";
import { useWindowWidth } from "../hooks/useWindowWidth";

// ── Constants ──────────────────────────────────────────────────────────────

const STAFF_ROLES_FORM = ["coach", "manager"] as const;
const SEX_OPTIONS = ["M", "F"] as const;
const KIT_SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"] as const;
const PARENT_TYPES = ["father", "mother", "guardian"] as const;
const PHONE_RE = /^\+?[\d\s\-().]{7,20}$/;

// ── Address types ──────────────────────────────────────────────────────────

interface AddressParts { street: string; city: string; province: string; cap: string; }
const emptyAddress = (): AddressParts => ({ street: "", city: "", province: "", cap: "" });

function formatAddress(p: AddressParts): string | null {
  const parts = [
    p.street,
    p.city && p.province ? `${p.city} (${p.province.toUpperCase()})` : (p.city || p.province),
    p.cap,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

function parseAddress(s: string | null | undefined): AddressParts {
  if (!s) return emptyAddress();
  const m = s.match(/^(.*),\s*(.*?)\s*\(([A-Za-z]{2})\),?\s*(\d{4,5})?\s*$/);
  if (m) return { street: m[1].trim(), city: m[2].trim(), province: m[3].toUpperCase(), cap: m[4] ?? "" };
  return { street: s, city: "", province: "", cap: "" };
}

interface AddressCorrection {
  fieldLabel: string;
  field: "address_residence" | "address_domicile";
  original: AddressParts;
  suggested: AddressParts;
}

// ── Parent type ────────────────────────────────────────────────────────────

interface ParentEntry {
  first_name: string;
  last_name: string;
  phone: string;
  fiscal_code: string;
  relationship_type: string;
}

const emptyParent = (): ParentEntry => ({
  first_name: "", last_name: "", phone: "", fiscal_code: "", relationship_type: "",
});

// ── Form state ─────────────────────────────────────────────────────────────

interface FormState {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  sex: string;
  birth_place: string;
  birth_province: string;
  nationality: string;
  phone: string;
  fiscal_code: string;
  id_card_number: string;
  id_card_expiry: string;
  address_residence: AddressParts;
  domicile_same: boolean;
  address_domicile: AddressParts;
  email: string;
  allergies: string;
  law_article: string;
  is_minor: boolean;
  kit_size: string;
  association_role: string;
  jersey_number: string;
  fibs_card_number: string;
  medical_certificate_expiry: string;
  is_registered: boolean;
  parents: ParentEntry[];
}

function calcAge(dob: string): number {
  const b = new Date(dob); const t = new Date();
  let a = t.getFullYear() - b.getFullYear();
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--;
  return a;
}

function toFormState(initial: MemberPayload): FormState {
  const dob = initial.date_of_birth ?? "";
  const isMinor = initial.is_minor ?? (dob ? calcAge(dob) < 18 : false);
  return {
    first_name: initial.first_name ?? "",
    last_name: initial.last_name ?? "",
    date_of_birth: dob,
    sex: initial.sex ?? "",
    birth_place: initial.birth_place ?? "",
    birth_province: initial.birth_province ?? "",
    nationality: initial.nationality ?? "",
    phone: initial.phone ?? "",
    fiscal_code: initial.fiscal_code ?? "",
    id_card_number: initial.id_card_number ?? "",
    id_card_expiry: initial.id_card_expiry ?? "",
    address_residence: parseAddress(initial.address_residence),
    domicile_same: !initial.address_domicile,
    address_domicile: parseAddress(initial.address_domicile),
    email: initial.email ?? "",
    allergies: initial.allergies ?? "",
    law_article: initial.law_article ?? "",
    is_minor: isMinor,
    kit_size: initial.kit_size ?? "",
    association_role: initial.association_role ?? "",
    jersey_number: initial.jersey_number?.toString() ?? "",
    fibs_card_number: initial.fibs_card_number ?? "",
    medical_certificate_expiry: initial.medical_certificate_expiry ?? "",
    is_registered: initial.is_registered ?? false,
    parents: initial.parents?.map(p => ({ ...p })) ?? [],
  };
}

function toPayload(f: FormState, variant: "athletes" | "staff"): MemberPayload {
  const isCoach = f.association_role === "coach";
  return {
    first_name: f.first_name,
    last_name: f.last_name,
    date_of_birth: f.date_of_birth,
    sex: f.sex || null,
    birth_place: f.birth_place || null,
    birth_province: f.birth_province || null,
    nationality: f.nationality || null,
    phone: f.phone || null,
    fiscal_code: f.fiscal_code || null,
    id_card_number: f.id_card_number || null,
    id_card_expiry: f.id_card_expiry || null,
    address_residence: formatAddress(f.address_residence),
    address_domicile: f.domicile_same ? null : formatAddress(f.address_domicile),
    email: f.email || null,
    allergies: f.allergies || null,
    has_104_certification: !!f.law_article.trim(),
    law_article: f.law_article || null,
    is_minor: variant === "staff" ? false : f.is_minor,
    kit_size: f.kit_size || null,
    association_role: variant === "athletes" ? "athlete" : (f.association_role || null),
    jersey_number: variant === "athletes" ? (f.jersey_number ? parseInt(f.jersey_number) : null) : null,
    fibs_card_number: f.is_registered ? (f.fibs_card_number || null) : null,
    medical_certificate_expiry: variant === "staff" && !isCoach ? null : (f.medical_certificate_expiry || null),
    is_registered: f.is_registered,
    parents: variant === "staff" ? [] : (f.is_minor ? f.parents : []),
  };
}

// ── Address verification ───────────────────────────────────────────────────

async function verifyAddress(parts: AddressParts): Promise<AddressParts | null> {
  if (!parts.street && !parts.city) return null;
  try {
    const params = new URLSearchParams({
      street: parts.street, city: parts.city, country: "Italy",
      format: "json", limit: "1", addressdetails: "1",
    });
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
    const data = await res.json();
    if (!data.length) return null;
    const a = data[0].address ?? {};
    return {
      street: parts.street,
      city: a.city || a.town || a.village || a.municipality || parts.city,
      province: (a.county || parts.province).slice(0, 5),
      cap: a.postcode ?? parts.cap,
    };
  } catch { return null; }
}

function hasDiff(a: AddressParts, b: AddressParts): boolean {
  return (!!a.cap && !!b.cap && a.cap !== b.cap) ||
    (!!a.city && !!b.city && a.city.toLowerCase() !== b.city.toLowerCase());
}

// ── Main component ─────────────────────────────────────────────────────────

interface Props {
  initial: MemberPayload;
  onSubmit: (d: MemberPayload) => void;
  onCancel: () => void;
  isEditing: boolean;
  variant: "athletes" | "staff";
}

export default function MemberForm({ initial, onSubmit, onCancel, isEditing, variant }: Props) {
  const { t } = useTranslation();
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [verifying, setVerifying] = useState(false);
  const [corrections, setCorrections] = useState<AddressCorrection[]>([]);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [formError, setFormError] = useState("");
  const isMobile = useWindowWidth() < 640;

  const initialId = (initial as any).id as number | undefined;
  useEffect(() => { setForm(toFormState(initial)); }, [initialId]);

  // Auto-detect minor status from date of birth
  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dob = e.target.value;
    setForm(f => ({
      ...f,
      date_of_birth: dob,
      ...(dob ? { is_minor: calcAge(dob) < 18 } : {}),
    }));
  };

  const set = (field: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [field]: e.target.value }));

  const isCoach = form.association_role === "coach";
  const row2: React.CSSProperties = isMobile
    ? { display: "flex", flexDirection: "column", gap: "12px" }
    : { display: "flex", gap: "14px" };

  // ── Validation ────────────────────────────────────────────────────────────

  const validate = (): string => {
    if (!form.first_name.trim()) return t("form.firstName") + " required";
    if (!form.last_name.trim()) return t("form.lastName") + " required";
    if (!form.date_of_birth) return t("form.dateOfBirth") + " required";
    if (form.phone && !PHONE_RE.test(form.phone))
      return t("errors.phoneInvalid");
    if (variant === "staff" && !form.association_role)
      return t("form.associationRole") + " required";
    if (variant === "athletes" && form.is_minor) {
      if (form.parents.length === 0) return t("errors.parentRequired");
      const hasFM = form.parents.some(p => p.relationship_type === "father" || p.relationship_type === "mother");
      if (!hasFM) return t("errors.parentFatherMotherRequired");
      for (const p of form.parents) {
        if (!p.first_name.trim() || !p.last_name.trim() || !p.phone.trim() ||
          !p.fiscal_code.trim() || !p.relationship_type)
          return t("errors.parentFieldsRequired");
      }
    }
    if (variant === "athletes" && form.jersey_number) {
      const n = parseInt(form.jersey_number);
      if (isNaN(n) || n < 1 || n > 1000) return t("errors.jerseyNumberRange");
    }
    return "";
  };

  // ── Submit flow ───────────────────────────────────────────────────────────

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setFormError(err); return; }
    setFormError("");
    setShowPrivacy(true);
  };

  const proceedAfterPrivacy = async () => {
    setShowPrivacy(false);
    setVerifying(true);
    const found: AddressCorrection[] = [];
    const toVerify: ["address_residence" | "address_domicile", string][] = [
      ["address_residence", t("form.addressResidence")],
      ...(!form.domicile_same ? [["address_domicile", t("form.addressDomicile")] as ["address_domicile", string]] : []),
    ];
    for (const [field, label] of toVerify) {
      const original = form[field] as AddressParts;
      const suggested = await verifyAddress(original);
      if (suggested && hasDiff(original, suggested))
        found.push({ field, fieldLabel: label, original, suggested });
    }
    setVerifying(false);
    if (found.length > 0) { setCorrections(found); }
    else { onSubmit(toPayload(form, variant)); }
  };

  const applyCorrections = (accepted: Set<"address_residence" | "address_domicile">) => {
    const updated = { ...form };
    for (const c of corrections) {
      if (accepted.has(c.field)) updated[c.field] = c.suggested;
    }
    setCorrections([]);
    onSubmit(toPayload(updated, variant));
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {showPrivacy && (
        <PrivacyModal onAccept={proceedAfterPrivacy} onCancel={() => setShowPrivacy(false)} />
      )}
      {corrections.length > 0 && (
        <CorrectionDialog
          corrections={corrections}
          onConfirm={applyCorrections}
          onCancel={() => { setCorrections([]); onSubmit(toPayload(form, variant)); }}
        />
      )}

      <div style={styles.card}>
        <h2 style={styles.heading}>
          {variant === "athletes"
            ? (isEditing ? t("form.titleEditAthlete") : t("form.titleNewAthlete"))
            : (isEditing ? t("form.titleEditStaff") : t("form.titleNewStaff"))}
        </h2>

        {formError && <div style={styles.formError}>{formError}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* Personal Details */}
          <Section label={t("form.sectionPersonal")}>
            <div style={row2}>
              <Field label={t("form.firstName")}>
                <input style={inp} value={form.first_name} onChange={set("first_name")} required placeholder={t("form.firstNamePlaceholder")} />
              </Field>
              <Field label={t("form.lastName")}>
                <input style={inp} value={form.last_name} onChange={set("last_name")} required placeholder={t("form.lastNamePlaceholder")} />
              </Field>
            </div>
            <div style={row2}>
              <Field label={t("form.dateOfBirth")}>
                <input style={inp} type="date" value={form.date_of_birth} onChange={handleDobChange} required />
              </Field>
              <Field label={t("form.sex")}>
                <select style={inp} value={form.sex} onChange={set("sex")}>
                  <option value="">—</option>
                  {SEX_OPTIONS.map(s => <option key={s} value={s}>{t(`form.sexOptions.${s}` as any)}</option>)}
                </select>
              </Field>
            </div>
            <div style={{ display: "flex", gap: "14px" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <Field label={t("form.birthPlace")}>
                  <LocationInput value={form.birth_place} onChange={v => setForm(f => ({ ...f, birth_place: v }))} placeholder={t("form.birthPlacePlaceholder")} />
                </Field>
              </div>
              <div style={{ width: "76px", flexShrink: 0 }}>
                <Field label={t("form.birthProvince")}>
                  <input style={inp} value={form.birth_province} onChange={set("birth_province")} maxLength={2} placeholder="RM" />
                </Field>
              </div>
            </div>
            <Field label={t("form.nationality")}>
              <input style={inp} value={form.nationality} onChange={set("nationality")} placeholder={t("form.nationalityPlaceholder")} />
            </Field>

          </Section>

          {/* Parents / Guardians — athletes only, when minor */}
          {variant === "athletes" && form.is_minor && (
            <Section label={t("form.sectionParents")}>
              <ParentsList
                parents={form.parents}
                onChange={parents => setForm(f => ({ ...f, parents }))}
                isMobile={isMobile}
              />
            </Section>
          )}

          {/* Contact */}
          <Section label={t("form.sectionContact")}>
            <Field label={t("form.phone")}>
              <input style={inp} type="tel" value={form.phone} onChange={set("phone")} placeholder={t("form.phonePlaceholder")} />
            </Field>
            <Field label={t("form.email")}>
              <input style={inp} type="email" value={form.email} onChange={set("email")} placeholder={t("form.emailPlaceholder")} />
            </Field>
          </Section>

          {/* Documents */}
          <Section label={t("form.sectionDocument")}>
            <Field label={t("form.fiscalCode")}>
              <input style={inp} value={form.fiscal_code} onChange={set("fiscal_code")} maxLength={16} placeholder={t("form.fiscalCodePlaceholder")} />
            </Field>
            <div style={row2}>
              <Field label={t("form.idCardNumber")}>
                <input style={inp} value={form.id_card_number} onChange={set("id_card_number")} placeholder={t("form.idCardNumberPlaceholder")} />
              </Field>
              <Field label={t("form.idCardExpiry")}>
                <input style={inp} type="date" value={form.id_card_expiry} onChange={set("id_card_expiry")} />
              </Field>
            </div>
          </Section>

          {/* Address */}
          <Section label={t("form.sectionAddress")}>
            <div style={secStyles.subLabel}>{t("form.addressResidence")}</div>
            <AddressFields value={form.address_residence} onChange={v => setForm(f => ({ ...f, address_residence: v }))} />
            <Field label={t("form.addressDomicileLabel")}>
              <select style={inp} value={form.domicile_same ? "same" : "different"}
                onChange={e => setForm(f => ({ ...f, domicile_same: e.target.value === "same" }))}>
                <option value="same">{t("form.domicileSame")}</option>
                <option value="different">{t("form.domicileDifferent")}</option>
              </select>
            </Field>
            {!form.domicile_same && (
              <AddressFields value={form.address_domicile} onChange={v => setForm(f => ({ ...f, address_domicile: v }))} />
            )}
          </Section>

          {/* Health */}
          <Section label={t("form.sectionHealth")}>
            <Field label={t("form.allergies")}>
              <textarea
                style={{ ...inp, minHeight: "80px", resize: "vertical", fontFamily: "inherit" }}
                value={form.allergies}
                onChange={set("allergies")}
                placeholder={t("form.allergiesPlaceholder")}
              />
            </Field>
            <Field label={t("form.lawArticle")}>
              <textarea
                style={{ ...inp, minHeight: "80px", resize: "vertical", fontFamily: "inherit" }}
                value={form.law_article}
                onChange={set("law_article")}
                placeholder={t("form.lawArticlePlaceholder")}
              />
            </Field>
          </Section>

          {/* Equipment */}
          <Section label={t("form.sectionEquipment")}>
            <Field label={t("form.kitSize")}>
              <select style={inp} value={form.kit_size} onChange={set("kit_size")}>
                <option value="">—</option>
                {KIT_SIZE_OPTIONS.map(s => <option key={s} value={s}>{t(`form.kitSizeOptions.${s}` as any)}</option>)}
              </select>
            </Field>

            {/* Jersey number — athletes only, always enabled */}
            {variant === "athletes" && (
              <Field label={t("form.jerseyNumber")}>
                <input
                  style={inp}
                  type="number" min={1} max={1000} value={form.jersey_number}
                  onChange={set("jersey_number")} placeholder={t("form.jerseyNumberPlaceholder")}
                />
              </Field>
            )}
          </Section>

          {/* Association */}
          <Section label={t("form.sectionAssociation")}>
            {/* Role selector — staff only */}
            {variant === "staff" && (
              <Field label={t("form.associationRole")}>
                <select style={inp} value={form.association_role} onChange={set("association_role")}>
                  <option value="">—</option>
                  {STAFF_ROLES_FORM.map(r => <option key={r} value={r}>{t(`form.associationRoles.${r}` as any)}</option>)}
                </select>
              </Field>
            )}

            {/* Medical certificate — always for athletes; only for coach in staff */}
            {(variant === "athletes" || isCoach) && (
              <Field label={t("form.medicalCertificateExpiry")}>
                <input style={inp} type="date" value={form.medical_certificate_expiry} onChange={set("medical_certificate_expiry")} />
              </Field>
            )}

            <div style={row2}>
              <Field label={t("form.isRegistered")}>
                <div style={{ paddingTop: "8px" }}>
                  <input type="checkbox" checked={form.is_registered}
                    onChange={e => setForm(f => ({ ...f, is_registered: e.target.checked }))}
                    style={{ width: "18px", height: "18px", cursor: "pointer" }} />
                </div>
              </Field>
              <Field label={t("form.fibsCardNumber")}>
                <input
                  style={{ ...inp, background: form.is_registered ? "#fff" : "#f5f5f5", cursor: form.is_registered ? "text" : "not-allowed", color: form.is_registered ? "#1a1a2e" : "#aaa" }}
                  value={form.fibs_card_number}
                  onChange={set("fibs_card_number")}
                  placeholder={t("form.fibsCardNumberPlaceholder")}
                  disabled={!form.is_registered}
                  title={!form.is_registered ? t("form.fibsCardNumberDisabledTitle") : undefined}
                />
              </Field>
            </div>
          </Section>

          <div style={styles.actions}>
            <button type="button" onClick={onCancel} style={styles.btnSecondary}>{t("form.cancel")}</button>
            <button type="submit" style={styles.btnPrimary} disabled={verifying}>
              {verifying
                ? t("form.verifySaving")
                : isEditing
                  ? t("form.save")
                  : variant === "athletes" ? t("form.addAthlete") : t("form.addStaff")}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// ── ParentsList ────────────────────────────────────────────────────────────

function ParentsList({ parents, onChange, isMobile }: {
  parents: ParentEntry[];
  onChange: (p: ParentEntry[]) => void;
  isMobile: boolean;
}) {
  const { t } = useTranslation();

  const add = () => { if (parents.length < 2) onChange([...parents, emptyParent()]); };
  const remove = (i: number) => onChange(parents.filter((_, idx) => idx !== i));
  const update = (i: number, field: keyof ParentEntry, value: string) =>
    onChange(parents.map((p, idx) => idx === i ? { ...p, [field]: value } : p));

  const row2: React.CSSProperties = isMobile
    ? { display: "flex", flexDirection: "column", gap: "10px" }
    : { display: "flex", gap: "12px" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {parents.map((p, i) => (
        <div key={i} style={parentStyles.card}>
          <div style={parentStyles.header}>
            <span style={parentStyles.title}>{t("form.parentHeader", { n: i + 1 })}</span>
            {parents.length > 1 && (
              <button type="button" onClick={() => remove(i)} style={parentStyles.removeBtn}>
                {t("form.removeParent")}
              </button>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={row2}>
              <Field label={t("form.parentFirstName")}>
                <input style={inp} value={p.first_name} onChange={e => update(i, "first_name", e.target.value)} required placeholder={t("form.parentFirstNamePlaceholder")} />
              </Field>
              <Field label={t("form.parentLastName")}>
                <input style={inp} value={p.last_name} onChange={e => update(i, "last_name", e.target.value)} required placeholder={t("form.parentLastNamePlaceholder")} />
              </Field>
            </div>
            <div style={row2}>
              <Field label={t("form.parentPhone")}>
                <input style={inp} type="tel" value={p.phone} onChange={e => update(i, "phone", e.target.value)} required placeholder={t("form.phonePlaceholder")} />
              </Field>
              <Field label={t("form.parentFiscalCode")}>
                <input style={inp} value={p.fiscal_code} onChange={e => update(i, "fiscal_code", e.target.value)} maxLength={16} required placeholder={t("form.parentFiscalCodePlaceholder")} />
              </Field>
            </div>
            <Field label={t("form.parentRelationship")}>
              <select style={{ ...inp, maxWidth: isMobile ? "100%" : "200px" }}
                value={p.relationship_type} onChange={e => update(i, "relationship_type", e.target.value)} required>
                <option value="">—</option>
                {PARENT_TYPES.map(type => (
                  <option key={type} value={type}>{t(`form.parentTypes.${type}` as any)}</option>
                ))}
              </select>
            </Field>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        disabled={parents.length >= 2}
        style={{ ...parentStyles.addBtn, opacity: parents.length >= 2 ? 0.4 : 1 }}
      >
        {t("form.addParent")}
      </button>
    </div>
  );
}

// ── PrivacyModal ───────────────────────────────────────────────────────────

function PrivacyModal({ onAccept, onCancel }: { onAccept: () => void; onCancel: () => void }) {
  const { t } = useTranslation();
  const [req1, setReq1] = useState(false);
  const [req2, setReq2] = useState(false);
  const [opt1, setOpt1] = useState(false);
  const [opt2, setOpt2] = useState(false);
  const canProceed = req1 && req2;

  return (
    <div style={dlgStyles.overlay}>
      <div style={{ ...dlgStyles.box, maxWidth: "560px", maxHeight: "85vh", overflowY: "auto" }}>
        <h3 style={dlgStyles.title}>{t("form.privacyTitle")}</h3>
        <div style={privStyles.body}>
          {t("form.privacyBody").split("\n\n").map((para, i) => (
            <p key={i} style={{ marginBottom: "12px", lineHeight: "1.6" }}>{para}</p>
          ))}
        </div>
        <div style={privStyles.checkboxes}>
          {[
            { label: t("form.privacyRequired1"), checked: req1, set: setReq1, required: true },
            { label: t("form.privacyRequired2"), checked: req2, set: setReq2, required: true },
            { label: t("form.privacyOptional1"), checked: opt1, set: setOpt1, required: false },
            { label: t("form.privacyOptional2"), checked: opt2, set: setOpt2, required: false },
          ].map((item, i) => (
            <label key={i} style={privStyles.checkRow}>
              <input type="checkbox" checked={item.checked}
                onChange={e => item.set(e.target.checked)}
                style={{ width: "16px", height: "16px", flexShrink: 0, cursor: "pointer" }} />
              <span style={{ fontSize: "13px", lineHeight: "1.4" }}>
                {item.required && <strong style={{ color: "#e63946" }}>* </strong>}
                {item.label}
              </span>
            </label>
          ))}
        </div>
        <p style={{ fontSize: "11px", color: "#aaa", marginTop: "8px" }}>* required</p>
        <div style={dlgStyles.actions}>
          <button onClick={onCancel} style={dlgStyles.btnSecondary}>{t("form.privacyCancel")}</button>
          <button onClick={onAccept} disabled={!canProceed}
            style={{ ...dlgStyles.btnPrimary, opacity: canProceed ? 1 : 0.4, cursor: canProceed ? "pointer" : "not-allowed" }}>
            {t("form.privacyConfirm")}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── AddressFields ──────────────────────────────────────────────────────────

function AddressFields({ value, onChange }: {
  value: AddressParts; onChange: (v: AddressParts) => void;
}) {
  const { t } = useTranslation();
  const set = (k: keyof AddressParts) =>
    (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [k]: e.target.value });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <Field label={t("form.addressStreet")}>
        <input style={inp} value={value.street} onChange={set("street")} placeholder={t("form.addressStreetPlaceholder")} />
      </Field>
      <div style={{ display: "flex", gap: "10px" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Field label={t("form.addressCity")}>
            <input style={inp} value={value.city} onChange={set("city")} placeholder={t("form.addressCityPlaceholder")} />
          </Field>
        </div>
        <div style={{ width: "60px", flexShrink: 0 }}>
          <Field label={t("form.addressProvince")}>
            <input style={inp} value={value.province} onChange={set("province")} maxLength={2} placeholder="MI" />
          </Field>
        </div>
        <div style={{ width: "84px", flexShrink: 0 }}>
          <Field label={t("form.addressCap")}>
            <input style={inp} value={value.cap} onChange={set("cap")} maxLength={5} placeholder={t("form.addressCapPlaceholder")} />
          </Field>
        </div>
      </div>
    </div>
  );
}

// ── CorrectionDialog ───────────────────────────────────────────────────────

function CorrectionDialog({ corrections, onConfirm, onCancel }: {
  corrections: AddressCorrection[];
  onConfirm: (accepted: Set<"address_residence" | "address_domicile">) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [accepted, setAccepted] = useState<Set<"address_residence" | "address_domicile">>(
    new Set(corrections.map(c => c.field))
  );
  const toggle = (field: "address_residence" | "address_domicile") =>
    setAccepted(prev => { const next = new Set(prev); next.has(field) ? next.delete(field) : next.add(field); return next; });

  return (
    <div style={dlgStyles.overlay}>
      <div style={dlgStyles.box}>
        <h3 style={dlgStyles.title}>{t("form.verifyTitle")}</h3>
        <p style={{ fontSize: "13px", color: "#666", marginBottom: "18px" }}>{t("form.verifyIntro")}</p>
        {corrections.map(c => (
          <div key={c.field} style={{ marginBottom: "20px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" }}>{c.fieldLabel}</div>
            <div style={{ display: "flex", gap: "12px" }}>
              {[{ label: t("form.verifyOriginal"), parts: c.original, active: !accepted.has(c.field) },
                { label: t("form.verifySuggested"), parts: c.suggested, active: accepted.has(c.field) }].map(col => (
                <div key={col.label} style={{ flex: 1 }}>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "#999", marginBottom: "6px" }}>{col.label}</div>
                  <div style={{ padding: "10px 12px", borderRadius: "6px", border: `2px solid ${col.active ? "#1a1a2e" : "#eee"}`, fontSize: "13px", lineHeight: "1.6", background: "#fafafa" }}>
                    <div>{col.parts.street}</div>
                    <div>{col.parts.city}{col.parts.province ? ` (${col.parts.province})` : ""}
                      {col.parts.cap ? <strong style={{ color: col.active ? "#e63946" : "#999" }}> {col.parts.cap}</strong> : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "10px", display: "flex", justifyContent: "center" }}>
              <button type="button" onClick={() => toggle(c.field)} style={{ ...dlgStyles.toggleBtn, background: accepted.has(c.field) ? "#1a1a2e" : "#fff", color: accepted.has(c.field) ? "#fff" : "#333" }}>
                {accepted.has(c.field) ? t("form.verifySuggested") + " ✓" : t("form.verifyOriginal") + " ✓"}
              </button>
            </div>
          </div>
        ))}
        <div style={dlgStyles.actions}>
          <button type="button" onClick={onCancel} style={dlgStyles.btnSecondary}>{t("form.verifyKeep")}</button>
          <button type="button" onClick={() => onConfirm(accepted)} style={dlgStyles.btnPrimary}>{t("form.verifyAccept")}</button>
        </div>
      </div>
    </div>
  );
}

// ── LocationInput ──────────────────────────────────────────────────────────

interface NominatimResult {
  display_name: string;
  address: { city?: string; town?: string; village?: string; municipality?: string; county?: string; };
}

function LocationInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string; }) {
  const [items, setItems] = useState<{ label: string; value: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = async (q: string) => {
    setLoading(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=6&addressdetails=1&accept-language=it`;
      const data: NominatimResult[] = await (await fetch(url)).json();
      const results = data.map(d => {
        const a = d.address;
        const city = a.city || a.town || a.village || a.municipality || a.county || q;
        return { label: d.display_name, value: city };
      });
      setItems(results); setOpen(results.length > 0);
    } catch { setItems([]); setOpen(false); } finally { setLoading(false); }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value; onChange(q);
    if (timer.current) clearTimeout(timer.current);
    if (q.length < 3) { setItems([]); setOpen(false); return; }
    timer.current = setTimeout(() => search(q), 400);
  };

  return (
    <div style={{ position: "relative", flex: 1 }}>
      <div style={{ position: "relative" }}>
        <input style={inp} value={value} onChange={handleChange} onBlur={() => setTimeout(() => setOpen(false), 150)} placeholder={placeholder} autoComplete="off" />
        {loading && <span style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", fontSize: "14px", color: "#aaa" }}>⟳</span>}
      </div>
      {open && (
        <ul style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: "#fff", border: "1.5px solid #ddd", borderRadius: "6px", boxShadow: "0 4px 16px rgba(0,0,0,0.10)", zIndex: 100, margin: 0, padding: "4px 0", listStyle: "none", maxHeight: "220px", overflowY: "auto" }}>
          {items.map((item, i) => (
            <li key={i} onMouseDown={() => { onChange(item.value); setOpen(false); }} style={{ padding: "8px 12px", cursor: "pointer", display: "flex", flexDirection: "column", gap: "2px" }}>
              <span style={{ fontSize: "13px", color: "#1a1a2e", fontWeight: 500 }}>{item.value}</span>
              <span style={{ fontSize: "11px", color: "#999", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={secStyles.wrap}>
      <div style={secStyles.label}>{label}</div>
      <div style={secStyles.body}>{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "5px", flex: 1 }}>
      <span style={{ fontSize: "13px", fontWeight: 500, color: "#555" }}>{label}</span>
      {children}
    </label>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────

const inp: React.CSSProperties = {
  padding: "9px 12px", border: "1.5px solid #ddd", borderRadius: "6px",
  fontSize: "14px", outline: "none", width: "100%", boxSizing: "border-box",
};

const secStyles: Record<string, React.CSSProperties> = {
  wrap: { display: "flex", flexDirection: "column", gap: "12px" },
  label: { fontSize: "11px", fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "0.8px", borderBottom: "1px solid #f0f0f0", paddingBottom: "6px", marginBottom: "2px" },
  subLabel: { fontSize: "12px", fontWeight: 600, color: "#666" },
  body: { display: "flex", flexDirection: "column", gap: "12px" },
};

const parentStyles: Record<string, React.CSSProperties> = {
  card: { border: "1.5px solid #e8ecf4", borderRadius: "8px", padding: "16px", background: "#fafbff" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  title: { fontSize: "12px", fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "0.6px" },
  removeBtn: { background: "none", border: "1px solid #f5b8bc", color: "#e63946", padding: "3px 10px", borderRadius: "5px", fontSize: "12px", cursor: "pointer" },
  addBtn: { background: "#f0f4ff", color: "#1a1a2e", border: "1.5px dashed #c8d4f0", padding: "10px 16px", borderRadius: "6px", fontSize: "13px", fontWeight: 600, cursor: "pointer", textAlign: "center" as const },
};

const privStyles: Record<string, React.CSSProperties> = {
  body: { fontSize: "13px", color: "#555", maxHeight: "200px", overflowY: "auto", background: "#fafafa", borderRadius: "6px", padding: "14px 16px", marginBottom: "18px", lineHeight: "1.6" },
  checkboxes: { display: "flex", flexDirection: "column", gap: "12px", marginBottom: "8px" },
  checkRow: { display: "flex", gap: "10px", alignItems: "flex-start", cursor: "pointer" },
};

const dlgStyles: Record<string, React.CSSProperties> = {
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 500 },
  box: { background: "#fff", borderRadius: "12px", padding: "28px 32px", width: "min(540px, 90vw)", boxShadow: "0 8px 32px rgba(0,0,0,0.18)" },
  title: { fontSize: "17px", fontWeight: 700, color: "#1a1a2e", marginBottom: "16px" },
  actions: { display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "20px", borderTop: "1px solid #f0f0f0", paddingTop: "16px" },
  btnPrimary: { background: "#1a1a2e", color: "#fff", border: "none", padding: "9px 22px", borderRadius: "6px", fontSize: "14px", fontWeight: 600, cursor: "pointer" },
  btnSecondary: { background: "#fff", color: "#444", border: "1.5px solid #ddd", padding: "9px 22px", borderRadius: "6px", fontSize: "14px", fontWeight: 600, cursor: "pointer" },
  toggleBtn: { border: "1.5px solid #1a1a2e", borderRadius: "6px", padding: "5px 18px", fontSize: "12px", fontWeight: 600, cursor: "pointer" },
};

const styles: Record<string, React.CSSProperties> = {
  card: { background: "#fff", borderRadius: "10px", padding: "32px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)", maxWidth: "640px", margin: "0 auto" },
  heading: { fontSize: "20px", fontWeight: 600, marginBottom: "28px", color: "#1a1a2e" },
  form: { display: "flex", flexDirection: "column", gap: "24px" },
  formError: { background: "#fff0f0", border: "1px solid #f5b8bc", color: "#c0392b", padding: "10px 14px", borderRadius: "6px", fontSize: "13px", marginBottom: "8px" },
  actions: { display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "8px" },
  btnPrimary: { background: "#1a1a2e", color: "#fff", border: "none", padding: "10px 28px", borderRadius: "6px", fontSize: "14px", fontWeight: 600, cursor: "pointer" },
  btnSecondary: { background: "#fff", color: "#444", border: "1.5px solid #ddd", padding: "10px 28px", borderRadius: "6px", fontSize: "14px", fontWeight: 600, cursor: "pointer" },
};
