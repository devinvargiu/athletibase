import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { CHANGELOG, ChangelogSection } from "../changelog";

const SECTION_COLORS: Record<ChangelogSection, string> = {
  Added:      "#27ae60",
  Changed:    "#2980b9",
  Deprecated: "#e67e22",
  Removed:    "#e63946",
  Fixed:      "#8e44ad",
  Security:   "#c0392b",
};

interface Props {
  onClose: () => void;
}

export default function ChangelogModal({ onClose }: Props) {
  const { t } = useTranslation();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>{t("changelog.title")}</h2>
            <p style={styles.subtitle}>{t("changelog.subtitle")}</p>
          </div>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        <div style={styles.body}>
          {CHANGELOG.map((entry) => (
            <div key={entry.version} style={styles.entry}>
              <div style={styles.entryHeader}>
                <span style={styles.version}>[{entry.version}]</span>
                <span style={styles.date}>{entry.date}</span>
              </div>
              {entry.sections.map((sec) => (
                <div key={sec.type} style={styles.section}>
                  <span style={{ ...styles.sectionBadge, background: SECTION_COLORS[sec.type] }}>
                    {t(`changelog.sections.${sec.type}` as any, { defaultValue: sec.type })}
                  </span>
                  <ul style={styles.list}>
                    {sec.items.map((item, i) => (
                      <li key={i} style={styles.listItem}>— {item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.55)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 1000,
  },
  modal: {
    background: "#fff", borderRadius: "12px",
    width: "480px", maxWidth: "90vw", maxHeight: "80vh",
    display: "flex", flexDirection: "column",
    boxShadow: "0 8px 40px rgba(0,0,0,0.25)",
    overflow: "hidden",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
    padding: "24px 24px 16px",
    borderBottom: "1px solid #f0f0f0",
  },
  title: { fontSize: "18px", fontWeight: 700, color: "#1a1a2e", margin: 0 },
  subtitle: { fontSize: "12px", color: "#aaa", marginTop: "4px" },
  closeBtn: {
    background: "none", border: "none", fontSize: "16px",
    cursor: "pointer", color: "#aaa", padding: "2px 6px",
    lineHeight: 1, flexShrink: 0,
  },
  body: { overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: "24px" },
  entry: { display: "flex", flexDirection: "column", gap: "12px" },
  entryHeader: {
    display: "flex", alignItems: "baseline", gap: "12px",
    paddingBottom: "8px", borderBottom: "1px solid #f5f5f5",
  },
  version: { fontSize: "16px", fontWeight: 700, color: "#1a1a2e", fontFamily: "monospace" },
  date: { fontSize: "13px", color: "#aaa" },
  section: { display: "flex", flexDirection: "column", gap: "6px" },
  sectionBadge: {
    color: "#fff", padding: "2px 8px", borderRadius: "4px",
    fontSize: "11px", fontWeight: 700, alignSelf: "flex-start",
    textTransform: "uppercase", letterSpacing: "0.5px",
  },
  list: { listStyle: "none", padding: 0, margin: 0 },
  listItem: { fontSize: "14px", color: "#444", padding: "2px 0", paddingLeft: "4px" },
};
