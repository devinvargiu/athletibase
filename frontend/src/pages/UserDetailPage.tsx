import { useTranslation } from "react-i18next";
import Card from "@mui/material/Card";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/EditOutlined";
import SwitchAccountRoundedIcon from "@mui/icons-material/SwitchAccountRounded";
import { UserOut } from "../api";
import AuditSection from "../components/AuditSection";

interface Props {
  user: UserOut;
  onBack: () => void;
  onEdit: (u: UserOut) => void;
  onImpersonate?: () => void;
  canImpersonate?: boolean;
}

function formatDateTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale === "it" ? "it-IT" : "en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function emailInitials(email: string): string {
  const local = email.split("@")[0];
  return local.slice(0, 2).toUpperCase();
}

export default function UserDetailPage({ user, onBack, onEdit, onImpersonate, canImpersonate }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.slice(0, 2) ?? "en";

  return (
    <Box sx={{ maxWidth: 520, mx: "auto" }}>
      <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 2 }}>
        {t("userDetail.back")}
      </Button>

      <Card sx={{ textAlign: "center", borderRadius: "24px", overflow: "hidden", border: "1px solid rgba(0,0,0,0.06)" }}>
        <Box sx={{ pt: 4 }}>
          <Avatar
            sx={{
              width: 88,
              height: 88,
              mx: "auto",
              fontSize: 28,
              fontWeight: 800,
              bgcolor: user.role.is_system ? "primary.main" : "secondary.main",
              color: "#ffffff",
              boxShadow: "0 6px 16px rgba(0,0,0,0.12)",
            }}
          >
            {emailInitials(user.email)}
          </Avatar>
        </Box>
        <Typography variant="h6" fontWeight={700} sx={{ mt: 2.5, mb: 1, px: 3, wordBreak: "break-all" }}>
          {user.email}
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Chip
            label={user.role.name}
            color={user.role.is_system ? "default" : "primary"}
            sx={{ fontWeight: 700 }}
          />
        </Box>

        <Divider sx={{ mx: 4 }} />

        <Stack direction="row" justifyContent="center" spacing={4} flexWrap="wrap" sx={{ py: 3, px: 4 }}>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.6 }}>
              {t("userDetail.status")}
            </Typography>
            <Typography fontWeight={700} sx={{ color: user.is_active ? "success.main" : "error.main", mt: 0.5 }}>
              {user.is_active ? t("userDetail.active") : t("userDetail.inactive")}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.6 }}>
              {t("userDetail.createdAt")}
            </Typography>
            <Typography fontWeight={600} sx={{ mt: 0.5 }}>{formatDateTime(user.created_at, locale)}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.6 }}>
              {t("userDetail.userId")}
            </Typography>
            <Typography fontWeight={700} color="primary.main" fontFamily="monospace" sx={{ mt: 0.5 }}>
              #{String(user.id).padStart(4, "0")}
            </Typography>
          </Box>
        </Stack>

        <AuditSection createdAt={user.created_at} createdBy={user.created_by} updatedAt={user.updated_at} updatedBy={user.updated_by} />

        <Box sx={{ borderTop: "1px solid", borderColor: "divider", p: 2.5, display: "flex", justifyContent: "center", gap: 2 }}>
          {canImpersonate && onImpersonate && (
            <Button
              variant="outlined"
              color="warning"
              startIcon={<SwitchAccountRoundedIcon />}
              onClick={onImpersonate}
              sx={{ borderRadius: "12px", fontWeight: 700 }}
            >
              Impersona Utente
            </Button>
          )}
          <Button variant="contained" startIcon={<EditIcon />} onClick={() => onEdit(user)} sx={{ borderRadius: "12px" }}>
            {t("userDetail.editButton")}
          </Button>
        </Box>
      </Card>
    </Box>
  );
}
