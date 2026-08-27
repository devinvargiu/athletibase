import { useEffect, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import { Attachment, fetchAttachmentBlob } from "../../api";

interface Props {
  attachment: Attachment | null;
  open: boolean;
  onClose: () => void;
}

export default function DocumentPreviewModal({ attachment, open, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !attachment) {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        setObjectUrl(null);
      }
      setError("");
      return;
    }

    let active = true;
    setLoading(true);
    setError("");

    fetchAttachmentBlob(attachment.id, "preview")
      .then(({ blob }) => {
        if (!active) return;
        const url = URL.createObjectURL(blob);
        setObjectUrl(url);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Errore nel caricamento del documento");
        setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [open, attachment]);

  const handleDownload = async () => {
    if (!attachment) return;
    try {
      const { blob } = await fetchAttachmentBlob(attachment.id, "download");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = attachment.original_filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert("Errore durante il download: " + e.message);
    }
  };

  if (!attachment) return null;

  const isPdf = attachment.content_type.includes("pdf");
  const isImage = attachment.content_type.startsWith("image/");

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "20px",
          height: "85vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        },
      }}
    >
      <DialogTitle
        sx={{
          p: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: "surfaceContainerLow",
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ overflow: "hidden" }}>
          <Chip
            size="small"
            icon={<LockOutlinedIcon fontSize="small" />}
            label="AES-256-GCM"
            color="success"
            variant="outlined"
            sx={{ fontWeight: 700, fontSize: "0.72rem" }}
          />
          <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ maxWidth: { xs: 200, sm: 400 } }}>
            {attachment.original_filename}
          </Typography>
        </Stack>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, flex: 1, bgcolor: "#1e1e1e", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {loading ? (
          <Stack spacing={2} alignItems="center">
            <CircularProgress color="primary" />
            <Typography variant="caption" sx={{ color: "#aaa" }}>
              Decrittazione e caricamento documento in corso...
            </Typography>
          </Stack>
        ) : error ? (
          <Box sx={{ p: 3, maxWidth: 400 }}>
            <Alert severity="error">{error}</Alert>
          </Box>
        ) : objectUrl ? (
          isPdf ? (
            <iframe
              src={objectUrl}
              title={attachment.original_filename}
              width="100%"
              height="100%"
              style={{ border: "none" }}
            />
          ) : isImage ? (
            <Box
              component="img"
              src={objectUrl}
              alt={attachment.original_filename}
              sx={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
                p: 2,
              }}
            />
          ) : (
            <Typography sx={{ color: "#fff" }}>Anteprima non disponibile per questo tipo di file.</Typography>
          )
        ) : null}
      </DialogContent>

      <DialogActions sx={{ p: 2, borderTop: "1px solid", borderColor: "divider", bgcolor: "surfaceContainerLow" }}>
        <Button variant="outlined" onClick={onClose} sx={{ borderRadius: "10px" }}>
          Chiudi
        </Button>
        <Button
          variant="contained"
          startIcon={<DownloadRoundedIcon />}
          onClick={handleDownload}
          sx={{ borderRadius: "10px", fontWeight: 700 }}
        >
          Scarica Documento Originale
        </Button>
      </DialogActions>
    </Dialog>
  );
}
