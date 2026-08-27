import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import MenuItem from "@mui/material/MenuItem";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import { SystemConfigUpdate, ClubBranding } from "../api";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useBranding, SPORT_PRESETS } from "../contexts/BrandingContext";
import {
  fetchSettingsRequest,
  updateSettingsRequest,
  triggerBackupRequest,
  resetSaveStatus,
  resetBackupStatus,
} from "../store/slices/settingsSlice";

const DURATION_RE = /^\d+[wdhm]$/i;

function isValidDuration(s: string): boolean {
  return DURATION_RE.test(s.trim()) && !s.trim().startsWith("0");
}

function durationToMinutes(s: string): number {
  const m = s.trim().toLowerCase().match(/^(\d+)([wdhm])$/);
  if (!m) return 0;
  const n = parseInt(m[1]);
  const multipliers: Record<string, number> = { w: 7 * 24 * 60, d: 24 * 60, h: 60, m: 1 };
  return n * multipliers[m[2]];
}

function minutesToHuman(mins: number): string {
  if (mins >= 7 * 24 * 60 && mins % (7 * 24 * 60) === 0) return `${mins / (7 * 24 * 60)}w`;
  if (mins >= 24 * 60 && mins % (24 * 60) === 0) return `${mins / (24 * 60)}d`;
  if (mins >= 60 && mins % 60 === 0) return `${mins / 60}h`;
  return `${mins}m`;
}

type Form = {
  backup_enabled: boolean;
  backup_hour: number;
  backup_retain_days: number;
  audit_retain_days: number;
  session_duration: string;
};

const DEFAULT_FORM: Form = {
  backup_enabled: true,
  backup_hour: 2,
  backup_retain_days: 30,
  audit_retain_days: 365,
  session_duration: "8h",
};

function configToForm(c: { backup_enabled: string; backup_hour: string; backup_retain_days: string; audit_retain_days: string; session_duration: string }): Form {
  return {
    backup_enabled: c.backup_enabled === "true",
    backup_hour: parseInt(c.backup_hour, 10),
    backup_retain_days: parseInt(c.backup_retain_days, 10),
    audit_retain_days: parseInt(c.audit_retain_days, 10),
    session_duration: c.session_duration || "8h",
  };
}

export default function SettingsPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { branding, saveBranding, renderBrandIcon } = useBranding();
  const { config, error, saveStatus, saveError, backupStatus } = useAppSelector((s) => s.settings);

  // System settings state
  const [form, setForm] = useState<Form>(DEFAULT_FORM);
  const [successMsg, setSuccessMsg] = useState("");
  const [durationError, setDurationError] = useState("");

  // Branding customizer state
  const [brandForm, setBrandForm] = useState<ClubBranding>(branding);
  const [brandSaving, setBrandSaving] = useState(false);
  const [brandSuccess, setBrandSuccess] = useState("");
  const [brandError, setBrandError] = useState("");

  useEffect(() => {
    dispatch(fetchSettingsRequest());
  }, [dispatch]);

  useEffect(() => {
    if (config) setForm(configToForm(config));
  }, [config]);

  useEffect(() => {
    if (branding) setBrandForm(branding);
  }, [branding]);

  useEffect(() => {
    if (saveStatus === "saved") {
      setSuccessMsg(t("settings.saved"));
      dispatch(resetSaveStatus());
    }
  }, [saveStatus, dispatch, t]);

  useEffect(() => {
    if (backupStatus === "triggered") {
      setSuccessMsg(t("settings.backupStarted"));
      dispatch(resetBackupStatus());
    }
  }, [backupStatus, dispatch, t]);

  const handleSaveSystem = () => {
    if (form.session_duration && !isValidDuration(form.session_duration)) {
      setDurationError(t("settings.sessionDurationInvalid"));
      return;
    }
    setDurationError("");
    setSuccessMsg("");
    const payload: SystemConfigUpdate = {
      backup_enabled: form.backup_enabled,
      backup_hour: form.backup_hour,
      backup_retain_days: form.backup_retain_days,
      audit_retain_days: form.audit_retain_days,
      session_duration: form.session_duration,
    };
    dispatch(updateSettingsRequest(payload));
  };

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setBrandSaving(true);
    setBrandSuccess("");
    setBrandError("");
    try {
      await saveBranding(brandForm);
      setBrandSuccess("Personalizzazione e profilo del club salvati con successo!");
    } catch {
      setBrandError("Errore durante il salvataggio del profilo del club.");
    } finally {
      setBrandSaving(false);
    }
  };

  const handleTrigger = () => {
    setSuccessMsg("");
    dispatch(triggerBackupRequest());
  };

  const saving = saveStatus === "saving";
  const triggering = backupStatus === "triggering";

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", pb: 5 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom sx={{ fontFamily: "'Outfit', sans-serif" }}>
        {t("settings.title")}
      </Typography>

      {/* --- CLUB PROFILE & WHITE-LABEL BRANDING CARD --- */}
      <Card sx={{ mb: 4, borderRadius: "20px", border: "1px solid rgba(0,0,0,0.08)", boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "12px",
                bgcolor: brandForm.club_primary_color || "primary.main",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {renderBrandIcon({ fontSize: 24, color: "#ffffff" })}
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Profilo Club & Personalizzazione
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Personalizza l'identità dell'associazione, disciplina sportiva, colori e stemma per adattare la piattaforma
              </Typography>
            </Box>
          </Stack>

          {brandSuccess && (
            <Alert severity="success" sx={{ mb: 2.5, borderRadius: "12px" }}>
              {brandSuccess}
            </Alert>
          )}
          {brandError && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: "12px" }}>
              {brandError}
            </Alert>
          )}

          <form onSubmit={handleSaveBranding}>
            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Nome Associazione / Club"
                  size="small"
                  fullWidth
                  required
                  value={brandForm.club_name}
                  onChange={(e) => setBrandForm((prev) => ({ ...prev, club_name: e.target.value }))}
                  inputProps={{ maxLength: 30 }}
                  placeholder="Es. Olimpia Basket, Polisportiva Minerva..."
                  helperText={`${brandForm.club_name?.length || 0}/30 caratteri • Nome nella barra laterale, login e documenti`}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Sottotitolo / Tipologia"
                  size="small"
                  fullWidth
                  value={brandForm.club_subtitle}
                  onChange={(e) => setBrandForm((prev) => ({ ...prev, club_subtitle: e.target.value }))}
                  inputProps={{ maxLength: 38 }}
                  placeholder="Es. Associazione Sportiva Dilettantistica"
                  helperText={`${brandForm.club_subtitle?.length || 0}/38 caratteri • Sottotitolo visualizzato nella barra laterale`}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  label="Disciplina / Sport Principale"
                  size="small"
                  fullWidth
                  value={brandForm.club_sport}
                  onChange={(e) => setBrandForm((prev) => ({ ...prev, club_sport: e.target.value }))}
                  helperText="Determina l'icona dell'applicazione e la Favicon del browser"
                >
                  {SPORT_PRESETS.map((preset) => (
                    <MenuItem key={preset.id} value={preset.id}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <span style={{ fontSize: "1.2rem" }}>{preset.emoji}</span>
                        <Typography variant="body2" fontWeight={600}>
                          {preset.name}
                        </Typography>
                      </Stack>
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <input
                    type="color"
                    value={brandForm.club_primary_color || "#d90429"}
                    onChange={(e) => setBrandForm((prev) => ({ ...prev, club_primary_color: e.target.value }))}
                    style={{
                      width: 44,
                      height: 40,
                      borderRadius: 8,
                      border: "1px solid #ccc",
                      cursor: "pointer",
                      padding: 2,
                    }}
                  />
                  <TextField
                    label="Colore Sociale Primario"
                    size="small"
                    fullWidth
                    value={brandForm.club_primary_color}
                    onChange={(e) => setBrandForm((prev) => ({ ...prev, club_primary_color: e.target.value }))}
                    placeholder="#d90429"
                    helperText="Colore degli accenti, badge e pulsanti principali"
                  />
                </Stack>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Ragione Sociale Ufficiale (per Ricevute)"
                  size="small"
                  fullWidth
                  value={brandForm.club_legal_name}
                  onChange={(e) => setBrandForm((prev) => ({ ...prev, club_legal_name: e.target.value }))}
                  placeholder="Es. Olimpia Basket A.S.D."
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  label="Codice Fiscale / P.IVA"
                  size="small"
                  fullWidth
                  value={brandForm.club_tax_code || ""}
                  onChange={(e) => setBrandForm((prev) => ({ ...prev, club_tax_code: e.target.value }))}
                  placeholder="Es. 97865430152"
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  label="Codice Affiliazione / EPS"
                  size="small"
                  fullWidth
                  value={brandForm.club_federation_code || ""}
                  onChange={(e) => setBrandForm((prev) => ({ ...prev, club_federation_code: e.target.value }))}
                  placeholder="Es. FIBS-LOM-0042"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="URL Logo / Stemma Esterno (Opzionale)"
                  size="small"
                  fullWidth
                  value={brandForm.club_logo_url || ""}
                  onChange={(e) => setBrandForm((prev) => ({ ...prev, club_logo_url: e.target.value }))}
                  placeholder="https://... o lascia vuoto per usare l'icona della disciplina sportiva"
                  helperText="Se specificato, sostituisce l'icona sportiva predefinita nella testata e nel login"
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
              <Button
                type="submit"
                variant="contained"
                disabled={brandSaving}
                sx={{ borderRadius: "10px", fontWeight: 700, px: 3 }}
              >
                {brandSaving ? "Salvataggio…" : "Salva Profilo Club"}
              </Button>
            </Box>
          </form>
        </CardContent>
      </Card>

      <Divider sx={{ my: 4 }} />

      {/* --- SYSTEM CONFIGURATION --- */}
      <Typography variant="h5" fontWeight={800} gutterBottom sx={{ fontFamily: "'Outfit', sans-serif" }}>
        Configurazione di Sistema
      </Typography>

      {successMsg && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: "12px" }}>
          {successMsg}
        </Alert>
      )}
      {(error || saveError) && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: "12px" }}>
          {saveError || error}
        </Alert>
      )}

      <Card sx={{ mb: 2.5, borderRadius: "16px", border: "1px solid rgba(0,0,0,0.06)" }}>
        <CardContent>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.6 }}>
            {t("settings.sectionBackup")}
          </Typography>
          <Stack spacing={2} sx={{ mt: 1.5 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={form.backup_enabled}
                  onChange={(e) => setForm((f) => ({ ...f, backup_enabled: e.target.checked }))}
                />
              }
              label={t("settings.backupEnabled")}
            />
            <Stack direction="row" spacing={2} alignItems="center">
              <TextField
                label={t("settings.backupHour")}
                type="number"
                size="small"
                inputProps={{ min: 0, max: 23 }}
                value={form.backup_hour}
                onChange={(e) => setForm((f) => ({ ...f, backup_hour: Math.min(23, Math.max(0, parseInt(e.target.value) || 0)) }))}
                disabled={!form.backup_enabled}
                sx={{ width: 140 }}
              />
              <Typography variant="body2" color="text.secondary">
                {t("settings.backupHourHint")}
              </Typography>
            </Stack>
            <TextField
              label={t("settings.backupRetainDays")}
              type="number"
              size="small"
              inputProps={{ min: 1, max: 3650 }}
              value={form.backup_retain_days}
              onChange={(e) => setForm((f) => ({ ...f, backup_retain_days: Math.max(1, parseInt(e.target.value) || 1) }))}
              disabled={!form.backup_enabled}
              fullWidth
            />
          </Stack>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2.5, borderRadius: "16px", border: "1px solid rgba(0,0,0,0.06)" }}>
        <CardContent>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.6 }}>
            {t("settings.sectionAudit")}
          </Typography>
          <TextField
            label={t("settings.auditRetainDays")}
            type="number"
            size="small"
            sx={{ mt: 1.5 }}
            inputProps={{ min: 1, max: 3650 }}
            value={form.audit_retain_days}
            onChange={(e) => setForm((f) => ({ ...f, audit_retain_days: Math.max(1, parseInt(e.target.value) || 1) }))}
            fullWidth
          />
        </CardContent>
      </Card>

      <Card sx={{ mb: 3, borderRadius: "16px", border: "1px solid rgba(0,0,0,0.06)" }}>
        <CardContent>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.6 }}>
            {t("settings.sectionSession")}
          </Typography>

          <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 1.5 }}>
            <TextField
              label={t("settings.sessionDuration")}
              size="small"
              value={form.session_duration}
              onChange={(e) => {
                setForm((f) => ({ ...f, session_duration: e.target.value }));
                setDurationError("");
              }}
              onBlur={() => {
                if (form.session_duration && !isValidDuration(form.session_duration)) {
                  setDurationError(t("settings.sessionDurationInvalid"));
                }
              }}
              placeholder="8h"
              sx={{ width: 140 }}
            />
            {isValidDuration(form.session_duration) && (
              <Typography variant="caption" color="success.main" fontFamily="monospace">
                = {minutesToHuman(durationToMinutes(form.session_duration))} ({durationToMinutes(form.session_duration)} min)
              </Typography>
            )}
          </Stack>
          {durationError && (
            <Typography variant="caption" color="error" sx={{ display: "block", mt: 0.5 }}>
              {durationError}
            </Typography>
          )}
          <Typography variant="caption" color="text.disabled" sx={{ display: "block", mt: 1 }}>
            {t("settings.sessionDurationHint")}
          </Typography>
        </CardContent>
      </Card>

      <Stack direction="row" spacing={1.5}>
        <Button variant="contained" onClick={handleSaveSystem} disabled={saving} sx={{ borderRadius: "10px", fontWeight: 700 }}>
          {saving ? "…" : t("settings.save")}
        </Button>
        <Button variant="outlined" onClick={handleTrigger} disabled={triggering} sx={{ borderRadius: "10px", fontWeight: 600 }}>
          {triggering ? "…" : t("settings.triggerBackup")}
        </Button>
      </Stack>
    </Box>
  );
}
