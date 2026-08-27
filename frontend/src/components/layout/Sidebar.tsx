import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import ListSubheader from "@mui/material/ListSubheader";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import DashboardIcon from "@mui/icons-material/DashboardRounded";
import DirectionsRunIcon from "@mui/icons-material/DirectionsRunRounded";
import BadgeIcon from "@mui/icons-material/BadgeRounded";
import GroupsIcon from "@mui/icons-material/GroupsRounded";
import ManageAccountsIcon from "@mui/icons-material/ManageAccountsRounded";
import SecurityIcon from "@mui/icons-material/SecurityRounded";
import HistoryIcon from "@mui/icons-material/HistoryRounded";
import StorageIcon from "@mui/icons-material/StorageRounded";
import SettingsIcon from "@mui/icons-material/SettingsRounded";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightIcon from "@mui/icons-material/ChevronRightRounded";
import { useAuth, hasPermission } from "../../contexts/AuthContext";
import { useBranding } from "../../contexts/BrandingContext";
import { useWindowWidth } from "../../hooks/useWindowWidth";
import ChangelogModal from "../ChangelogModal";
import { APP_VERSION } from "../../changelog";

interface Props {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export const EXPANDED_W = 280;
export const COLLAPSED_W = 76;

interface NavItem {
  to: string;
  label: string;
  icon: JSX.Element;
  check: () => boolean;
}

export default function Sidebar({ mobileOpen, onMobileClose }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { branding, renderBrandIcon } = useBranding();
  const [showChangelog, setShowChangelog] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("sidebar-collapsed") === "true"
  );
  const width = useWindowWidth();
  const isMobile = width < 768;
  const c = isMobile ? false : collapsed;

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("sidebar-collapsed", String(next));
  };

  const sections: { header: string; items: NavItem[] }[] = [
    {
      header: "",
      items: [
        { to: "/dashboard", label: t("nav.dashboard"), icon: <DashboardIcon />, check: () => true },
      ],
    },
    {
      header: t("nav.sectionClub"),
      items: [
        { to: "/athletes", label: t("nav.athletes"), icon: <DirectionsRunIcon />, check: () => hasPermission(user, "members", "read") },
        { to: "/staff", label: t("nav.staff"), icon: <BadgeIcon />, check: () => hasPermission(user, "members", "read") },
        { to: "/groups", label: t("nav.groups"), icon: <GroupsIcon />, check: () => hasPermission(user, "members", "read") },
      ],
    },
    {
      header: t("nav.sectionAdmin"),
      items: [
        { to: "/users", label: t("nav.users"), icon: <ManageAccountsIcon />, check: () => hasPermission(user, "users", "read") },
        { to: "/roles", label: t("nav.roles"), icon: <SecurityIcon />, check: () => hasPermission(user, "roles", "read") },
        { to: "/logs", label: t("nav.logs"), icon: <HistoryIcon />, check: () => hasPermission(user, "logs", "read") },
        { to: "/backups", label: t("nav.backups"), icon: <StorageIcon />, check: () => user?.role === "superadmin" },
        { to: "/settings", label: t("nav.settings"), icon: <SettingsIcon />, check: () => user?.role === "superadmin" },
      ],
    },
  ];

  const content = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", bgcolor: "background.paper" }}>
      {/* Brand Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          minHeight: 72,
          px: c ? 1 : 2.25,
          borderBottom: "1px solid",
          borderColor: "divider",
          overflow: "hidden",
        }}
      >
        <Tooltip title={c ? `${branding.club_name} — Espandi menu` : ""} placement="right" disableHoverListener={!c} arrow>
          <Box
            onClick={c ? toggle : undefined}
            sx={{
              width: 44,
              height: 44,
              borderRadius: "12px",
              bgcolor: branding.club_primary_color || "primary.main",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
              flexShrink: 0,
              cursor: c ? "pointer" : "default",
              transition: "all 0.2s ease",
              "&:hover": c ? { transform: "scale(1.08)" } : {},
            }}
          >
            {renderBrandIcon({ fontSize: 24, color: "#ffffff" })}
          </Box>
        </Tooltip>
        {!c && (
          <Box sx={{ minWidth: 0, flex: 1, overflow: "hidden" }}>
            <Tooltip title={branding.club_name} placement="bottom-start" arrow enterDelay={300}>
              <Typography
                variant="subtitle1"
                noWrap
                sx={{
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 800,
                  fontSize: (branding.club_name?.length || 0) > 18 ? "0.95rem" : "1.05rem",
                  lineHeight: 1.25,
                  letterSpacing: "-0.01em",
                  color: "#1a1c1e",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {branding.club_name}
              </Typography>
            </Tooltip>
            <Tooltip title={branding.club_subtitle || branding.app_name} placement="bottom-start" arrow enterDelay={300}>
              <Typography
                variant="caption"
                noWrap
                sx={{
                  display: "block",
                  color: "text.secondary",
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  mt: 0.25,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {branding.club_subtitle || branding.app_name}
              </Typography>
            </Tooltip>
          </Box>
        )}
      </Box>

      {/* Navigation List with M3 Active Indicator Pills */}
      <Box sx={{ flex: 1, overflowY: "auto", overflowX: "hidden", py: 2, px: c ? 1 : 1.5 }}>
        {sections.map((section, i) => {
          const items = section.items.filter((it) => it.check());
          if (items.length === 0) return null;
          return (
            <Box key={i} sx={{ mb: 1.5 }}>
              {section.header && !c && (
                <ListSubheader
                  disableSticky
                  sx={{
                    lineHeight: "28px",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "text.disabled",
                    bgcolor: "transparent",
                    px: 1.5,
                    mb: 0.5,
                  }}
                >
                  {section.header.toUpperCase()}
                </ListSubheader>
              )}
              <List dense disablePadding sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                {items.map((item) => (
                  <ListItemButton
                    key={item.to}
                    component={NavLink}
                    to={item.to}
                    onClick={isMobile ? onMobileClose : undefined}
                    sx={{
                      justifyContent: c ? "center" : "flex-start",
                      px: c ? 1.5 : 2,
                      py: 1.25,
                      borderRadius: "24px", // M3 Pill Shape
                      color: "text.secondary",
                      transition: "all 0.2s cubic-bezier(0.2, 0, 0, 1)",
                      "&:hover": {
                        bgcolor: "surfaceContainerLow",
                        color: "text.primary",
                        transform: c ? "scale(1.05)" : "none",
                      },
                      "&.active": {
                        bgcolor: "primaryContainer",
                        color: "onPrimaryContainer",
                        fontWeight: 700,
                        "& .MuiListItemIcon-root": {
                          color: "primary.main",
                        },
                        "& .MuiTypography-root": {
                          fontWeight: 700,
                          color: "onPrimaryContainer",
                        },
                      },
                    }}
                  >
                    <Tooltip title={c ? item.label : ""} placement="right" arrow>
                      <ListItemIcon
                        sx={{
                          minWidth: c ? "auto" : 38,
                          color: "text.secondary",
                          justifyContent: "center",
                          "& svg": { fontSize: 22 },
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                    </Tooltip>
                    {!c && (
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontSize: "0.875rem",
                          fontWeight: 500,
                        }}
                      />
                    )}
                  </ListItemButton>
                ))}
              </List>
            </Box>
          );
        })}
      </Box>

      {/* Bottom Footer Area */}
      <Divider sx={{ borderColor: "divider" }} />
      <Box
        sx={{
          p: c ? 1.5 : 2,
          display: "flex",
          alignItems: "center",
          justifyContent: c ? "center" : "space-between",
        }}
      >
        {c ? (
          <Stack spacing={1.5} alignItems="center">
            <Tooltip title="Espandi menu" placement="right" arrow>
              <IconButton
                size="small"
                onClick={toggle}
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "12px",
                  bgcolor: "primaryContainer",
                  color: "primary.main",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: "primary.main",
                    color: "#ffffff",
                    transform: "scale(1.08)",
                  },
                }}
              >
                <ChevronRightIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Typography
              variant="caption"
              onClick={() => setShowChangelog(true)}
              sx={{
                fontSize: "0.65rem",
                fontFamily: "monospace",
                color: "text.disabled",
                cursor: "pointer",
                "&:hover": { color: "primary.main" },
              }}
            >
              v{APP_VERSION}
            </Typography>
          </Stack>
        ) : (
          <>
            <Chip
              label={`v${APP_VERSION}`}
              size="small"
              onClick={() => setShowChangelog(true)}
              clickable
              sx={{
                bgcolor: "surfaceContainerLow",
                color: "text.secondary",
                fontFamily: "monospace",
                fontSize: "0.75rem",
                fontWeight: 600,
                border: "1px solid rgba(0,0,0,0.06)",
                "&:hover": { bgcolor: "surfaceContainer" },
              }}
            />
            {!isMobile && (
              <Tooltip title="Comprimi menu" placement="left" arrow>
                <IconButton
                  size="small"
                  onClick={toggle}
                  sx={{
                    bgcolor: "surfaceContainerLow",
                    color: "text.secondary",
                    borderRadius: "10px",
                    "&:hover": { bgcolor: "surfaceContainer", color: "text.primary" },
                  }}
                >
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </>
        )}
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <>
        {showChangelog && <ChangelogModal onClose={() => setShowChangelog(false)} />}
        <Drawer
          open={mobileOpen}
          onClose={onMobileClose}
          sx={{
            "& .MuiDrawer-paper": {
              width: EXPANDED_W,
              borderRadius: "0 24px 24px 0",
              boxShadow: "0 10px 40px rgba(0, 0, 0, 0.15)",
            },
          }}
        >
          {content}
        </Drawer>
      </>
    );
  }

  return (
    <>
      {showChangelog && <ChangelogModal onClose={() => setShowChangelog(false)} />}
      <Drawer
        variant="permanent"
        sx={{
          width: c ? COLLAPSED_W : EXPANDED_W,
          flexShrink: 0,
          whiteSpace: "nowrap",
          "& .MuiDrawer-paper": {
            width: c ? COLLAPSED_W : EXPANDED_W,
            overflowX: "hidden",
            transition: "width 0.25s cubic-bezier(0.2, 0, 0, 1)",
            borderRight: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          },
        }}
      >
        {content}
      </Drawer>
    </>
  );
}

