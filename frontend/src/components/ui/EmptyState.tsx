import { ReactNode } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";

interface Props {
  icon: ReactNode;
  title: string;
  description?: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export default function EmptyState({
  icon,
  title,
  description,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
}: Props) {
  return (
    <Box
      sx={{
        textAlign: "center",
        py: 9,
        px: 3,
        bgcolor: "#ffffff",
        border: "1px solid rgba(0, 0, 0, 0.06)",
        borderRadius: "24px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
      }}
    >
      <Box
        sx={{
          width: 72,
          height: 72,
          borderRadius: "24px",
          bgcolor: "surfaceContainerLow",
          color: "primary.main",
          fontSize: 36,
          mx: "auto",
          mb: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          "& svg": { fontSize: 36 },
        }}
      >
        {icon}
      </Box>
      <Typography
        variant="h3"
        sx={{
          fontFamily: "'Outfit', sans-serif",
          fontWeight: 700,
          fontSize: "1.25rem",
          color: "#1a1c1e",
          mb: 1,
        }}
      >
        {title}
      </Typography>
      {description && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 440, mx: "auto", mb: 3.5, lineHeight: 1.6 }}
        >
          {description}
        </Typography>
      )}
      <Stack direction="row" spacing={1.5} justifyContent="center">
        {primaryActionLabel && (
          <Button variant="contained" color="primary" onClick={onPrimaryAction}>
            {primaryActionLabel}
          </Button>
        )}
        {secondaryActionLabel && (
          <Button variant="outlined" onClick={onSecondaryAction}>
            {secondaryActionLabel}
          </Button>
        )}
      </Stack>
    </Box>
  );
}

