import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import MenuIcon from "@mui/icons-material/MenuRounded";
import TuneIcon from "@mui/icons-material/TuneRounded";
import KeyIcon from "@mui/icons-material/VpnKeyOutlined";
import LogoutIcon from "@mui/icons-material/LogoutRounded";
import { useAuth } from "../../contexts/AuthContext";

interface Props {
  onMobileMenuClick: () => void;
  showMobileMenuButton: boolean;
}

export default function Topbar({ onMobileMenuClick, showMobileMenuButton }: Props) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const closeMenu = () => setAnchorEl(null);
  const goTo = (path: string) => {
    closeMenu();
    navigate(path);
  };

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: "rgba(255, 255, 255, 0.82)",
        backdropFilter: "blur(16px)",
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ gap: 1.5, minHeight: "70px !important", px: { xs: 2, sm: 3 } }}>
        {showMobileMenuButton && (
          <IconButton
            onClick={onMobileMenuClick}
            edge="start"
            sx={{
              bgcolor: "surfaceContainerLow",
              "&:hover": { bgcolor: "surfaceContainer" },
            }}
          >
            <MenuIcon />
          </IconButton>
        )}

        <Box sx={{ flex: 1 }} />

        {/* User Pill Widget */}
        <Box
          onClick={(e) => setAnchorEl(e.currentTarget)}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            pl: 1,
            pr: 1.75,
            py: 0.75,
            borderRadius: "9999px",
            bgcolor: "surfaceContainerLow",
            cursor: "pointer",
            border: "1px solid rgba(0,0,0,0.06)",
            transition: "all 0.2s cubic-bezier(0.2, 0, 0, 1)",
            "&:hover": {
              bgcolor: "surfaceContainer",
              transform: "translateY(-1px)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            },
          }}
        >
          <Avatar
            sx={{
              width: 34,
              height: 34,
              fontSize: 14,
              fontWeight: 700,
              bgcolor: "primary.main",
              color: "#ffffff",
              boxShadow: "0 2px 6px rgba(217, 4, 41, 0.3)",
            }}
          >
            {user?.email?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "left" }}>
            <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.2, color: "#1a1c1e" }}>
              {user?.email?.split("@")[0]}
            </Typography>
            <Chip
              label={user?.role}
              size="small"
              sx={{
                height: 16,
                fontSize: "0.65rem",
                fontWeight: 700,
                bgcolor: user?.role === "superadmin" ? "primaryContainer" : "secondaryContainer",
                color: user?.role === "superadmin" ? "onPrimaryContainer" : "onSecondaryContainer",
                mt: 0.2,
                px: 0.5,
              }}
            />
          </Box>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={!!anchorEl}
          onClose={closeMenu}
          onClick={closeMenu}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          sx={{ mt: 1 }}
        >
          <Box sx={{ px: 2, py: 1.5, minWidth: 200 }}>
            <Typography variant="subtitle2" fontWeight={700} color="text.primary">
              {user?.email}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Ruolo: {user?.role}
            </Typography>
          </Box>
          <Divider sx={{ my: 0.5 }} />
          <MenuItem onClick={() => goTo("/preferences")}>
            <ListItemIcon>
              <TuneIcon fontSize="small" />
            </ListItemIcon>
            {t("nav.preferences")}
          </MenuItem>
          <MenuItem onClick={() => goTo("/change-password")}>
            <ListItemIcon>
              <KeyIcon fontSize="small" />
            </ListItemIcon>
            {t("changePassword.title")}
          </MenuItem>
          <Divider sx={{ my: 0.5 }} />
          <MenuItem onClick={logout} sx={{ color: "error.main" }}>
            <ListItemIcon sx={{ color: "error.main" }}>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            {t("auth.logout")}
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}

