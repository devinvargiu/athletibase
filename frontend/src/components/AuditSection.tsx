import { useTranslation } from "react-i18next";

interface Props {
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

function fmt(iso: string, locale: string): string {
  return new Date(iso).toLocaleString(locale === "it" ? "it-IT" : "en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function AuditSection({ createdAt, createdBy, updatedAt, updatedBy }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.slice(0, 2) ?? "en";

  return (
    <div style={styles.wrap}>
      <p style={styles.title}>{t("audit.title")}</p>
      <div style={styles.row}>
        <span style={styles.label}>{t("audit.createdAt")}</span>
        <span style={styles.value}>{fmt(createdAt, locale)}</span>
        <span style={styles.by}>{t("audit.by")} <strong>{createdBy}</strong></span>
      </div>
      {updatedAt && updatedBy && (
        <div style={styles.row}>
          <span style={styles.label}>{t("audit.updatedAt")}</span>
          <span style={styles.value}>{fmt(updatedAt, locale)}</span>
          <span style={styles.by}>{t("audit.by")} <strong>{updatedBy}</strong></span>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: {
    margin: "0 32px",
    padding: "16px 0",
    borderTop: "1px solid #f0f0f0",
    textAlign: "left",
  },
  title: {
    fontSize: "10px",
    fontWeight: 700,
    color: "#bbb",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    marginBottom: "10px",
  },
  row: {
    display: "flex",
    alignItems: "baseline",
    gap: "6px",
    fontSize: "12px",
    color: "#888",
    marginBottom: "5px",
    flexWrap: "wrap",
  },
  label: { color: "#aaa", minWidth: "60px" },
  value: { color: "#555" },
  by: { color: "#888" },
};
