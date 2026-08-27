import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import DialogContentText from "@mui/material/DialogContentText";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AddIcon from "@mui/icons-material/Add";
import SwitchAccountRoundedIcon from "@mui/icons-material/SwitchAccountRounded";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import { UserOut, UserCreate, UserUpdate, Role, impersonateUser, getApiError } from "../api";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchUsersRequest,
  createUserRequest,
  updateUserRequest,
  deleteUserRequest,
  resetSaveStatus,
} from "../store/slices/usersSlice";
import { useAuth } from "../contexts/AuthContext";
import { PASSWORD_RULES, isPasswordValid } from "../utils/passwordValidation";
import PageHeader from "../components/ui/PageHeader";
import EmptyState from "../components/ui/EmptyState";
import LoadingBox from "../components/ui/LoadingBox";
import UserDetailPage from "./UserDetailPage";

const DEFAULT_ADMIN = "admin@admin.it";

type UsersSubView = "list" | "form" | "detail";

export default function UsersPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user: currentUser, startImpersonation } = useAuth();
  const { users, roles, loading, error, saveStatus, saveError } = useAppSelector((s) => s.users);
  const [subView, setSubView] = useState<UsersSubView>("list");
  const [selected, setSelected] = useState<UserOut | null>(null);
  const [localError, setLocalError] = useState("");
  const [targetToImpersonate, setTargetToImpersonate] = useState<UserOut | null>(null);
  const [impersonatingLoading, setImpersonatingLoading] = useState(false);

  useEffect(() => {
    dispatch(resetSaveStatus());
    dispatch(fetchUsersRequest());
  }, [dispatch]);

  useEffect(() => {
    if (saveStatus === "saved") {
      dispatch(resetSaveStatus());
      setSubView("list");
      setSelected(null);
    }
  }, [saveStatus, dispatch]);

  useEffect(() => {
    if (saveError) setLocalError(saveError);
  }, [saveError]);

  useEffect(() => {
    if (error) setLocalError(error);
  }, [error]);

  const handleSubmit = (payload: UserCreate | UserUpdate, id?: number) => {
    setLocalError("");
    if (id !== undefined) dispatch(updateUserRequest({ id, payload: payload as UserUpdate }));
    else dispatch(createUserRequest(payload as UserCreate));
  };

  const handleDelete = (user: UserOut) => {
    if (!confirm(t("users.deleteConfirm"))) return;
    dispatch(deleteUserRequest(user.id));
  };

  const canImpersonate = (target: UserOut): boolean => {
    if (!currentUser || currentUser.isImpersonated) return false;
    if (currentUser.email === target.email) return false;
    if (!target.is_active) return false;
    if (target.role.name === "superadmin") return false;
    if (currentUser.role === "superadmin") return true;
    const currentRoleObj = roles.find((r) => r.name === currentUser.role);
    return (currentRoleObj?.can_impersonate_role_ids || []).includes(target.role.id);
  };

  const confirmImpersonation = async () => {
    if (!targetToImpersonate) return;
    setImpersonatingLoading(true);
    try {
      const res = await impersonateUser(targetToImpersonate.id);
      startImpersonation(res.access_token);
      setTargetToImpersonate(null);
      navigate("/dashboard");
    } catch (err) {
      setLocalError(getApiError(err));
      setTargetToImpersonate(null);
    } finally {
      setImpersonatingLoading(false);
    }
  };

  const openDetail = (u: UserOut) => { setSelected(u); setSubView("detail"); };
  const openEdit = (u: UserOut) => { setSelected(u); setSubView("form"); };
  const openNew = () => { setSelected(null); setSubView("form"); };
  const backToList = () => { setSelected(null); setSubView("list"); };

  return (
    <>
      {localError && (
        <Alert severity="error" onClose={() => setLocalError("")} sx={{ mb: 2 }}>
          {localError}
        </Alert>
      )}

      {subView === "list" && (
        <UsersTable
          users={users}
          loading={loading}
          onView={openDetail}
          onEdit={openEdit}
          onDelete={handleDelete}
          onNew={openNew}
          onImpersonate={(u) => setTargetToImpersonate(u)}
          canImpersonate={canImpersonate}
        />
      )}

      {subView === "form" && (
        <UserForm editing={selected} roles={roles} onSubmit={handleSubmit} onCancel={backToList} />
      )}

      {subView === "detail" && selected && (
        <UserDetailPage
          user={selected}
          onBack={backToList}
          onEdit={openEdit}
          onImpersonate={() => setTargetToImpersonate(selected)}
          canImpersonate={canImpersonate(selected)}
        />
      )}

      {/* Confirmation Modal for User Impersonation */}
      <Dialog
        open={!!targetToImpersonate}
        onClose={() => !impersonatingLoading && setTargetToImpersonate(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: "20px", p: 1 } }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1.5, fontWeight: 800 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: "12px",
              bgcolor: "warning.light",
              color: "warning.dark",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <SwitchAccountRoundedIcon />
          </Box>
          Impersonifica Utente
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: "text.primary", mb: 2 }}>
            Stai per accedere al sistema impersonando:
          </DialogContentText>
          <Box
            sx={{
              p: 2,
              borderRadius: "14px",
              bgcolor: "surfaceContainerLow",
              border: "1px solid rgba(0,0,0,0.06)",
              mb: 2,
            }}
          >
            <Typography variant="subtitle1" fontWeight={700}>
              {targetToImpersonate?.email}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ruolo assegnato: <strong>{targetToImpersonate?.role.name}</strong>
            </Typography>
          </Box>
          <Alert severity="info" sx={{ borderRadius: "12px" }}>
            Durante l'impersonificazione opererai con i permessi specifici di questo utente. In qualsiasi momento
            potrai terminare la sessione e tornare al tuo account con il banner in alto.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setTargetToImpersonate(null)}
            disabled={impersonatingLoading}
            sx={{ borderRadius: "10px" }}
          >
            Annulla
          </Button>
          <Button
            variant="contained"
            color="warning"
            onClick={confirmImpersonation}
            disabled={impersonatingLoading}
            startIcon={impersonatingLoading ? <CircularProgress size={16} color="inherit" /> : <SwitchAccountRoundedIcon />}
            sx={{ borderRadius: "10px", fontWeight: 700 }}
          >
            {impersonatingLoading ? "Impersonificazione..." : "Conferma e Accedi"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

// --- Table ---

function UsersTable({
  users,
  loading,
  onView,
  onEdit,
  onDelete,
  onNew,
  onImpersonate,
  canImpersonate,
}: {
  users: UserOut[];
  loading: boolean;
  onView: (u: UserOut) => void;
  onEdit: (u: UserOut) => void;
  onDelete: (u: UserOut) => void;
  onNew: () => void;
  onImpersonate: (u: UserOut) => void;
  canImpersonate: (u: UserOut) => boolean;
}) {
  const { t } = useTranslation();
  const isEmpty = !loading && users.length === 0;
  const hasItems = !loading && users.length > 0;
  return (
    <>
      <PageHeader
        title={t("users.heading", { count: users.length })}
        actions={
          hasItems && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={onNew} sx={{ borderRadius: "9999px" }}>
              {t("users.newButton")}
            </Button>
          )
        }
      />
      {loading ? (
        <LoadingBox />
      ) : isEmpty ? (
        <EmptyState
          icon={<PeopleOutlineIcon fontSize="inherit" />}
          title={t("users.empty")}
          primaryActionLabel={t("users.newButton")}
          onPrimaryAction={onNew}
        />
      ) : (
        <Card sx={{ borderRadius: "20px", overflow: "hidden", border: "1px solid rgba(0,0,0,0.06)" }}>
          <Table>
            <TableHead sx={{ bgcolor: "surfaceContainerLow" }}>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>{t("users.columns.email")}</TableCell>
                <TableCell>{t("users.columns.role")}</TableCell>
                <TableCell>{t("users.columns.active")}</TableCell>
                <TableCell>{t("users.columns.createdAt")}</TableCell>
                <TableCell align="right">Azioni</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u, i) => (
                <TableRow key={u.id} hover>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{u.email}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={u.role.name}
                      color={u.role.is_system ? "default" : "primary"}
                      sx={{ fontWeight: 700 }}
                    />
                  </TableCell>
                  <TableCell>
                    {u.is_active ? <CheckCircleIcon fontSize="small" color="success" /> : <CancelIcon fontSize="small" color="error" />}
                  </TableCell>
                  <TableCell>{new Date(u.created_at).toLocaleDateString()}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      {canImpersonate(u) && (
                        <Tooltip title="Impersona questo utente">
                          <Button
                            size="small"
                            variant="outlined"
                            color="warning"
                            startIcon={<SwitchAccountRoundedIcon fontSize="small" />}
                            onClick={() => onImpersonate(u)}
                            sx={{ borderRadius: "10px", fontWeight: 700 }}
                          >
                            Impersona
                          </Button>
                        </Tooltip>
                      )}
                      <Button size="small" variant="outlined" onClick={() => onView(u)} sx={{ borderRadius: "10px" }}>
                        {t("users.viewButton")}
                      </Button>
                      <Button size="small" variant="outlined" onClick={() => onEdit(u)} sx={{ borderRadius: "10px" }}>
                        {t("users.editButton")}
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        disabled={u.email === DEFAULT_ADMIN}
                        onClick={() => onDelete(u)}
                        sx={{ borderRadius: "10px" }}
                      >
                        {t("users.deleteButton")}
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  );
}

// --- Form ---

function UserForm({
  editing,
  roles,
  onSubmit,
  onCancel,
}: {
  editing: UserOut | null;
  roles: Role[];
  onSubmit: (d: UserCreate | UserUpdate, id?: number) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [email, setEmail] = useState(editing?.email ?? "");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState<number | "">(editing?.role.id ?? (roles[0]?.id ?? ""));
  const [isActive, setIsActive] = useState(editing?.is_active ?? true);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const isEditingAdmin = editing?.email === DEFAULT_ADMIN;
  const isFormValid =
    email.trim() !== "" &&
    roleId !== "" &&
    (editing ? (password === "" || isPasswordValid(password)) : isPasswordValid(password));

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    if (editing) {
      const payload: UserUpdate = { email, role_id: Number(roleId), is_active: isActive };
      if (password) payload.password = password;
      onSubmit(payload, editing.id);
    } else {
      onSubmit({ email, password, role_id: Number(roleId) });
    }
  };

  return (
    <Card sx={{ maxWidth: 520, mx: "auto", p: 1, borderRadius: "20px" }}>
      <CardContent>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2.5 }}>
          {editing ? t("users.editHeading") : t("users.newHeading")}
        </Typography>
        <Box component="form" onSubmit={handleFormSubmit}>
          <Stack spacing={2.5}>
            <TextField
              label={t("users.form.email")}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              disabled={isEditingAdmin}
            />

            <TextField
              label={editing ? t("users.form.passwordOptional") : t("users.form.password")}
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setPasswordTouched(true);
              }}
              required={!editing}
              fullWidth
              error={passwordTouched && password !== "" && !isPasswordValid(password)}
            />

            {((!editing && passwordTouched) || (editing && password !== "")) && (
              <Box sx={{ bgcolor: "surfaceContainerLow", p: 1.5, borderRadius: "12px" }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" mb={0.5}>
                  {t("passwordRules.title")}
                </Typography>
                {PASSWORD_RULES.map((rule) => {
                  const passed = rule.test(password);
                  return (
                    <Box key={rule.key} sx={{ display: "flex", alignItems: "center", gap: 0.75, my: 0.25 }}>
                      <Box
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          bgcolor: passed ? "success.main" : "text.disabled",
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{ color: passed ? "success.main" : "text.secondary", fontSize: "0.72rem" }}
                      >
                        {t(`passwordRules.${rule.key}` as any)}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            )}

            <FormControl fullWidth required disabled={isEditingAdmin}>
              <InputLabel id="role-select-label">{t("users.form.role")}</InputLabel>
              <Select
                labelId="role-select-label"
                label={t("users.form.role")}
                value={roleId}
                onChange={(e) => setRoleId(Number(e.target.value))}
              >
                {roles.map((r) => (
                  <MenuItem key={r.id} value={r.id}>
                    {r.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {editing && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    disabled={isEditingAdmin}
                  />
                }
                label={t("users.form.isActive")}
              />
            )}

            <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ pt: 1 }}>
              <Button onClick={onCancel}>{t("users.cancelButton")}</Button>
              <Button type="submit" variant="contained" disabled={!isFormValid}>
                {editing ? t("users.saveButton") : t("users.createButton")}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
