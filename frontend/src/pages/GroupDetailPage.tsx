import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchGroupsRequest, fetchGroupMembersRequest } from "../store/slices/groupsSlice";
import { useAuth, hasPermission } from "../contexts/AuthContext";
import { useDateFormat } from "../hooks/useDateFormat";

export default function GroupDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const groupId = Number(id);
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { formatDate } = useDateFormat();

  const groups = useAppSelector((s) => s.groups.items);
  const loading = useAppSelector((s) => s.groups.loading);
  const groupMembers = useAppSelector((s) => s.groups.groupMembers);
  const membersLoading = useAppSelector((s) => s.groups.membersLoading);

  const group = groups.find((g) => g.id === groupId);

  useEffect(() => {
    if (groups.length === 0) dispatch(fetchGroupsRequest());
    dispatch(fetchGroupMembersRequest(groupId));
  }, [dispatch, groupId]); // eslint-disable-line react-hooks/exhaustive-deps

  const canEdit = hasPermission(user, "members", "update");

  if (loading && !group) return <Typography color="text.secondary">…</Typography>;
  if (!group) return <Typography color="error">Gruppo non trovato.</Typography>;

  return (
    <>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/groups")} sx={{ mb: 2 }}>
        {t("groups.detail.back")}
      </Button>

      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 0.5, flexWrap: "wrap" }}>
        <Box sx={{ width: 16, height: 16, borderRadius: "50%", bgcolor: group.color, flexShrink: 0 }} />
        <Typography variant="h1">{group.name}</Typography>
        {canEdit && (
          <Button size="small" variant="outlined" onClick={() => navigate(`/groups/${group.id}/edit`)}>
            {t("groups.detail.editButton")}
          </Button>
        )}
      </Stack>
      {group.description && (
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {group.description}
        </Typography>
      )}

      <Card sx={{ mb: 2.5 }}>
        <CardContent>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.5 }}>
            {t("groups.detail.rules")} — {t(`groups.logic.${group.logic}`)}
          </Typography>
          {group.rules.length === 0 ? (
            <Typography color="text.secondary" sx={{ mt: 1.5 }}>
              {t("groups.form.noRules")}
            </Typography>
          ) : (
            <Stack spacing={1} sx={{ mt: 1.5 }}>
              {group.rules.map((r, i) => (
                <Stack direction="row" alignItems="center" spacing={1} key={r.id ?? i}>
                  <Typography variant="caption" color="text.disabled" sx={{ minWidth: 20, textAlign: "right" }}>
                    {i + 1}.
                  </Typography>
                  <Chip size="small" label={t(`groups.fields.${r.field}`)} />
                  <Typography variant="body2" color="text.secondary">
                    {t(`groups.operators.${r.operator}`)}
                  </Typography>
                  <RuleValueLabel rule={r} />
                </Stack>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.5 }}>
            {t("groups.detail.members", { count: membersLoading ? 0 : groupMembers.length })}
          </Typography>

          {membersLoading && <Typography color="text.secondary" sx={{ mt: 1.5 }}>…</Typography>}
          {!membersLoading && groupMembers.length === 0 && (
            <Typography color="text.secondary" sx={{ mt: 1.5 }}>
              {t("groups.detail.noMembers")}
            </Typography>
          )}

          {!membersLoading && groupMembers.length > 0 && (
            <Table size="small" sx={{ mt: 1 }}>
              <TableHead>
                <TableRow>
                  <TableCell>#</TableCell>
                  <TableCell>{t("table.columns.lastName")}</TableCell>
                  <TableCell>{t("table.columns.firstName")}</TableCell>
                  <TableCell>{t("table.columns.dateOfBirth")}</TableCell>
                  <TableCell>{t("memberDetail.associationRole")}</TableCell>
                  <TableCell>{t("table.columns.membershipExpiry")}</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {groupMembers.map((m, i) => (
                  <TableRow key={m.id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>{m.last_name}</TableCell>
                    <TableCell>{m.first_name}</TableCell>
                    <TableCell>{m.date_of_birth ? formatDate(m.date_of_birth) : "–"}</TableCell>
                    <TableCell>{m.association_role ?? "–"}</TableCell>
                    <TableCell>{m.membership_fee_expiry ? formatDate(m.membership_fee_expiry) : "–"}</TableCell>
                    <TableCell align="right">
                      <Button size="small" variant="outlined" onClick={() => navigate(`/members/${m.id}`)}>
                        {t("table.viewButton")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function RuleValueLabel({ rule }: { rule: { field: string; operator: string; value: string; value2?: string | null } }) {
  const { t } = useTranslation();

  if (rule.operator === "expired") return null;

  if (rule.field === "association_role" && rule.operator === "in") {
    const vals = rule.value.split(",").map((v) => v.trim()).filter(Boolean);
    return (
      <Stack direction="row" spacing={0.5} flexWrap="wrap">
        {vals.map((v) => (
          <Chip key={v} size="small" label={t(`form.associationRoles.${v}`, { defaultValue: v })} color="info" variant="outlined" />
        ))}
      </Stack>
    );
  }

  if (rule.field === "kit_size" && rule.operator === "in") {
    const vals = rule.value.split(",").map((v) => v.trim()).filter(Boolean);
    return (
      <Stack direction="row" spacing={0.5}>
        {vals.map((v) => (
          <Chip key={v} size="small" label={v} color="info" variant="outlined" />
        ))}
      </Stack>
    );
  }

  if (rule.operator === "between") {
    return (
      <Typography variant="body2" fontWeight={600}>
        {rule.value} {t("groups.form.between")} {rule.value2}
      </Typography>
    );
  }

  if (rule.field === "is_registered") {
    return <Typography variant="body2" fontWeight={600}>{rule.value === "true" ? t("memberDetail.yes") : t("memberDetail.no")}</Typography>;
  }

  if (rule.field === "association_role") {
    return <Typography variant="body2" fontWeight={600}>{t(`form.associationRoles.${rule.value}`, { defaultValue: rule.value })}</Typography>;
  }

  return <Typography variant="body2" fontWeight={600}>{rule.value}</Typography>;
}
