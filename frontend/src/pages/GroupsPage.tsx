import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Card from "@mui/material/Card";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import AddIcon from "@mui/icons-material/Add";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchGroupsRequest, deleteGroupRequest } from "../store/slices/groupsSlice";
import { useAuth, hasPermission } from "../contexts/AuthContext";
import PageHeader from "../components/ui/PageHeader";
import EmptyState from "../components/ui/EmptyState";
import LoadingBox from "../components/ui/LoadingBox";

export default function GroupsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { items: groups, loading, error } = useAppSelector((s) => s.groups);

  useEffect(() => {
    dispatch(fetchGroupsRequest());
  }, [dispatch]);

  const canCreate = hasPermission(user, "members", "create");
  const canEdit = hasPermission(user, "members", "update");
  const canDelete = hasPermission(user, "members", "delete");

  const handleDelete = (id: number) => {
    if (!window.confirm(t("groups.deleteConfirm"))) return;
    dispatch(deleteGroupRequest(id));
  };

  const isEmpty = !loading && groups.length === 0;
  const hasItems = !loading && groups.length > 0;

  return (
    <>
      <PageHeader
        title={t("groups.heading", { count: groups.length })}
        actions={
          hasItems && canCreate && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate("/groups/new")}>
              {t("groups.newButton")}
            </Button>
          )
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <LoadingBox />
      ) : isEmpty ? (
        <EmptyState
          icon={<GroupsOutlinedIcon fontSize="inherit" />}
          title={t("groups.empty")}
          primaryActionLabel={canCreate ? t("groups.newButton") : undefined}
          onPrimaryAction={canCreate ? () => navigate("/groups/new") : undefined}
        />
      ) : (
        <Stack spacing={1.5}>
          {groups.map((g) => (
            <Card key={g.id}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, p: 2 }}>
                <Box sx={{ width: 13, height: 13, borderRadius: "50%", bgcolor: g.color, flexShrink: 0 }} />

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography fontWeight={600}>{g.name}</Typography>
                  {g.description && (
                    <Typography variant="body2" color="text.secondary">
                      {g.description}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.disabled">
                    {t(`groups.logic.${g.logic}`)} · {g.rules.length} {g.rules.length === 1 ? t("groups.ruleOne") : t("groups.ruleMany")}
                  </Typography>
                </Box>

                <Chip label={g.member_count ?? "–"} color="primary" sx={{ fontWeight: 700, minWidth: 44 }} />

                <Stack direction="row" spacing={1}>
                  <Button size="small" variant="outlined" onClick={() => navigate(`/groups/${g.id}`)}>
                    {t("groups.viewButton")}
                  </Button>
                  {canEdit && (
                    <Button size="small" variant="outlined" onClick={() => navigate(`/groups/${g.id}/edit`)}>
                      {t("groups.editButton")}
                    </Button>
                  )}
                  {canDelete && (
                    <Button size="small" variant="outlined" color="error" onClick={() => handleDelete(g.id)}>
                      {t("groups.deleteButton")}
                    </Button>
                  )}
                </Stack>
              </Box>
            </Card>
          ))}
        </Stack>
      )}
    </>
  );
}
