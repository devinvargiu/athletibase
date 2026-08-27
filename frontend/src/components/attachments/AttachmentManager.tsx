import { useEffect, useState, useRef } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from "@mui/material/Tooltip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PictureAsPdfRoundedIcon from "@mui/icons-material/PictureAsPdfRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import InsertDriveFileRoundedIcon from "@mui/icons-material/InsertDriveFileRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import SecurityRoundedIcon from "@mui/icons-material/SecurityRounded";
import { Attachment, uploadAttachment, getEntityAttachments, deleteAttachment, fetchAttachmentBlob } from "../../api";
import DocumentPreviewModal from "./DocumentPreviewModal";

interface Props {
  entityType: "member" | "payment";
  entityId: number;
  category?: "medical_certificate" | "payment_receipt" | "id_card" | "general";
  title?: string;
  allowUpload?: boolean;
  onUploaded?: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

const CATEGORY_LABELS: Record<string, { label: string; color: "primary" | "secondary" | "success" | "warning" | "default" }> = {
  medical_certificate: { label: "Certificato Medico", color: "warning" },
  payment_receipt: { label: "Ricevuta Quota", color: "success" },
  id_card: { label: "Documento Identità", color: "primary" },
  general: { label: "Allegato Generale", color: "default" },
};

export default function AttachmentManager({
  entityType,
  entityId,
  category = "general",
  title,
  allowUpload = true,
  onUploaded,
}: Props) {
  const [items, setItems] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadAttachments = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getEntityAttachments(entityType, entityId);
      setItems(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setItems([]);
      setError(e.response?.data?.detail || e.message || "Errore nel caricamento degli allegati");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (entityId) {
      loadAttachments();
    }
  }, [entityType, entityId]);

  const handleFileSelect = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setError("Il file selezionato supera la dimensione massima consentita di 10 MB");
      return;
    }
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["pdf", "jpg", "jpeg", "png", "webp"].includes(ext || "")) {
      setError("Formato non consentito. Sono ammessi esclusivamente documenti PDF, JPG, PNG e WEBP");
      return;
    }
    setError("");
    setSelectedFile(file);
  };

  const handleUploadSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedFile) return;

    try {
      setUploading(true);
      setError("");
      const formData = new FormData();
      formData.append("entity_type", entityType);
      formData.append("entity_id", String(entityId));
      formData.append("category", category);
      if (description.trim()) {
        formData.append("description", description.trim());
      }
      formData.append("file", selectedFile);

      await uploadAttachment(formData);
      setSelectedFile(null);
      setDescription("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      await loadAttachments();
      if (onUploaded) onUploaded();
    } catch (e: any) {
      setError(e.response?.data?.detail || e.message || "Errore durante il caricamento del file");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (att: Attachment) => {
    if (!confirm(`Sei sicuro di voler eliminare definitivamente l'allegato "${att.original_filename}"?`)) return;
    try {
      await deleteAttachment(att.id);
      await loadAttachments();
    } catch (e: any) {
      alert("Errore durante l'eliminazione: " + (e.response?.data?.detail || e.message));
    }
  };

  const handleDownloadDirect = async (att: Attachment) => {
    try {
      const { blob } = await fetchAttachmentBlob(att.id, "download");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = att.original_filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert("Errore durante il download: " + e.message);
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      {title && (
        <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1.5 }}>
          {title}
        </Typography>
      )}
      {/* Encryption security banner */}
      <Box
        sx={{
          mb: 2,
          p: 1.5,
          borderRadius: "12px",
          bgcolor: "surfaceContainerLow",
          border: "1px solid rgba(0,0,0,0.06)",
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <SecurityRoundedIcon color="success" fontSize="small" />
        <Typography variant="caption" color="text.secondary">
          <strong>Archiviazione Protetta</strong>: Gli allegati sono crittografati a riposo tramite <strong>AES-256-GCM</strong> e accessibili esclusivamente a personale autorizzato.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError("")} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Upload Dropzone */}
      {allowUpload && (
        <Card
          variant="outlined"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              handleFileSelect(e.dataTransfer.files[0]);
            }
          }}
          sx={{
            mb: 2.5,
            p: 2.5,
            borderRadius: "16px",
            border: "2px dashed",
            borderColor: isDragOver ? "primary.main" : "divider",
            bgcolor: isDragOver ? "action.hover" : "background.paper",
            textAlign: "center",
            transition: "all 0.2s ease",
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            style={{ display: "none" }}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
          />

          {!selectedFile ? (
            <Stack spacing={1} alignItems="center">
              <CloudUploadRoundedIcon sx={{ fontSize: 40, color: "primary.main", opacity: 0.8 }} />
              <Typography variant="body2" fontWeight={700}>
                Trascina qui il file oppure{" "}
                <Button
                  size="small"
                  onClick={() => fileInputRef.current?.click()}
                  sx={{ textTransform: "none", fontWeight: 800 }}
                >
                  Sfoglia dal dispositivo
                </Button>
              </Typography>
              <Typography variant="caption" color="text.disabled">
                Formati supportati: PDF, JPG, PNG, WEBP — Dimensione massima: 10 MB
              </Typography>
            </Stack>
          ) : (
            <Stack spacing={2} alignItems="center">
              <Stack direction="row" spacing={1} alignItems="center">
                {selectedFile.type.includes("pdf") ? (
                  <PictureAsPdfRoundedIcon color="error" />
                ) : (
                  <ImageRoundedIcon color="primary" />
                )}
                <Typography variant="body2" fontWeight={700}>
                  {selectedFile.name} ({formatBytes(selectedFile.size)})
                </Typography>
              </Stack>

              <TextField
                size="small"
                fullWidth
                placeholder="Note o descrizione del documento (opzionale)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                sx={{ maxWidth: 450 }}
              />

              <Stack direction="row" spacing={1.5}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  sx={{ borderRadius: "8px" }}
                >
                  Annulla
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disabled={uploading}
                  onClick={() => handleUploadSubmit()}
                  startIcon={uploading ? <CircularProgress size={16} color="inherit" /> : <LockOutlinedIcon />}
                  sx={{ borderRadius: "8px", fontWeight: 700 }}
                >
                  {uploading ? "Crittografia in corso..." : "Carica e Cifra Documento"}
                </Button>
              </Stack>
            </Stack>
          )}
        </Card>
      )}

      {/* Attachments List */}
      {loading ? (
        <Box sx={{ py: 3, textAlign: "center" }}>
          <CircularProgress size={28} />
        </Box>
      ) : !Array.isArray(items) || items.length === 0 ? (
        <Box sx={{ py: 2.5, textAlign: "center", bgcolor: "surfaceContainerLow", borderRadius: "12px" }}>
          <Typography variant="caption" color="text.secondary">
            Nessun documento o certificato allegato presente.
          </Typography>
        </Box>
      ) : (
        <Card sx={{ borderRadius: "14px", border: "1px solid rgba(0,0,0,0.06)", overflow: "hidden" }}>
          <Table size="small">
            <TableBody>
              {items.map((att) => {
                const isPdf = Boolean(att.content_type?.includes("pdf"));
                const isImg = Boolean(att.content_type?.startsWith("image/"));
                const catInfo = (att.category && CATEGORY_LABELS[att.category]) || CATEGORY_LABELS.general;

                return (
                  <TableRow key={att.id} hover>
                    <TableCell sx={{ width: 44, pr: 0 }}>
                      {isPdf ? (
                        <PictureAsPdfRoundedIcon color="error" />
                      ) : isImg ? (
                        <ImageRoundedIcon color="primary" />
                      ) : (
                        <InsertDriveFileRoundedIcon color="action" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700}>
                        {att.original_filename}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.3 }}>
                        <Chip
                          size="small"
                          label={catInfo.label}
                          color={catInfo.color}
                          variant="outlined"
                          sx={{ fontSize: "0.68rem", height: 20, fontWeight: 700 }}
                        />
                        <Typography variant="caption" color="text.disabled">
                          {formatBytes(att.file_size_bytes)} · {new Date(att.created_at).toLocaleDateString("it-IT")}
                        </Typography>
                      </Stack>
                      {att.description && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.3 }}>
                          {att.description}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      <Tooltip title="Visualizza Anteprima Protetta">
                        <IconButton size="small" color="primary" onClick={() => setPreviewAttachment(att)}>
                          <VisibilityRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Scarica Documento">
                        <IconButton size="small" onClick={() => handleDownloadDirect(att)}>
                          <DownloadRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Elimina Allegato">
                        <IconButton size="small" color="error" onClick={() => handleDelete(att)}>
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Preview Modal */}
      <DocumentPreviewModal
        attachment={previewAttachment}
        open={Boolean(previewAttachment)}
        onClose={() => setPreviewAttachment(null)}
      />
    </Box>
  );
}
