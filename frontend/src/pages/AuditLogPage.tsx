import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Typography from "@mui/material/Typography";
import DownloadIcon from "@mui/icons-material/Download";
import { AuditLog } from "../api";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchAuditRequest } from "../store/slices/auditSlice";
import { useDateFormat } from "../hooks/useDateFormat";
import PageHeader from "../components/ui/PageHeader";

const ACTION_COLORS: Record<string, "success" | "info" | "error" | "default"> = {
  CREATE: "success",
  UPDATE: "info",
  DELETE: "error",
};

function exportCsv(logs: AuditLog[]) {
  const header = ["ID", "Timestamp", "User", "Action", "Resource Type", "Resource Label", "Resource ID"];
  const rows = logs.map((l) => [
    l.id,
    l.timestamp,
    l.user_email,
    l.action,
    l.resource_type,
    l.resource_label ?? "",
    l.resource_id ?? "",
  ]);
  const csv = [header, ...rows]
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AuditLogPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { items: logs, loading, error } = useAppSelector((s) => s.audit);
  const { formatDateTime } = useDateFormat();

  const [filterAction, setFilterAction] = useState("");
  const [filterResource, setFilterResource] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchAuditRequest());
  }, [dispatch]);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (filterAction && l.action !== filterAction) return false;
      if (filterResource && l.resource_type !== filterResource) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!l.user_email.toLowerCase().includes(q) && !(l.resource_label ?? "").toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [logs, filterAction, filterResource, search]);

  const actionLabel = (a: string) => t(`auditLog.actions.${a}` as any, { defaultValue: a });
  const resourceTypeLabel = (rt: string) => t(`auditLog.resourceTypes.${rt}` as any, { defaultValue: rt });

  return (
    <>
      <PageHeader
        title={t("auditLog.heading", { count: filtered.length })}
        actions={
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => exportCsv(filtered)}>
            {t("auditLog.exportCsv")}
          </Button>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box sx={{ display: "flex", gap: 1.5, mb: 2, flexWrap: "wrap" }}>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <Select value={filterAction} onChange={(e) => setFilterAction(e.target.value)} displayEmpty>
            <MenuItem value="">{t("auditLog.filters.allActions")}</MenuItem>
            {["CREATE", "UPDATE", "DELETE"].map((a) => (
              <MenuItem key={a} value={a}>{actionLabel(a)}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <Select value={filterResource} onChange={(e) => setFilterResource(e.target.value)} displayEmpty>
            <MenuItem value="">{t("auditLog.filters.allResources")}</MenuItem>
            {["member", "user", "role"].map((rt) => (
              <MenuItem key={rt} value={rt}>{resourceTypeLabel(rt)}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          size="small"
          placeholder={t("auditLog.filters.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 200 }}
        />
      </Box>

      <Card>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t("auditLog.columns.timestamp")}</TableCell>
              <TableCell>{t("auditLog.columns.user")}</TableCell>
              <TableCell>{t("auditLog.columns.action")}</TableCell>
              <TableCell>{t("auditLog.columns.resourceType")}</TableCell>
              <TableCell>{t("auditLog.columns.resourceLabel")}</TableCell>
              <TableCell align="center">{t("auditLog.columns.resourceId")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && logs.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center">…</TableCell></TableRow>
            )}
            {!loading && filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography color="text.disabled" sx={{ py: 3 }}>{t("auditLog.empty")}</Typography>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((log) => (
                <TableRow key={log.id} hover>
                  <TableCell sx={{ fontFamily: "monospace", fontSize: 12 }}>{formatDateTime(log.timestamp)}</TableCell>
                  <TableCell>{log.user_email}</TableCell>
                  <TableCell>
                    <Chip size="small" label={actionLabel(log.action)} color={ACTION_COLORS[log.action] ?? "default"} sx={{ color: "#fff" }} />
                  </TableCell>
                  <TableCell>{resourceTypeLabel(log.resource_type)}</TableCell>
                  <TableCell>{log.resource_label ?? "—"}</TableCell>
                  <TableCell align="center">
                    {log.resource_id != null ? (
                      <Typography sx={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, color: "primary.main" }}>
                        #{String(log.resource_id).padStart(4, "0")}
                      </Typography>
                    ) : "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
