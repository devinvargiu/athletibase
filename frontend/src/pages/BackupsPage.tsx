import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import BackupRoundedIcon from "@mui/icons-material/BackupRounded";
import CloudDownloadRoundedIcon from "@mui/icons-material/CloudDownloadRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import RestoreRoundedIcon from "@mui/icons-material/RestoreRounded";
import StorageRoundedIcon from "@mui/icons-material/StorageRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";

import { BackupItem, getBackups, createBackup, deleteBackup, restoreBackup, getBackupDownloadUrl } from "../api";
import PageHeader from "../components/ui/PageHeader";
import EmptyState from "../components/ui/EmptyState";
import LoadingBox from "../components/ui/LoadingBox";
import { formatDateTime, DateFormat, TimeFormat } from "../utils/dateFormat";
import { useAppSelector } from "../store/hooks";

function formatBytes(bytes?: number | null): string {
  if (!bytes || isNaN(bytes) || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function BackupsPage() {
  const { t } = useTranslation();
  const preferences = useAppSelector((state) => state.preferences);
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Snackbar feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastSeverity, setToastSeverity] = useState<"success" | "error">("success");

  // Restore Dialog state
  const [restoreTarget, setRestoreTarget] = useState<string | null>(null);
  const [restoreOpen, setRestoreOpen] = useState(false);

  // Delete Dialog state
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const loadBackups = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getBackups();
      setBackups(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.response?.data?.detail || err.message || "Errore nel caricamento dei backup");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBackups();
  }, []);

  const handleCreate = async () => {
    try {
      setActionLoading(true);
      await createBackup();
      setToastMessage(t("backups.created"));
      setToastSeverity("success");
      await loadBackups();
    } catch (err: any) {
      setToastMessage(err?.response?.data?.detail || err.message || "Errore creazione backup");
      setToastSeverity("error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setActionLoading(true);
      await deleteBackup(deleteTarget);
      setToastMessage(t("backups.deleteSuccess"));
      setToastSeverity("success");
      setDeleteOpen(false);
      setDeleteTarget(null);
      await loadBackups();
    } catch (err: any) {
      setToastMessage(err?.response?.data?.detail || err.message || "Errore eliminazione backup");
      setToastSeverity("error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!restoreTarget) return;
    try {
      setActionLoading(true);
      await restoreBackup(restoreTarget);
      setToastMessage(t("backups.restoreSuccess"));
      setToastSeverity("success");
      setRestoreOpen(false);
      setRestoreTarget(null);
      await loadBackups();
    } catch (err: any) {
      setToastMessage(err?.response?.data?.detail || err.message || "Errore ripristino backup");
      setToastSeverity("error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownload = (filename: string) => {
    const url = getBackupDownloadUrl(filename);
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Download fallito");
        return res.blob();
      })
      .then((blob) => {
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
      })
      .catch((err) => {
        setToastMessage(err.message || "Errore download");
        setToastSeverity("error");
      });
  };

  return (
    <>
      <PageHeader
        title={t("backups.title")}
        subtitle={t("backups.subtitle")}
        actions={
          <Button
            variant="contained"
            color="primary"
            startIcon={actionLoading ? undefined : <AddRoundedIcon />}
            onClick={handleCreate}
            disabled={actionLoading || loading}
          >
            {actionLoading ? t("backups.creating") : t("backups.createButton")}
          </Button>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <LoadingBox />
      ) : !backups || backups.length === 0 ? (
        <EmptyState
          icon={<StorageRoundedIcon fontSize="inherit" />}
          title={t("backups.empty")}
          primaryActionLabel={t("backups.createButton")}
          onPrimaryAction={handleCreate}
        />
      ) : (
        <Card sx={{ borderRadius: "24px", overflow: "hidden" }}>
          <Table>
            <TableHead sx={{ bgcolor: "surfaceContainerLow" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, py: 2 }}>{t("backups.columns.filename")}</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 2 }}>{t("backups.columns.createdAt")}</TableCell>
                <TableCell sx={{ fontWeight: 700, py: 2 }}>{t("backups.columns.size")}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, py: 2 }}>
                  Azioni
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {backups.map((item) => (
                <TableRow
                  key={item.filename}
                  sx={{
                    "&:hover": { bgcolor: "surfaceContainerLowest" },
                    transition: "background-color 0.15s ease",
                  }}
                >
                  <TableCell sx={{ py: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: "12px",
                          bgcolor: "secondaryContainer",
                          color: "secondary.main",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <BackupRoundedIcon sx={{ fontSize: 20 }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: "monospace" }}>
                          {item.filename}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          PostgreSQL Dump (GZIP)
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 2 }}>
                    <Typography variant="body2">
                      {item.created_at
                        ? formatDateTime(
                            item.created_at,
                            (preferences.prefs?.date_format as DateFormat) || "DD/MM/YYYY",
                            (preferences.prefs?.time_format as TimeFormat) || "24h"
                          )
                        : "—"}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      {formatBytes(item.size_bytes)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ py: 2 }}>
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Tooltip title={t("backups.downloadButton")}>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleDownload(item.filename)}
                          sx={{ bgcolor: "primaryContainer", "&:hover": { bgcolor: "primary.light", color: "#fff" } }}
                        >
                          <CloudDownloadRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title={t("backups.restoreButton")}>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<RestoreRoundedIcon fontSize="small" />}
                          onClick={() => {
                            setRestoreTarget(item.filename);
                            setRestoreOpen(true);
                          }}
                          sx={{
                            borderRadius: "9999px",
                            px: 1.8,
                            bgcolor: "#fef3c7",
                            color: "#92400e",
                            boxShadow: "none",
                            "&:hover": { bgcolor: "#fde68a", boxShadow: "none" },
                          }}
                        >
                          {t("backups.restoreButton")}
                        </Button>
                      </Tooltip>

                      <Tooltip title={t("backups.deleteButton")}>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => {
                            setDeleteTarget(item.filename);
                            setDeleteOpen(true);
                          }}
                          sx={{ "&:hover": { bgcolor: "#ffe4e6" } }}
                        >
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Restore Confirmation Dialog */}
      <Dialog
        open={restoreOpen}
        onClose={() => !actionLoading && setRestoreOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: "28px", p: 1 } }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1.5, pb: 1 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "14px",
              bgcolor: "#fef3c7",
              color: "#d97706",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <WarningAmberRoundedIcon sx={{ fontSize: 26 }} />
          </Box>
          <Box>
            <Typography variant="h2" sx={{ fontSize: "1.25rem", fontWeight: 700 }}>
              {t("backups.restoreTitle")}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {restoreTarget}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Alert severity="warning" variant="outlined" sx={{ borderRadius: "16px", mb: 2 }}>
            {t("backups.restoreWarning")}
          </Alert>
          <Typography variant="body2" color="text.secondary">
            {t("backups.restoreConfirmPrompt")}: <strong>{restoreTarget}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setRestoreOpen(false)}
            disabled={actionLoading}
          >
            Annulla
          </Button>
          <Button
            variant="contained"
            color="warning"
            onClick={handleConfirmRestore}
            disabled={actionLoading}
            startIcon={actionLoading ? undefined : <RestoreRoundedIcon />}
          >
            {actionLoading ? t("backups.restoring") : t("backups.restoreConfirm")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteOpen}
        onClose={() => !actionLoading && setDeleteOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "28px", p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Elimina Backup</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {t("backups.deleteConfirm")}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, mt: 1, fontFamily: "monospace" }}>
            {deleteTarget}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setDeleteOpen(false)}
            disabled={actionLoading}
          >
            Annulla
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={actionLoading}
          >
            {t("backups.deleteButton")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Feedback Snackbar */}
      <Snackbar
        open={!!toastMessage}
        autoHideDuration={4000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setToastMessage(null)}
          severity={toastSeverity}
          variant="filled"
          sx={{ borderRadius: "16px" }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </>
  );
}
