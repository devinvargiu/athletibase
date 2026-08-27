import Chip from "@mui/material/Chip";
import Box from "@mui/material/Box";
import { useTranslation } from "react-i18next";
import { useDateFormat } from "../../hooks/useDateFormat";

export type FeeStatus = "expired" | "expiringSoon" | "valid" | "notSet";

export function getFeeStatus(expiry: string | null): FeeStatus {
  if (!expiry) return "notSet";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiry);
  const diffDays = Math.ceil((exp.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return "expired";
  if (diffDays <= 30) return "expiringSoon";
  return "valid";
}

const STYLES: Record<FeeStatus, { bg: string; color: string; dot: string }> = {
  expired: { bg: "#ffe4e6", color: "#9f1239", dot: "#d90429" },
  expiringSoon: { bg: "#fef3c7", color: "#92400e", dot: "#d97706" },
  valid: { bg: "#e3fcef", color: "#005238", dot: "#00875a" },
  notSet: { bg: "#f3f4f8", color: "#535965", dot: "#9aa0a6" },
};

interface Props {
  expiry: string | null;
  size?: "small" | "medium";
}

export default function StatusChip({ expiry, size = "small" }: Props) {
  const { t } = useTranslation();
  const { formatDate } = useDateFormat();
  const status = getFeeStatus(expiry);
  const label = status === "notSet" ? t("table.feeStatus.notSet") : formatDate(expiry);
  const style = STYLES[status];

  return (
    <Chip
      size={size}
      icon={
        <Box
          sx={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            bgcolor: style.dot,
            ml: "6px !important",
          }}
        />
      }
      label={label}
      sx={{
        bgcolor: style.bg,
        color: style.color,
        fontWeight: 600,
        fontSize: "0.75rem",
        border: `1px solid ${style.dot}20`,
        borderRadius: "9999px",
        "& .MuiChip-icon": {
          mr: "-2px",
        },
      }}
    />
  );
}

