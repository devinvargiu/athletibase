import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import LinearProgress from "@mui/material/LinearProgress";
import DirectionsRunIcon from "@mui/icons-material/DirectionsRunRounded";
import BadgeIcon from "@mui/icons-material/BadgeRounded";
import GroupsIcon from "@mui/icons-material/GroupsRounded";
import PersonAddIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafetyRounded";
import ArrowForwardIcon from "@mui/icons-material/ArrowForwardRounded";
import BoltIcon from "@mui/icons-material/BoltRounded";
import StorageIcon from "@mui/icons-material/StorageRounded";
import FilterListRoundedIcon from "@mui/icons-material/FilterListRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchSummaryRequest } from "../store/slices/dashboardSlice";
import { useAuth, hasPermission } from "../contexts/AuthContext";
import { useBranding } from "../contexts/BrandingContext";
import PageHeader from "../components/ui/PageHeader";
import KpiCard from "../components/ui/KpiCard";

interface Counter {
  key: string;
  label: string;
  value: number;
  color: string;
  bgColor: string;
  tooltip: string;
}

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { branding } = useBranding();
  const dispatch = useAppDispatch();
  const { summary, loading } = useAppSelector((s) => s.dashboard);

  useEffect(() => {
    dispatch(fetchSummaryRequest());
  }, [dispatch]);

  const currentYear = new Date().getFullYear();
  const locale = i18n.language === "it" ? "it-IT" : "en-US";

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(val);

  const medicalCounters: Counter[] = [
    {
      key: "expired",
      label: t("dashboard.medicalExpired"),
      value: summary?.medical_expired ?? 0,
      color: "#d90429",
      bgColor: "#ffe4e6",
      tooltip: "Vedi atleti con certificato scaduto",
    },
    {
      key: "expiringSoon",
      label: t("dashboard.medicalExpiringSoon"),
      value: summary?.medical_expiring_soon ?? 0,
      color: "#d97706",
      bgColor: "#fef3c7",
      tooltip: "Vedi atleti con certificato in scadenza nei prossimi 30 giorni",
    },
    {
      key: "valid",
      label: t("dashboard.medicalValid"),
      value: summary?.medical_valid ?? 0,
      color: "#00875a",
      bgColor: "#e3fcef",
      tooltip: "Vedi atleti con certificato medico valido",
    },
    {
      key: "notSet",
      label: t("dashboard.medicalNotSet"),
      value: summary?.medical_not_set ?? 0,
      color: "#535965",
      bgColor: "#f3f4f8",
      tooltip: "Vedi atleti senza data certificato impostata",
    },
  ];

  const totalAthletes = summary?.total_athletes ?? 0;
  const validAthletes = summary?.medical_valid ?? 0;
  const complianceRate =
    summary?.compliance_rate !== undefined
      ? summary.compliance_rate
      : totalAthletes > 0
      ? Math.round((validAthletes / totalAthletes) * 100)
      : 100;

  const yearTotal = summary?.payments_current_year_total ?? 0;
  const yearCount = summary?.payments_current_year_count ?? 0;
  const monthTotal = summary?.payments_current_month_total ?? 0;

  return (
    <>
      <PageHeader
        title={t("dashboard.title")}
        subtitle={`${branding.club_name} — ${t("dashboard.subtitle")}`}
        actions={
          hasPermission(user, "members", "create") ? (
            <Button
              variant="contained"
              color="primary"
              startIcon={<PersonAddIcon />}
              onClick={() => navigate("/members/new?back=athletes&role=athlete")}
              size="medium"
              sx={{ borderRadius: "12px", fontWeight: 700 }}
            >
              {t("members.newAthlete")}
            </Button>
          ) : undefined
        }
      />

      {/* Primary KPI Row - 4 Clickable M3 Bento Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            icon={<DirectionsRunIcon />}
            label={t("nav.athletes")}
            value={loading ? "…" : totalAthletes}
            subLabel="Clicca per visualizzare l'elenco atleti"
            color={branding.club_primary_color || "#d90429"}
            onClick={() => navigate("/athletes")}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            icon={<BadgeIcon />}
            label={t("nav.staff")}
            value={loading ? "…" : summary?.total_staff ?? 0}
            subLabel="Clicca per visualizzare lo staff tecnico"
            color="#2b2d42"
            onClick={() => navigate("/staff")}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            icon={<GroupsIcon />}
            label={t("nav.groups")}
            value={loading ? "…" : summary?.total_groups ?? 0}
            subLabel="Clicca per gestire categorie e squadre"
            color="#0284c7"
            onClick={() => navigate("/groups")}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            icon={<PaymentsRoundedIcon />}
            label={`Incassi Quote ${currentYear}`}
            value={loading ? "…" : formatCurrency(yearTotal)}
            subLabel={
              loading
                ? "Calcolo incassi in corso..."
                : `${yearCount} versamenti (Mese: ${formatCurrency(monthTotal)})`
            }
            color="#059669"
            onClick={() => navigate("/athletes")}
          />
        </Grid>
      </Grid>

      {/* Secondary Bento Grid */}
      <Grid container spacing={3}>
        {/* Medical Status Card */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ height: "100%", borderRadius: "24px", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 2px 14px rgba(0,0,0,0.02)" }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      borderRadius: "14px",
                      bgcolor: "primaryContainer",
                      color: "primary.main",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <HealthAndSafetyIcon sx={{ fontSize: 26 }} />
                  </Box>
                  <Box>
                    <Typography
                      variant="h2"
                      sx={{
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: "1.25rem",
                        fontWeight: 700,
                      }}
                    >
                      {t("dashboard.medicalStatusTitle")}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {loading
                        ? "Caricamento statistiche..."
                        : `${validAthletes} su ${totalAthletes} atleti in regola con certificato medico`}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ textAlign: "right" }}>
                  <Typography
                    variant="h3"
                    sx={{
                      fontFamily: "'Outfit', sans-serif",
                      color: complianceRate >= 80 ? "success.main" : complianceRate >= 50 ? "warning.main" : "error.main",
                      fontWeight: 800,
                    }}
                  >
                    {loading ? "…" : `${complianceRate}%`}
                  </Typography>
                  <Typography variant="caption" color="text.disabled" sx={{ display: "block", fontSize: "0.7rem", fontWeight: 600 }}>
                    Idoneità Medica
                  </Typography>
                </Box>
              </Box>

              {/* Visual Health Bar */}
              <Box sx={{ mb: 3 }}>
                <LinearProgress
                  variant="determinate"
                  value={loading ? 0 : Math.min(100, Math.max(0, complianceRate))}
                  sx={{
                    height: 10,
                    borderRadius: 5,
                    bgcolor: "surfaceContainerLow",
                    "& .MuiLinearProgress-bar": {
                      borderRadius: 5,
                      bgcolor: complianceRate >= 80 ? "success.main" : complianceRate >= 50 ? "warning.main" : "error.main",
                    },
                  }}
                />
              </Box>

              <Grid container spacing={2}>
                {medicalCounters.map((c) => (
                  <Grid item xs={6} sm={3} key={c.key}>
                    <Tooltip title={c.tooltip} arrow placement="top">
                      <Box
                        onClick={() => navigate(`/athletes?medical=${c.key}`)}
                        sx={{
                          textAlign: "center",
                          py: 2.5,
                          px: 1.5,
                          borderRadius: "18px",
                          bgcolor: c.bgColor,
                          border: `1px solid ${c.color}30`,
                          cursor: "pointer",
                          transition: "all 0.2s cubic-bezier(0.2, 0, 0, 1)",
                          "&:hover": {
                            transform: "translateY(-3px)",
                            boxShadow: `0 8px 20px -4px ${c.color}35`,
                            borderColor: c.color,
                          },
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5 }}>
                          <Typography
                            variant="h3"
                            sx={{
                              fontFamily: "'Outfit', sans-serif",
                              fontWeight: 800,
                              color: c.color,
                              fontSize: "1.6rem",
                            }}
                          >
                            {loading ? "…" : c.value}
                          </Typography>
                          <FilterListRoundedIcon sx={{ fontSize: 16, color: c.color, opacity: 0.7 }} />
                        </Box>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            color: c.color,
                            fontSize: "0.75rem",
                            display: "block",
                            mt: 0.5,
                          }}
                        >
                          {c.label}
                        </Typography>
                      </Box>
                    </Tooltip>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions Card */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: "100%", borderRadius: "24px", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 2px 14px rgba(0,0,0,0.02)" }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: "14px",
                    bgcolor: "secondaryContainer",
                    color: "secondary.main",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <BoltIcon sx={{ fontSize: 26 }} />
                </Box>
                <Box>
                  <Typography
                    variant="h2"
                    sx={{
                      fontFamily: "'Outfit', sans-serif",
                      fontSize: "1.25rem",
                      fontWeight: 700,
                    }}
                  >
                    {t("dashboard.quickActionsTitle")}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t("dashboard.quickActionsSubtitle")}
                  </Typography>
                </Box>
              </Box>

              <Stack spacing={1.5}>
                {hasPermission(user, "members", "read") && (
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => navigate("/athletes")}
                    endIcon={<ArrowForwardIcon fontSize="small" />}
                    sx={{
                      justifyContent: "space-between",
                      py: 1.25,
                      px: 2,
                      borderRadius: "14px",
                      textTransform: "none",
                      fontWeight: 600,
                      color: "text.primary",
                      borderColor: "divider",
                      "&:hover": {
                        borderColor: "primary.main",
                        bgcolor: "primaryContainer",
                      },
                    }}
                  >
                    {t("dashboard.viewAllAthletes")}
                  </Button>
                )}

                {hasPermission(user, "members", "create") && (
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => navigate("/members/new?back=athletes&role=athlete")}
                    endIcon={<PersonAddIcon fontSize="small" />}
                    sx={{
                      justifyContent: "space-between",
                      py: 1.25,
                      px: 2,
                      borderRadius: "14px",
                      textTransform: "none",
                      fontWeight: 600,
                      color: "text.primary",
                      borderColor: "divider",
                      "&:hover": {
                        borderColor: "primary.main",
                        bgcolor: "primaryContainer",
                      },
                    }}
                  >
                    {t("members.newAthlete")}
                  </Button>
                )}

                {hasPermission(user, "members", "read") && (
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => navigate("/groups")}
                    endIcon={<GroupsIcon fontSize="small" />}
                    sx={{
                      justifyContent: "space-between",
                      py: 1.25,
                      px: 2,
                      borderRadius: "14px",
                      textTransform: "none",
                      fontWeight: 600,
                      color: "text.primary",
                      borderColor: "divider",
                      "&:hover": {
                        borderColor: "primary.main",
                        bgcolor: "primaryContainer",
                      },
                    }}
                  >
                    {t("nav.groups")}
                  </Button>
                )}

                {user?.role === "superadmin" && (
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => navigate("/backups")}
                    endIcon={<StorageIcon fontSize="small" />}
                    sx={{
                      justifyContent: "space-between",
                      py: 1.25,
                      px: 2,
                      borderRadius: "14px",
                      textTransform: "none",
                      fontWeight: 600,
                      color: "text.primary",
                      borderColor: "divider",
                      "&:hover": {
                        borderColor: "primary.main",
                        bgcolor: "primaryContainer",
                      },
                    }}
                  >
                    {t("nav.backups")}
                  </Button>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
