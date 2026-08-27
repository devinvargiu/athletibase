import { ReactNode } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

interface Props {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  subLabel?: string;
  color?: string;
  onClick?: () => void;
}

export default function KpiCard({ icon, label, value, subLabel, color = "#d90429", onClick }: Props) {
  return (
    <Card
      onClick={onClick}
      sx={{
        height: "100%",
        position: "relative",
        overflow: "hidden",
        bgcolor: "#ffffff",
        borderRadius: "24px",
        border: "1px solid rgba(0, 0, 0, 0.05)",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.02)",
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.25s cubic-bezier(0.2, 0, 0, 1)",
        "&:hover": {
          transform: onClick ? "translateY(-4px)" : "translateY(-2px)",
          boxShadow: `0 14px 30px -8px ${color}30`,
          borderColor: `${color}40`,
        },
      }}
    >
      <CardContent
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2.25,
          p: "24px !important",
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "18px", // M3 Squircle
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: `${color}14`,
            color: color,
            flexShrink: 0,
            transition: "transform 0.25s ease",
            "& svg": { fontSize: 28 },
            ".MuiCard-root:hover &": {
              transform: "scale(1.08)",
            },
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="body2"
            color="text.secondary"
            noWrap
            sx={{
              fontWeight: 600,
              fontSize: "0.8125rem",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              mb: 0.25,
            }}
          >
            {label}
          </Typography>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: "1.75rem",
              letterSpacing: "-0.02em",
              color: "#1a1c1e",
              lineHeight: 1.2,
            }}
            noWrap
          >
            {value}
          </Typography>
          {subLabel && (
            <Typography variant="caption" color="text.secondary" noWrap sx={{ mt: 0.5, display: "block" }}>
              {subLabel}
            </Typography>
          )}
        </Box>
        {onClick && (
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "surfaceContainerLow",
              color: "text.secondary",
              opacity: 0.6,
              transition: "all 0.2s ease",
              ".MuiCard-root:hover &": {
                opacity: 1,
                bgcolor: `${color}18`,
                color: color,
                transform: "translateX(2px)",
              },
            }}
          >
            <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
