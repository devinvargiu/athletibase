import { useTranslation } from "react-i18next";
import { DataGrid, GridColDef, GridActionsCellItem } from "@mui/x-data-grid";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { Member } from "../api";
import { useDateFormat } from "../hooks/useDateFormat";
import StatusChip from "./ui/StatusChip";

interface Props {
  members: Member[];
  onView: (m: Member) => void;
  onEdit?: (m: Member) => void;
  onDelete?: (id: number) => void;
}

function calculateAge(iso: string): number {
  if (!iso) return 0;
  const birth = new Date(iso);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age--;
  return age;
}

export default function MembersTable({ members, onView, onEdit, onDelete }: Props) {
  const { t } = useTranslation();
  const { formatDate } = useDateFormat();

  const columns: GridColDef<Member>[] = [
    {
      field: "fullName",
      headerName: "Socio / Atleta",
      flex: 1.8,
      minWidth: 260,
      valueGetter: (_v, row) => `${row.last_name || ""} ${row.first_name || ""}`,
      renderCell: (params) => {
        const initials = `${params.row.first_name?.[0] || ""}${params.row.last_name?.[0] || ""}`.toUpperCase() || "T";
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.75, width: "100%", py: 1 }}>
            <Avatar
              sx={{
                width: 38,
                height: 38,
                fontSize: 13,
                fontWeight: 800,
                bgcolor: "secondaryContainer",
                color: "onSecondaryContainer",
                border: "1px solid rgba(0,0,0,0.06)",
                flexShrink: 0,
              }}
            >
              {initials}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1, overflow: "visible" }}>
              <Typography
                variant="body2"
                fontWeight={700}
                sx={{
                  color: "#1a1c1e",
                  lineHeight: 1.25,
                  fontSize: "0.875rem",
                  wordBreak: "break-word",
                  whiteSpace: "normal",
                }}
              >
                {params.row.last_name} {params.row.first_name}
              </Typography>
              <Box sx={{ display: "flex", gap: 0.75, alignItems: "center", mt: 0.35, flexWrap: "wrap" }}>
                {params.row.jersey_number && (
                  <Chip
                    label={`#${params.row.jersey_number}`}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: "0.68rem",
                      fontWeight: 800,
                      bgcolor: "primaryContainer",
                      color: "primary.main",
                      px: 0.25,
                    }}
                  />
                )}
                {params.row.fiscal_code && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontFamily: "monospace", fontSize: "0.7rem" }}
                  >
                    {params.row.fiscal_code}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        );
      },
    },
    {
      field: "date_of_birth",
      headerName: t("table.columns.dateOfBirth"),
      flex: 0.8,
      minWidth: 120,
      valueFormatter: (v: string) => formatDate(v),
    },
    {
      field: "age",
      headerName: t("memberDetail.age"),
      width: 95,
      valueGetter: (_v, row) => calculateAge(row.date_of_birth),
      renderCell: (params) => (
        <Chip
          size="small"
          label={`${params.value} anni`}
          sx={{
            bgcolor: "surfaceContainerLow",
            color: "text.primary",
            fontWeight: 600,
            fontSize: "0.75rem",
          }}
        />
      ),
    },
    {
      field: "association_role",
      headerName: t("form.associationRole"),
      flex: 0.9,
      minWidth: 130,
      renderCell: (params) =>
        params.value ? (
          <Chip
            size="small"
            label={t(`form.associationRoles.${params.value}` as any, { defaultValue: params.value })}
            sx={{
              bgcolor: "secondaryContainer",
              color: "onSecondaryContainer",
              fontWeight: 700,
              fontSize: "0.75rem",
            }}
          />
        ) : (
          <Typography color="text.disabled">—</Typography>
        ),
    },
    {
      field: "medical_certificate_expiry",
      headerName: "Certificato Medico",
      flex: 1.1,
      minWidth: 150,
      renderCell: (params) => <StatusChip expiry={params.value} />,
    },
    {
      field: "is_registered",
      headerName: t("form.isRegistered"),
      width: 110,
      renderCell: (params) =>
        params.value ? (
          <Chip
            size="small"
            icon={<CheckCircleRoundedIcon sx={{ fontSize: "14px !important" }} />}
            label="Tesserato"
            sx={{
              bgcolor: "#e3fcef",
              color: "#005238",
              fontWeight: 600,
              fontSize: "0.75rem",
            }}
          />
        ) : (
          <Typography color="text.disabled">—</Typography>
        ),
    },
    {
      field: "actions",
      type: "actions",
      headerName: "",
      width: 44 + (onEdit ? 44 : 0) + (onDelete ? 44 : 0) + 10,
      getActions: (params) => {
        const stop = (fn: () => void) => (event: React.MouseEvent) => {
          event.stopPropagation();
          fn();
        };
        const actions = [
          <Tooltip key="view" title={t("table.viewButton")}>
            <GridActionsCellItem
              icon={<VisibilityRoundedIcon fontSize="small" />}
              label={t("table.viewButton")}
              onClick={stop(() => onView(params.row))}
              sx={{
                color: "text.secondary",
                "&:hover": { color: "primary.main", bgcolor: "primaryContainer" },
              }}
            />
          </Tooltip>,
        ];
        if (onEdit) {
          actions.push(
            <Tooltip key="edit" title={t("table.editButton")}>
              <GridActionsCellItem
                icon={<EditRoundedIcon fontSize="small" />}
                label={t("table.editButton")}
                onClick={stop(() => onEdit(params.row))}
                sx={{
                  color: "text.secondary",
                  "&:hover": { color: "secondary.main", bgcolor: "secondaryContainer" },
                }}
              />
            </Tooltip>
          );
        }
        if (onDelete) {
          actions.push(
            <Tooltip key="delete" title={t("table.deleteButton")}>
              <GridActionsCellItem
                icon={<DeleteOutlineRoundedIcon fontSize="small" color="error" />}
                label={t("table.deleteButton")}
                onClick={stop(() => onDelete(params.row.id))}
                sx={{
                  color: "error.main",
                  "&:hover": { bgcolor: "#ffe4e6" },
                }}
              />
            </Tooltip>
          );
        }
        return actions;
      },
    },
  ];

  return (
    <Box
      sx={{
        bgcolor: "#ffffff",
        borderRadius: "24px",
        border: "1px solid rgba(0, 0, 0, 0.06)",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.02)",
        overflow: "hidden",
      }}
    >
      <DataGrid
        autoHeight
        rows={members}
        columns={columns}
        checkboxSelection
        disableRowSelectionOnClick
        onRowClick={(params) => onView(params.row)}
        initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
        pageSizeOptions={[10, 25, 50]}
        rowHeight={68}
        sx={{
          border: "none",
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          "& .MuiDataGrid-columnHeaders": {
            bgcolor: "surfaceContainerLow",
            borderBottom: "1px solid rgba(0, 0, 0, 0.06)",
            fontSize: "0.8125rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            color: "text.secondary",
          },
          "& .MuiDataGrid-row": {
            cursor: "pointer",
            transition: "background-color 0.15s ease",
            borderBottom: "1px solid rgba(0, 0, 0, 0.04)",
            "&:hover": {
              bgcolor: "surfaceContainerLowest",
            },
            "&.Mui-selected": {
              bgcolor: "primaryContainer",
              "&:hover": {
                bgcolor: "primaryContainer",
              },
            },
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "none",
            display: "flex",
            alignItems: "center",
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "1px solid rgba(0, 0, 0, 0.06)",
            bgcolor: "surfaceContainerLow",
          },
        }}
      />
    </Box>
  );
}
