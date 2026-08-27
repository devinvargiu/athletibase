import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { changePassword, getApiError } from "../api";
import { PASSWORD_RULES, isPasswordValid } from "../utils/passwordValidation";

export default function ChangePasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const newPasswordOk = isPasswordValid(newPassword);
  const passwordsMatch = newPassword === confirmPassword;
  const canSubmit = currentPassword && newPasswordOk && passwordsMatch;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError("");
    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setSuccess(true);
    } catch (err) {
      const msg = getApiError(err);
      setError(msg === "Current password is incorrect" ? t("changePassword.wrongCurrent") : msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Card sx={{ maxWidth: 440, mx: "auto" }}>
        <CardContent sx={{ p: 4, textAlign: "center" }}>
          <CheckCircleIcon color="success" sx={{ fontSize: 56, mb: 1.5 }} />
          <Typography variant="h6" fontWeight={700} gutterBottom>{t("changePassword.successTitle")}</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>{t("changePassword.successMessage")}</Typography>
          <Button variant="contained" onClick={() => navigate("/")}>{t("changePassword.backButton")}</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ maxWidth: 440, mx: "auto" }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>{t("changePassword.title")}</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <form onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            <TextField
              label={t("changePassword.currentPassword")}
              type="password"
              name="current-password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              autoFocus
              size="small"
              fullWidth
            />
            <TextField
              label={t("changePassword.newPassword")}
              type="password"
              name="new-password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              size="small"
              fullWidth
            />
            {newPassword && (
              <Stack spacing={0.5}>
                {PASSWORD_RULES.map((r) => (
                  <Box key={r.key} sx={{ fontSize: 12, color: r.test(newPassword) ? "success.main" : "error.main" }}>
                    {r.test(newPassword) ? "✓" : "✗"} {t(r.key)}
                  </Box>
                ))}
              </Stack>
            )}
            <TextField
              label={t("changePassword.confirmPassword")}
              type="password"
              name="confirm-password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              size="small"
              fullWidth
              error={!!confirmPassword && !passwordsMatch}
              helperText={confirmPassword && !passwordsMatch ? t("changePassword.passwordMismatch") : undefined}
            />
            <Stack direction="row" spacing={1.5} justifyContent="flex-end">
              <Button variant="outlined" onClick={() => navigate(-1)}>{t("changePassword.cancel")}</Button>
              <Button type="submit" variant="contained" disabled={!canSubmit || loading}>
                {loading ? "…" : t("changePassword.submit")}
              </Button>
            </Stack>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
