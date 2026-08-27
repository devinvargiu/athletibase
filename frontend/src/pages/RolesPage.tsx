import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/EditOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import SwitchAccountRoundedIcon from "@mui/icons-material/SwitchAccountRounded";
import GppMaybeRoundedIcon from "@mui/icons-material/GppMaybeRounded";
import { Role } from "../api";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchRolesRequest,
  createRoleRequest,
  updateRoleRequest,
  deleteRoleRequest,
  resetSaveStatus,
} from "../store/slices/rolesSlice";
import PageHeader from "../components/ui/PageHeader";
import EmptyState from "../components/ui/EmptyState";
import LoadingBox from "../components/ui/LoadingBox";

// Defines which actions are valid per resource
const PERMISSION_MATRIX: { resource: string; actions: string[] }[] = [
  { resource: "members", actions: ["read", "create", "update", "delete"] },
  { resource: "payments", actions: ["read", "create", "update", "delete"] },
  { resource: "attachments", actions: ["read", "create", "delete"] },
  { resource: "users", actions: ["read", "create", "update", "delete"] },
  { resource: "roles", actions: ["read", "create", "delete"] },
  { resource: "logs", actions: ["read"] },
];

const SENSITIVE_PERMISSIONS = [
  "members:read",
  "members:create",
  "members:update",
  "members:delete",
  "payments:read",
  "payments:create",
  "payments:update",
  "payments:delete",
  "attachments:read",
  "attachments:create",
  "attachments:delete",
];

function PermissionsMatrix({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (perms: string[]) => void;
}) {
  const { t } = useTranslation();
  const allActions = ["read", "create", "update", "delete"];

  const toggle = (perm: string) => {
    onChange(selected.includes(perm) ? selected.filter((p) => p !== perm) : [...selected, perm]);
  };

  return (
    <Stack spacing={1.5}>
      <Box>
        <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 0.3 }}>
          {t("permissions.title")}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Specifica con precisione le operazioni consentite per ciascun ambito dell'applicazione.
        </Typography>
      </Box>

      <Table size="small" sx={{ border: "1px solid rgba(0,0,0,0.08)", borderRadius: "14px", overflow: "hidden" }}>
        <TableHead sx={{ bgcolor: "surfaceContainerLow" }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 800, width: "42%" }}>Ambito / Risorsa</TableCell>
            {allActions.map((a) => (
              <TableCell key={a} align="center" sx={{ fontWeight: 800 }}>
                {t(`permissions.actions.${a}` as any, { defaultValue: a.toUpperCase() })}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {PERMISSION_MATRIX.map(({ resource, actions }) => {
            const isSensitiveResource = ["members", "payments", "attachments"].includes(resource);
            const title = t(`permissions.resources.${resource}` as any, { defaultValue: resource });
            const desc = t(`permissions.resources.${resource}Desc` as any, { defaultValue: "" });

            return (
              <TableRow key={resource} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                <TableCell sx={{ py: 1.5 }}>
                  <Stack spacing={0.3}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" fontWeight={700}>
                        {title}
                      </Typography>
                      {isSensitiveResource && (
                        <Tooltip title="Questa risorsa contiene dati sensibili, sanitari (GDPR Art. 9) o contabili/finanziari">
                          <Chip
                            size="small"
                            label={t("permissions.sensitiveBadge", { defaultValue: "Dati Sensibili" })}
                            color="warning"
                            variant="outlined"
                            sx={{ height: 20, fontSize: "0.68rem", fontWeight: 700 }}
                          />
                        </Tooltip>
                      )}
                    </Stack>
                    {desc && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.35 }}>
                        {desc}
                      </Typography>
                    )}
                  </Stack>
                </TableCell>
                {allActions.map((action) => {
                  const perm = `${resource}:${action}`;
                  const available = actions.includes(action);
                  return (
                    <TableCell key={action} align="center">
                      {available ? (
                        <Checkbox
                          size="small"
                          checked={selected.includes(perm)}
                          onChange={() => toggle(perm)}
                          color="primary"
                        />
                      ) : (
                        <Typography color="text.disabled">—</Typography>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Stack>
  );
}

export default function RolesPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { items: roles, loading, error, saveStatus, saveError } = useAppSelector((s) => s.roles);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleName, setRoleName] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [canImpersonateRoleIds, setCanImpersonateRoleIds] = useState<number[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [localError, setLocalError] = useState("");

  // GDPR Legal Responsibility Dialog state
  const [showGdprDialog, setShowGdprDialog] = useState(false);
  const [gdprAcknowledged, setGdprAcknowledged] = useState(false);

  useEffect(() => {
    dispatch(fetchRolesRequest());
  }, [dispatch]);

  useEffect(() => {
    if (saveStatus === "saved") {
      dispatch(resetSaveStatus());
      setRoleName("");
      setPermissions([]);
      setCanImpersonateRoleIds([]);
      setEditingRole(null);
      setShowForm(false);
      setShowGdprDialog(false);
      setGdprAcknowledged(false);
    }
  }, [saveStatus, dispatch]);

  useEffect(() => {
    if (saveError) setLocalError(saveError);
  }, [saveError]);

  useEffect(() => {
    if (error) setLocalError(error.includes("assigned") ? t("roles.roleInUse") : error);
  }, [error, t]);

  const executeSave = () => {
    if (editingRole) {
      dispatch(
        updateRoleRequest({
          id: editingRole.id,
          payload: {
            name: roleName.trim(),
            permissions,
            can_impersonate_role_ids: canImpersonateRoleIds,
          },
        })
      );
    } else {
      dispatch(
        createRoleRequest({
          name: roleName.trim(),
          permissions,
          can_impersonate_role_ids: canImpersonateRoleIds,
        })
      );
    }
  };

  const handleSaveAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) return;
    setLocalError("");

    const hasSensitive = permissions.some((p) => SENSITIVE_PERMISSIONS.includes(p));
    if (hasSensitive) {
      setGdprAcknowledged(false);
      setShowGdprDialog(true);
    } else {
      executeSave();
    }
  };

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setRoleName(role.name);
    setPermissions(role.permissions || []);
    setCanImpersonateRoleIds(role.can_impersonate_role_ids || []);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (role: Role) => {
    if (!confirm(t("roles.deleteConfirm"))) return;
    setLocalError("");
    dispatch(deleteRoleRequest(role.id));
  };

  const handleToggleForm = () => {
    if (showForm) {
      setShowForm(false);
      setEditingRole(null);
      setRoleName("");
      setPermissions([]);
      setCanImpersonateRoleIds([]);
    } else {
      setShowForm(true);
      setEditingRole(null);
      setRoleName("");
      setPermissions([]);
      setCanImpersonateRoleIds([]);
    }
  };

  const otherCustomRoles = roles.filter(
    (r) => !r.is_system && r.name !== "superadmin" && (!editingRole || r.id !== editingRole.id)
  );

  const toggleImpersonateTarget = (targetId: number) => {
    setCanImpersonateRoleIds((prev) =>
      prev.includes(targetId) ? prev.filter((id) => id !== targetId) : [...prev, targetId]
    );
  };

  return (
    <>
      {localError && (
        <Alert severity="error" onClose={() => setLocalError("")} sx={{ mb: 2 }}>
          {localError}
        </Alert>
      )}

      <PageHeader
        title={t("roles.heading", { count: roles.length })}
        actions={
          <Button
            variant={showForm ? "outlined" : "contained"}
            startIcon={!showForm && <AddIcon />}
            onClick={handleToggleForm}
            sx={{ borderRadius: "9999px" }}
          >
            {showForm ? t("roles.form.cancel") : t("roles.newButton")}
          </Button>
        }
      />

      {showForm && (
        <Card sx={{ mb: 3, borderRadius: "20px", border: "1px solid rgba(0,0,0,0.06)", overflow: "hidden" }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Typography variant="h6" fontWeight={800} sx={{ mb: 2.5 }}>
              {editingRole ? `Modifica Ruolo: ${editingRole.name}` : "Crea Nuovo Ruolo"}
            </Typography>
            <form onSubmit={handleSaveAttempt}>
              <Stack spacing={3}>
                <TextField
                  label={t("roles.form.name")}
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  required
                  autoFocus
                  size="small"
                  fullWidth
                />

                <PermissionsMatrix selected={permissions} onChange={setPermissions} />

                {/* Impersonation Hierarchy Section */}
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: "16px",
                    bgcolor: "surfaceContainerLow",
                    border: "1px solid rgba(0,0,0,0.05)",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                    <SwitchAccountRoundedIcon color="warning" fontSize="small" />
                    <Typography variant="subtitle2" fontWeight={800}>
                      Gerarchia di Impersonificazione (Ruoli Subordinati)
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
                    Seleziona quali ruoli gli utenti appartenenti a questo ruolo hanno facoltà di impersonare.
                    Il ruolo <strong>Superadmin</strong> è categoricamente protetto e non può essere impersonato da nessuno.
                  </Typography>

                  {otherCustomRoles.length === 0 ? (
                    <Typography variant="caption" color="text.secondary" sx={{ fontStyle: "italic" }}>
                      Nessun altro ruolo disponibile per la gerarchia di impersonificazione.
                    </Typography>
                  ) : (
                    <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                      {otherCustomRoles.map((target) => {
                        const isChecked = canImpersonateRoleIds.includes(target.id);
                        return (
                          <Chip
                            key={target.id}
                            label={target.name}
                            clickable
                            color={isChecked ? "warning" : "default"}
                            variant={isChecked ? "filled" : "outlined"}
                            onClick={() => toggleImpersonateTarget(target.id)}
                            icon={isChecked ? <SwitchAccountRoundedIcon /> : undefined}
                            sx={{ fontWeight: 700, borderRadius: "10px", py: 2 }}
                          />
                        );
                      })}
                    </Stack>
                  )}
                </Box>

                <Stack direction="row" spacing={1.5} justifyContent="flex-end">
                  <Button variant="outlined" onClick={handleToggleForm} sx={{ borderRadius: "10px" }}>
                    {t("roles.form.cancel")}
                  </Button>
                  <Button type="submit" variant="contained" sx={{ borderRadius: "10px", fontWeight: 700 }}>
                    {editingRole ? "Salva Modifiche" : t("roles.form.add")}
                  </Button>
                </Stack>
              </Stack>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <LoadingBox />
      ) : roles.length === 0 ? (
        <EmptyState icon={<SecurityOutlinedIcon fontSize="inherit" />} title={t("roles.empty")} />
      ) : (
        <Card sx={{ borderRadius: "20px", overflow: "hidden", border: "1px solid rgba(0,0,0,0.06)" }}>
          <Table>
            <TableHead sx={{ bgcolor: "surfaceContainerLow" }}>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>{t("roles.columns.name")}</TableCell>
                <TableCell>{t("roles.columns.type")}</TableCell>
                <TableCell>{t("permissions.title")}</TableCell>
                <TableCell>Può Impersonare</TableCell>
                <TableCell align="right">Azioni</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {roles.map((r, i) => {
                const targetRoles = roles.filter((o) => (r.can_impersonate_role_ids || []).includes(o.id));
                return (
                  <TableRow key={r.id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{r.name}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={r.is_system ? t("roles.system") : t("roles.custom")}
                        color={r.is_system ? "default" : "primary"}
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      {r.is_system ? (
                        <Chip
                          size="small"
                          label="⭐ Accesso Completo"
                          sx={{ bgcolor: "primaryContainer", color: "onPrimaryContainer", fontWeight: 700 }}
                        />
                      ) : (
                        <PermissionChips permissions={r.permissions} />
                      )}
                    </TableCell>
                    <TableCell>
                      {r.name === "superadmin" ? (
                        <Tooltip title="I Superadmin possono impersonare qualsiasi utente con ruolo non-superadmin">
                          <Chip
                            size="small"
                            label="Tutti i ruoli non-admin"
                            color="warning"
                            variant="outlined"
                            sx={{ fontWeight: 700 }}
                          />
                        </Tooltip>
                      ) : targetRoles.length > 0 ? (
                        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                          {targetRoles.map((tRole) => (
                            <Chip
                              key={tRole.id}
                              size="small"
                              label={tRole.name}
                              color="warning"
                              variant="outlined"
                              sx={{ fontWeight: 600, fontSize: "0.72rem" }}
                            />
                          ))}
                        </Stack>
                      ) : (
                        <Typography variant="caption" color="text.disabled">
                          Nessuno
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        {!r.is_system && (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<EditIcon fontSize="small" />}
                            onClick={() => handleEdit(r)}
                            sx={{ borderRadius: "8px" }}
                          >
                            Modifica
                          </Button>
                        )}
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          disabled={r.is_system}
                          title={r.is_system ? t("roles.cannotDeleteSystem") : undefined}
                          onClick={() => handleDelete(r)}
                          sx={{ borderRadius: "8px" }}
                        >
                          {t("roles.deleteButton")}
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* GDPR Legal Responsibility & Sensitive Data Warning Modal */}
      <Dialog
        open={showGdprDialog}
        onClose={() => setShowGdprDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: "20px", p: 1 } }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1.5, color: "warning.dark", fontWeight: 800 }}>
          <GppMaybeRoundedIcon color="warning" fontSize="large" />
          Avviso di Responsabilità Legale & GDPR (Dati Sensibili)
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2.5, borderRadius: "12px", "& .MuiAlert-message": { fontWeight: 500 } }}>
            Stai configurando o modificando il ruolo <strong>"{roleName}"</strong> con permessi di accesso a <strong>Dati Sanitari Particolari</strong> (Certificati Medici, idoneità sportiva ai sensi dell'<strong>Art. 9 del GDPR</strong>) e/o <strong>Dati Finanziari</strong> (Ricevute di Pagamento e Quote).
          </Alert>

          <Typography variant="body2" sx={{ mb: 2, lineHeight: 1.6 }}>
            In qualità di Amministratore (<strong>Superadmin</strong>), sei legalmente responsabile della designazione dei soggetti incaricati al trattamento dei dati e dell'adozione di tutte le misure organizzative atte a prevenire:
          </Typography>

          <Box component="ul" sx={{ pl: 3, mb: 2.5, "& li": { mb: 0.5, fontSize: "0.875rem" } }}>
            <li>La perdita accidentale o la distruzione di dati sanitari e contabili;</li>
            <li>L'accesso non autorizzato o la divulgazione illecita a terzi estranei;</li>
            <li>L'utilizzo improprio dei documenti e certificati medici allegati.</li>
          </Box>

          <Box
            sx={{
              p: 2,
              borderRadius: "12px",
              bgcolor: "surfaceContainerLow",
              border: "1px solid rgba(0,0,0,0.08)",
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={gdprAcknowledged}
                  onChange={(e) => setGdprAcknowledged(e.target.checked)}
                  color="warning"
                />
              }
              label={
                <Typography variant="body2" fontWeight={700}>
                  Dichiaro di essere a conoscenza delle responsabilità legali e confermo l'assegnazione di questi privilegi sensibili a questo ruolo.
                </Typography>
              }
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setShowGdprDialog(false)} variant="outlined" sx={{ borderRadius: "10px" }}>
            Annulla
          </Button>
          <Button
            onClick={() => {
              setShowGdprDialog(false);
              executeSave();
            }}
            variant="contained"
            color="warning"
            disabled={!gdprAcknowledged}
            sx={{ borderRadius: "10px", fontWeight: 700 }}
          >
            Conferma e Salva Ruolo
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function PermissionChips({ permissions }: { permissions: string[] }) {
  const { t } = useTranslation();
  if (!permissions.length) return <Typography color="text.disabled">—</Typography>;

  const grouped: Record<string, string[]> = {};
  permissions.forEach((p) => {
    const [res, act] = p.split(":");
    if (!grouped[res]) grouped[res] = [];
    grouped[res].push(act);
  });

  return (
    <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.5}>
      {Object.entries(grouped).map(([res, acts]) => (
        <Chip
          key={res}
          size="small"
          variant="outlined"
          label={`${t(`permissions.resources.${res}` as any, { defaultValue: res.toUpperCase() })}: ${acts
            .map((a) => t(`permissions.actions.${a}` as any, { defaultValue: a.toUpperCase() }))
            .join(", ")}`}
          sx={{ fontSize: "0.72rem", fontWeight: 600 }}
        />
      ))}
    </Stack>
  );
}
