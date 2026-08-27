import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

export default function LoadingBox() {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        py: 8,
        bgcolor: "#ffffff",
        border: "1px solid rgba(0, 0, 0, 0.06)",
        borderRadius: "24px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
      }}
    >
      <CircularProgress size={32} thickness={4} sx={{ color: "primary.main" }} />
    </Box>
  );
}

