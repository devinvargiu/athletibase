import { useState, FormEvent } from "react";
import { useTranslation } from "react-i18next";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import CircularProgress from "@mui/material/CircularProgress";
import { useAuth, getApiError } from "../contexts/AuthContext";
import { useBranding } from "../contexts/BrandingContext";

export default function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const { branding, renderBrandIcon } = useBranding();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      // Full page navigation (not client-side router) so Chrome/other browsers
      // reliably recognize the login as complete and offer to save the password.
      window.location.assign("/");
    } catch (err) {
      setError(getApiError(err) === "Invalid credentials" ? t("auth.invalidCredentials") : getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "radial-gradient(circle at 50% 20%, #ffe3e3 0%, #f8f9fc 70%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2.5,
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 420,
          borderRadius: "28px",
          bgcolor: "#ffffff",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(217, 4, 41, 0.05)",
          border: "1px solid rgba(0, 0, 0, 0.06)",
        }}
      >
        <CardContent sx={{ p: { xs: 3.5, sm: 4.5 } }}>
          <Stack alignItems="center" spacing={1.5} sx={{ mb: 4 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: "20px",
                bgcolor: branding.club_primary_color || "primary.main",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 8px 24px rgba(217, 4, 41, 0.35)",
                mb: 1,
              }}
            >
              {renderBrandIcon({ fontSize: 36, color: "#ffffff" })}
            </Box>
            <Typography
              variant="h1"
              sx={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: "1.75rem",
                fontWeight: 800,
                color: "#1a1c1e",
                letterSpacing: "-0.02em",
                textAlign: "center",
              }}
            >
              {branding.club_name}
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              {branding.club_subtitle || t("auth.signInToContinue")}
            </Typography>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: "14px" }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Stack spacing={2.5}>
              <TextField
                label={t("auth.email")}
                type="email"
                name="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                fullWidth
              />
              <TextField
                label={t("auth.password")}
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                fullWidth
                sx={{
                  py: 1.5,
                  fontSize: "0.9375rem",
                  fontWeight: 700,
                  boxShadow: "0 6px 18px rgba(217, 4, 41, 0.3)",
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : t("auth.loginButton")}
              </Button>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}

