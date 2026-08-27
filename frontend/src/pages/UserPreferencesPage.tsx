import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchPreferencesRequest,
  updatePreferencesRequest,
  resetSaveStatus,
} from "../store/slices/preferencesSlice";

type Form = { language: string; date_format: string; time_format: string };

const DEFAULT: Form = { language: "it", date_format: "DD/MM/YYYY", time_format: "24h" };

export default function UserPreferencesPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { prefs, loading, saveStatus, saveError } = useAppSelector((s) => s.preferences);
  const [form, setForm] = useState<Form>(DEFAULT);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    dispatch(fetchPreferencesRequest());
  }, [dispatch]);

  useEffect(() => {
    if (prefs) setForm({ language: prefs.language, date_format: prefs.date_format, time_format: prefs.time_format });
  }, [prefs]);

  useEffect(() => {
    if (saveStatus === "saved") {
      setSuccessMsg(t("preferences.saved"));
      dispatch(resetSaveStatus());
    }
  }, [saveStatus, dispatch, t]);

  const handleSave = () => {
    setSuccessMsg("");
    dispatch(updatePreferencesRequest(form));
  };

  if (loading && !prefs) return <Typography color="text.secondary">…</Typography>;

  return (
    <Box sx={{ maxWidth: 480 }}>
      <Typography variant="h1" sx={{ mb: 3 }}>{t("preferences.title")}</Typography>

      {successMsg && (
        <Alert severity="success" onClose={() => setSuccessMsg("")} sx={{ mb: 2 }}>
          {successMsg}
        </Alert>
      )}
      {saveError && <Alert severity="error" sx={{ mb: 2 }}>{saveError}</Alert>}

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.6 }}>
            {t("preferences.sectionDisplay")}
          </Typography>

          <Stack spacing={2.5} sx={{ mt: 2 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>{t("preferences.language")}</InputLabel>
              <Select label={t("preferences.language")} value={form.language} onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))}>
                <MenuItem value="it">{t("preferences.languageOptions.it")}</MenuItem>
                <MenuItem value="en">{t("preferences.languageOptions.en")}</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth>
              <InputLabel>{t("preferences.dateFormat")}</InputLabel>
              <Select label={t("preferences.dateFormat")} value={form.date_format} onChange={(e) => setForm((f) => ({ ...f, date_format: e.target.value }))}>
                <MenuItem value="DD/MM/YYYY">{t("preferences.dateFormatOptions.DDMMYYYY")}</MenuItem>
                <MenuItem value="MM/DD/YYYY">{t("preferences.dateFormatOptions.MMDDYYYY")}</MenuItem>
                <MenuItem value="YYYY-MM-DD">{t("preferences.dateFormatOptions.YYYYMMDD")}</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth>
              <InputLabel>{t("preferences.timeFormat")}</InputLabel>
              <Select label={t("preferences.timeFormat")} value={form.time_format} onChange={(e) => setForm((f) => ({ ...f, time_format: e.target.value }))}>
                <MenuItem value="24h">{t("preferences.timeFormatOptions.24h")}</MenuItem>
                <MenuItem value="12h">{t("preferences.timeFormatOptions.12h")}</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      <Button variant="contained" onClick={handleSave} disabled={saveStatus === "saving"}>
        {saveStatus === "saving" ? "…" : t("preferences.save")}
      </Button>
    </Box>
  );
}
