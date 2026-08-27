import { useEffect, useMemo, useState } from "react";
import { Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ClearRoundedIcon from "@mui/icons-material/ClearRounded";
import FilterAltOffRoundedIcon from "@mui/icons-material/FilterAltOffRounded";
import GroupOffRoundedIcon from "@mui/icons-material/GroupRemoveRounded";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchMembersRequest, deleteMemberRequest } from "../store/slices/membersSlice";
import { useAuth, hasPermission } from "../contexts/AuthContext";
import { STAFF_ROLES } from "../utils/memberRoles";
import { getFeeStatus } from "../components/ui/StatusChip";
import MembersTable from "../components/MembersTable";
import PageHeader from "../components/ui/PageHeader";
import EmptyState from "../components/ui/EmptyState";
import LoadingBox from "../components/ui/LoadingBox";

interface Props {
  variant: "athletes" | "staff";
}

const normalizeMedicalParam = (val?: string | null): string => {
  if (!val) return "all";
  if (val === "expiring_soon") return "expiringSoon";
  if (val === "not_set") return "notSet";
  return val;
};

export default function MembersListPage({ variant }: Props) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { items, loading, error } = useAppSelector((s) => s.members);

  // Filters state
  const [searchQuery, setSearchQuery] = useState<string>(() => searchParams.get("q") || "");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [medicalFilter, setMedicalFilter] = useState<string>(() => normalizeMedicalParam(searchParams.get("medical")));
  const [ageGroupFilter, setAgeGroupFilter] = useState<string>("all"); // all, minor, adult
  const [regFilter, setRegFilter] = useState<string>("all"); // all, registered, unregistered

  // Sync URL param if changes from navigation
  useEffect(() => {
    const urlMed = normalizeMedicalParam(searchParams.get("medical"));
    if (urlMed !== medicalFilter) {
      setMedicalFilter(urlMed);
    }
    const urlQ = searchParams.get("q") || "";
    if (urlQ !== searchQuery) {
      setSearchQuery(urlQ);
    }
  }, [searchParams]);

  useEffect(() => {
    dispatch(fetchMembersRequest());
  }, [dispatch]);

  const byVariant = useMemo(() => {
    return variant === "athletes"
      ? items.filter((m) => !m.association_role || m.association_role === "athlete")
      : items.filter((m) => !!m.association_role && STAFF_ROLES.has(m.association_role));
  }, [items, variant]);

  const roleOptions = useMemo(
    () => Array.from(new Set(byVariant.map((m) => m.association_role).filter((r): r is string => !!r))),
    [byVariant]
  );

  // Advanced Filtering
  const filtered = useMemo(() => {
    return byVariant.filter((m) => {
      // 1. Text Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const fullName = `${m.first_name || ""} ${m.last_name || ""}`.toLowerCase();
        const fiscal = (m.fiscal_code || "").toLowerCase();
        const phone = (m.phone || "").toLowerCase();
        const email = (m.email || "").toLowerCase();
        const jersey = m.jersey_number ? `#${m.jersey_number}` : "";
        const fibs = (m.fibs_card_number || "").toLowerCase();

        const match =
          fullName.includes(q) ||
          fiscal.includes(q) ||
          phone.includes(q) ||
          email.includes(q) ||
          jersey.includes(q) ||
          fibs.includes(q);

        if (!match) return false;
      }

      // 2. Role Filter
      if (roleFilter !== "all" && m.association_role !== roleFilter) {
        return false;
      }

      // 3. Medical Certificate Filter
      if (medicalFilter !== "all") {
        const status = getFeeStatus(m.medical_certificate_expiry);
        if (status !== medicalFilter) return false;
      }

      // 4. Age Group Filter (Minori vs Maggiorenni)
      if (ageGroupFilter === "minor" && !m.is_minor) return false;
      if (ageGroupFilter === "adult" && m.is_minor) return false;

      // 5. Registration Filter
      if (regFilter === "registered" && !m.is_registered) return false;
      if (regFilter === "unregistered" && m.is_registered) return false;

      return true;
    });
  }, [byVariant, searchQuery, roleFilter, medicalFilter, ageGroupFilter, regFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    roleFilter !== "all" ||
    medicalFilter !== "all" ||
    ageGroupFilter !== "all" ||
    regFilter !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setRoleFilter("all");
    setMedicalFilter("all");
    setAgeGroupFilter("all");
    setRegFilter("all");
    setSearchParams({});
  };

  const updateUrlParams = (params: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(params).forEach(([k, v]) => {
      if (!v || v === "all") next.delete(k);
      else next.set(k, v);
    });
    setSearchParams(next);
  };

  const heading =
    variant === "athletes"
      ? t("table.headingAthletes", { count: filtered.length })
      : t("table.headingStaff", { count: filtered.length });
  const subtitle = variant === "athletes" ? t("table.subtitleAthletes") : t("table.subtitleStaff");
  const newButtonLabel = variant === "athletes" ? t("table.newButtonAthlete") : t("table.newButtonStaff");
  const emptyLabel = variant === "athletes" ? t("table.emptyAthletes") : t("table.emptyStaff");

  const handleDelete = (id: number) => {
    if (!confirm(t("table.deleteConfirm"))) return;
    dispatch(deleteMemberRequest(id));
  };

  const handleNew = () => {
    if (variant === "athletes") {
      navigate("/members/new?back=athletes&role=athlete");
    } else {
      navigate("/members/new?back=staff");
    }
  };

  const canCreate = hasPermission(user, "members", "create");
  const canEdit = hasPermission(user, "members", "update");
  const canDelete = hasPermission(user, "members", "delete");

  return (
    <>
      <PageHeader
        title={heading}
        subtitle={subtitle}
        actions={
          canCreate && (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={handleNew}
              sx={{
                borderRadius: "9999px",
                px: 2.5,
                boxShadow: "0 4px 12px rgba(217, 4, 41, 0.25)",
              }}
            >
              {newButtonLabel}
            </Button>
          )
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Modern Search & Filter Toolbar */}
      <Card
        sx={{
          mb: 3,
          borderRadius: "20px",
          border: "1px solid rgba(0, 0, 0, 0.06)",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.02)",
          bgcolor: "#ffffff",
        }}
      >
        <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", md: "center" }}
            justifyContent="space-between"
          >
            {/* Search Input */}
            <TextField
              size="small"
              placeholder="Cerca per nome, cognome, CF, telefono, maglia #, tessera..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                updateUrlParams({ q: e.target.value });
              }}
              sx={{
                flex: 1.5,
                minWidth: { xs: "100%", md: 320 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: "14px",
                  bgcolor: "surfaceContainerLow",
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon color="action" fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSearchQuery("");
                        updateUrlParams({ q: "" });
                      }}
                    >
                      <ClearRoundedIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />

            {/* Filter Selects */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems="center" flexWrap="wrap">
              {/* Medical Certificate Filter */}
              {variant === "athletes" && (
                <FormControl size="small" sx={{ minWidth: 170, width: { xs: "100%", sm: "auto" } }}>
                  <InputLabel id="medical-filter-label">Certificato Medico</InputLabel>
                  <Select
                    labelId="medical-filter-label"
                    label="Certificato Medico"
                    value={medicalFilter}
                    onChange={(e) => {
                      setMedicalFilter(e.target.value);
                      updateUrlParams({ medical: e.target.value });
                    }}
                    sx={{ borderRadius: "14px" }}
                  >
                    <MenuItem value="all">Tutti i certificati</MenuItem>
                    <MenuItem value="valid">🟢 Valido</MenuItem>
                    <MenuItem value="expiringSoon">🟡 In scadenza (&lt; 30 gg)</MenuItem>
                    <MenuItem value="expired">🔴 Scaduto</MenuItem>
                    <MenuItem value="notSet">⚪ Non impostato</MenuItem>
                  </Select>
                </FormControl>
              )}

              {/* Minor / Adult Filter for Athletes */}
              {variant === "athletes" && (
                <FormControl size="small" sx={{ minWidth: 140, width: { xs: "100%", sm: "auto" } }}>
                  <InputLabel id="age-filter-label">Fascia d'Età</InputLabel>
                  <Select
                    labelId="age-filter-label"
                    label="Fascia d'Età"
                    value={ageGroupFilter}
                    onChange={(e) => setAgeGroupFilter(e.target.value)}
                    sx={{ borderRadius: "14px" }}
                  >
                    <MenuItem value="all">Tutte le età</MenuItem>
                    <MenuItem value="minor">Minorenni (&lt; 18)</MenuItem>
                    <MenuItem value="adult">Maggiorenni (18+)</MenuItem>
                  </Select>
                </FormControl>
              )}

              {/* Registration Status */}
              <FormControl size="small" sx={{ minWidth: 140, width: { xs: "100%", sm: "auto" } }}>
                <InputLabel id="reg-filter-label">Tesseramento</InputLabel>
                <Select
                  labelId="reg-filter-label"
                  label="Tesseramento"
                  value={regFilter}
                  onChange={(e) => setRegFilter(e.target.value)}
                  sx={{ borderRadius: "14px" }}
                >
                  <MenuItem value="all">Tutti</MenuItem>
                  <MenuItem value="registered">Tesserati</MenuItem>
                  <MenuItem value="unregistered">Non tesserati</MenuItem>
                </Select>
              </FormControl>

              {/* Role Filter for Staff */}
              {variant === "staff" && roleOptions.length > 0 && (
                <FormControl size="small" sx={{ minWidth: 150, width: { xs: "100%", sm: "auto" } }}>
                  <InputLabel id="role-filter-label">Ruolo</InputLabel>
                  <Select
                    labelId="role-filter-label"
                    label="Ruolo"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    sx={{ borderRadius: "14px" }}
                  >
                    <MenuItem value="all">Tutti i ruoli</MenuItem>
                    {roleOptions.map((r) => (
                      <MenuItem key={r} value={r}>
                        {t(`form.associationRoles.${r}` as any, { defaultValue: r })}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              {/* Reset Filters Button */}
              {hasActiveFilters && (
                <Tooltip title="Azzera tutti i filtri">
                  <Button
                    variant="text"
                    color="secondary"
                    size="small"
                    startIcon={<FilterAltOffRoundedIcon />}
                    onClick={handleResetFilters}
                    sx={{ borderRadius: "12px", textTransform: "none", whiteSpace: "nowrap" }}
                  >
                    Azzera filtri
                  </Button>
                </Tooltip>
              )}
            </Stack>
          </Stack>

          {/* Active Filter Chips summary */}
          {hasActiveFilters && (
            <Box sx={{ display: "flex", gap: 1, mt: 1.5, alignItems: "center", flexWrap: "wrap" }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                Filtri attivi ({filtered.length} risultati):
              </Typography>
              {searchQuery && (
                <Chip
                  size="small"
                  label={`Cerca: "${searchQuery}"`}
                  onDelete={() => {
                    setSearchQuery("");
                    updateUrlParams({ q: "" });
                  }}
                  sx={{ bgcolor: "primaryContainer", color: "onPrimaryContainer" }}
                />
              )}
              {medicalFilter !== "all" && (
                <Chip
                  size="small"
                  label={`Certificato: ${
                    medicalFilter === "expired"
                      ? "🔴 Scaduto"
                      : medicalFilter === "expiringSoon"
                      ? "🟡 In Scadenza"
                      : medicalFilter === "valid"
                      ? "🟢 Valido"
                      : "⚪ Non Impostato"
                  }`}
                  onDelete={() => {
                    setMedicalFilter("all");
                    updateUrlParams({ medical: "" });
                  }}
                  sx={{ bgcolor: "surfaceContainerHigh" }}
                />
              )}
              {ageGroupFilter !== "all" && (
                <Chip
                  size="small"
                  label={`Età: ${ageGroupFilter === "minor" ? "Minorenni" : "Maggiorenni"}`}
                  onDelete={() => setAgeGroupFilter("all")}
                  sx={{ bgcolor: "surfaceContainerHigh" }}
                />
              )}
              {regFilter !== "all" && (
                <Chip
                  size="small"
                  label={`Tesseramento: ${regFilter === "registered" ? "Tesserati" : "Non tesserati"}`}
                  onDelete={() => setRegFilter("all")}
                  sx={{ bgcolor: "surfaceContainerHigh" }}
                />
              )}
              {roleFilter !== "all" && (
                <Chip
                  size="small"
                  label={`Ruolo: ${t(`form.associationRoles.${roleFilter}` as any, { defaultValue: roleFilter })}`}
                  onDelete={() => setRoleFilter("all")}
                  sx={{ bgcolor: "surfaceContainerHigh" }}
                />
              )}
            </Box>
          )}
        </CardContent>
      </Card>

      {loading && items.length === 0 ? (
        <LoadingBox />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<GroupOffRoundedIcon fontSize="inherit" />}
          title={hasActiveFilters ? "Nessun risultato per i filtri selezionati" : emptyLabel}
          primaryActionLabel={hasActiveFilters ? "Azzera tutti i filtri" : canCreate ? newButtonLabel : undefined}
          onPrimaryAction={hasActiveFilters ? handleResetFilters : canCreate ? handleNew : undefined}
        />
      ) : (
        <MembersTable
          members={filtered}
          onView={(m) => navigate(`${m.id}`)}
          onEdit={canEdit ? (m) => navigate(`/members/${m.id}/edit`) : undefined}
          onDelete={canDelete ? handleDelete : undefined}
        />
      )}

      {/* Render Member Details Drawer */}
      <Outlet />
    </>
  );
}
