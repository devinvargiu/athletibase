import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import CircularProgress from "@mui/material/CircularProgress";
import SwitchAccountRoundedIcon from "@mui/icons-material/SwitchAccountRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useAuth } from "../../contexts/AuthContext";

export default function ImpersonationBanner() {
  const { user, stopImpersonation } = useAuth();
  const [exiting, setExiting] = useState(false);

  if (!user?.isImpersonated) return null;

  const handleExit = async () => {
    setExiting(true);
    try {
      await stopImpersonation();
    } finally {
      setExiting(false);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        bgcolor: "#d97706",
        backgroundImage: "linear-gradient(90deg, #b45309 0%, #d97706 50%, #f59e0b 100%)",
        color: "#ffffff",
        py: 1.25,
        px: { xs: 2, sm: 3, md: 4 },
        boxShadow: "0 4px 20px rgba(180, 83, 9, 0.35)",
        zIndex: (theme) => theme.zIndex.drawer + 2,
        position: "relative",
      }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        alignItems={{ xs: "flex-start", md: "center" }}
        justifyContent="space-between"
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "rgba(255, 255, 255, 0.2)",
              borderRadius: "50%",
              width: 32,
              height: 32,
              flexShrink: 0,
            }}
          >
            <SwitchAccountRoundedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 800, letterSpacing: "0.02em", color: "#ffffff" }}>
              MODALITÀ IMPERSONIFICAZIONE ATTIVA
            </Typography>
            <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.9)", display: "block" }}>
              Stai operando come <strong>{user.email}</strong> (Ruolo: <em>{user.role}</em>) — Account originario:{" "}
              <strong>{user.impersonated_by}</strong>
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          size="small"
          onClick={handleExit}
          disabled={exiting}
          startIcon={exiting ? <CircularProgress size={16} color="inherit" /> : <LogoutRoundedIcon fontSize="small" />}
          sx={{
            bgcolor: "#ffffff",
            color: "#92400e",
            fontWeight: 800,
            borderRadius: "9999px",
            px: 2.5,
            py: 0.75,
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            "&:hover": {
              bgcolor: "#fef3c7",
              color: "#78350f",
            },
          }}
        >
          {exiting ? "Uscita in corso..." : "Esci dall'Impersonificazione"}
        </Button>
      </Stack>
    </Box>
  );
}
