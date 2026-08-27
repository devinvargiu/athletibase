import { useEffect, useState, ReactNode } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Drawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchMembersRequest } from "../store/slices/membersSlice";
import { fetchPaymentsRequest } from "../store/slices/paymentsSlice";
import { useAuth, hasPermission } from "../contexts/AuthContext";
import { useDateFormat } from "../hooks/useDateFormat";
import StatusChip from "../components/ui/StatusChip";
import AuditSection from "../components/AuditSection";
import AttachmentManager from "../components/attachments/AttachmentManager";

function calculateAge(dateOfBirth: string): number {
  const birth = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age--;
  return age;
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 2, py: 0.75 }}>
      <Typography variant="body2" color="text.secondary" fontWeight={500}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600} sx={{ textAlign: "right", wordBreak: "break-word", color: "#1a1c1e" }}>
        {value}
      </Typography>
    </Box>
  );
}

function DetailSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        mb: 2,
        borderRadius: "20px",
        bgcolor: "surfaceContainerLow",
        border: "1px solid rgba(0,0,0,0.04)",
      }}
    >
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          color: "primary.main",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          display: "block",
          mb: 1.5,
        }}
      >
        {label}
      </Typography>
      <Box>{children}</Box>
    </Paper>
  );
}

export default function MemberDetailDrawer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { items, loading } = useAppSelector((s) => s.members);
  const { items: payments } = useAppSelector((s) => s.payments);
  const { formatDate } = useDateFormat();
  const [tab, setTab] = useState(0);

  const memberId = parseInt(id ?? "", 10);
  const member = items.find((m) => m.id === memberId);

  useEffect(() => {
    if (!member && !loading) dispatch(fetchMembersRequest());
  }, [member, loading, dispatch]);

  useEffect(() => {
    if (memberId) dispatch(fetchPaymentsRequest(memberId));
  }, [memberId, dispatch]);

  const close = () => navigate("..", { relative: "path" });

  if (!member) {
    return (
      <Drawer
        anchor="right"
        open
        onClose={close}
        sx={{
          zIndex: (theme) => theme.zIndex.tooltip + 100,
          "& .MuiDrawer-paper": {
            width: { xs: "100%", sm: 580 },
            borderRadius: { xs: 0, sm: "28px 0 0 28px" },
            zIndex: (theme) => theme.zIndex.tooltip + 100,
          },
        }}
      >
        <Box sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>{loading ? "…" : "—"}</Box>
      </Drawer>
    );
  }

  const age = calculateAge(member.date_of_birth);
  const initials = `${member.first_name?.[0] || ""}${member.last_name?.[0] || ""}`.toUpperCase() || "T";
  const paymentsTotal = payments.reduce((s, p) => s + Number(p.amount), 0);

  return (
    <Drawer
      anchor="right"
      open
      onClose={close}
      sx={{
        zIndex: (theme) => theme.zIndex.tooltip + 100,
        "& .MuiDrawer-paper": {
          width: { xs: "100%", sm: 580 },
          borderRadius: { xs: 0, sm: "28px 0 0 28px" },
          boxShadow: "-10px 0 40px rgba(0, 0, 0, 0.15)",
          bgcolor: "#ffffff",
          zIndex: (theme) => theme.zIndex.tooltip + 100,
        },
        "& .MuiBackdrop-root": {
          zIndex: (theme) => theme.zIndex.tooltip + 90,
        },
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {/* Header Profile Section */}
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2, p: 3.5, pb: 2.5 }}>
          <Avatar
            sx={{
              width: 60,
              height: 60,
              bgcolor: "primaryContainer",
              color: "onPrimaryContainer",
              fontSize: 22,
              fontWeight: 800,
              fontFamily: "'Outfit', sans-serif",
              boxShadow: "0 4px 14px rgba(217, 4, 41, 0.2)",
            }}
          >
            {initials}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="h2"
              sx={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: "1.375rem",
                fontWeight: 700,
                lineHeight: 1.25,
                wordBreak: "break-word",
              }}
            >
              {member.first_name} {member.last_name}
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 0.75, alignItems: "center" }}>
              {member.association_role && (
                <Chip
                  size="small"
                  label={t(`form.associationRoles.${member.association_role}` as any, {
                    defaultValue: member.association_role,
                  })}
                  sx={{ bgcolor: "secondaryContainer", color: "onSecondaryContainer", fontWeight: 700 }}
                />
              )}
              <Chip
                size="small"
                label={member.is_registered ? t("memberDetail.registered") : t("memberDetail.notRegistered")}
                sx={{
                  bgcolor: member.is_registered ? "#e3fcef" : "surfaceContainerLow",
                  color: member.is_registered ? "#005238" : "text.secondary",
                  fontWeight: 600,
                }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                #{String(member.id).padStart(4, "0")}
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={close}
            sx={{
              bgcolor: "surfaceContainerLow",
              "&:hover": { bgcolor: "surfaceContainer" },
            }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </Box>

        <Tabs
          value={tab}
          onChange={(_e, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            px: 3,
            borderBottom: "1px solid",
            borderColor: "divider",
            "& .MuiTab-root": {
              fontWeight: 600,
              fontSize: "0.875rem",
              minHeight: 48,
            },
          }}
        >
          <Tab label={t("memberDetail.tabOverview")} />
          <Tab label={t("memberDetail.tabDetails")} />
          <Tab label="Documenti & Allegati" />
          <Tab label={t("memberDetail.paymentsButton")} />
          <Tab label={t("audit.title")} />
        </Tabs>

        {/* Content Body */}
        <Box sx={{ p: 3, flex: 1, overflowY: "auto" }}>
          {tab === 0 && (
            <>
              <DetailSection label={t("memberDetail.sectionPersonal")}>
                <DetailRow label={t("memberDetail.dateOfBirth")} value={formatDate(member.date_of_birth)} />
                <DetailRow label={t("memberDetail.age")} value={t("memberDetail.yearsOld", { count: age })} />
              </DetailSection>
              <DetailSection label={t("memberDetail.sectionAssociation")}>
                {member.membership_fee_expiry !== undefined && (
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 0.75 }}>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      {t("memberDetail.membershipFeeExpiry")}
                    </Typography>
                    <StatusChip expiry={member.membership_fee_expiry} />
                  </Box>
                )}
                {member.jersey_number != null && (
                  <DetailRow label={t("memberDetail.jerseyNumber")} value={`#${member.jersey_number}`} />
                )}
                {member.medical_certificate_expiry && (
                  <DetailRow
                    label={t("memberDetail.medicalCertificateExpiry")}
                    value={formatDate(member.medical_certificate_expiry)}
                  />
                )}
              </DetailSection>
            </>
          )}

          {tab === 1 && (
            <>
              <DetailSection label={t("memberDetail.sectionPersonal")}>
                {member.sex && (
                  <DetailRow
                    label={t("memberDetail.sex")}
                    value={t(`form.sexOptions.${member.sex}` as any, { defaultValue: member.sex })}
                  />
                )}
                {member.birth_place && (
                  <DetailRow
                    label={t("memberDetail.birthPlace")}
                    value={
                      member.birth_province
                        ? `${member.birth_place} (${member.birth_province.toUpperCase()})`
                        : member.birth_place
                    }
                  />
                )}
                {member.nationality && <DetailRow label={t("memberDetail.nationality")} value={member.nationality} />}
                <DetailRow label={t("memberDetail.isMinor")} value={member.is_minor ? t("memberDetail.yes") : t("memberDetail.no")} />
              </DetailSection>

              {(member.fiscal_code || member.id_card_number || member.id_card_expiry) && (
                <DetailSection label={t("memberDetail.sectionDocument")}>
                  {member.fiscal_code && <DetailRow label={t("memberDetail.fiscalCode")} value={member.fiscal_code} />}
                  {member.id_card_number && <DetailRow label={t("memberDetail.idCardNumber")} value={member.id_card_number} />}
                  {member.id_card_expiry && (
                    <DetailRow label={t("memberDetail.idCardExpiry")} value={formatDate(member.id_card_expiry)} />
                  )}
                </DetailSection>
              )}

              {(member.address_residence || member.address_domicile) && (
                <DetailSection label={t("memberDetail.sectionAddress")}>
                  {member.address_residence && (
                    <DetailRow label={t("memberDetail.addressResidence")} value={member.address_residence} />
                  )}
                  {member.address_domicile && (
                    <DetailRow label={t("memberDetail.addressDomicile")} value={member.address_domicile} />
                  )}
                </DetailSection>
              )}

              {(member.email || member.phone) && (
                <DetailSection label={t("memberDetail.sectionContact")}>
                  {member.phone && <DetailRow label={t("memberDetail.phone")} value={member.phone} />}
                  {member.email && <DetailRow label={t("memberDetail.email")} value={member.email} />}
                </DetailSection>
              )}

              {(member.allergies || member.law_article) && (
                <DetailSection label={t("memberDetail.sectionHealth")}>
                  {member.allergies && <DetailRow label={t("memberDetail.allergies")} value={member.allergies} />}
                  {member.law_article && <DetailRow label={t("memberDetail.lawArticle")} value={member.law_article} />}
                </DetailSection>
              )}

              {member.kit_size && (
                <DetailSection label={t("memberDetail.sectionEquipment")}>
                  <DetailRow label={t("memberDetail.kitSize")} value={member.kit_size} />
                </DetailSection>
              )}

              {member.is_minor && member.parents.length > 0 && (
                <DetailSection label={t("memberDetail.sectionParents")}>
                  {member.parents.map((p, i) => (
                    <Box key={i} sx={{ mb: i < member.parents.length - 1 ? 2 : 0 }}>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="text.secondary"
                        display="block"
                        sx={{ mb: 0.5, textTransform: "uppercase" }}
                      >
                        {t(`memberDetail.parentRelationship.${p.relationship_type}` as any, {
                          defaultValue: p.relationship_type,
                        })}
                      </Typography>
                      <DetailRow label={t("form.parentFirstName")} value={`${p.first_name} ${p.last_name}`} />
                      {p.phone && <DetailRow label={t("form.parentPhone")} value={p.phone} />}
                      {p.fiscal_code && <DetailRow label={t("form.parentFiscalCode")} value={p.fiscal_code} />}
                    </Box>
                  ))}
                </DetailSection>
              )}
            </>
          )}

          {tab === 2 && (
            <Box sx={{ py: 1 }}>
              <AttachmentManager
                entityType="member"
                entityId={member.id}
                category="medical_certificate"
                allowUpload={hasPermission(user, "members", "update")}
              />
            </Box>
          )}

          {tab === 3 && (
            <Box sx={{ textAlign: "center", py: 5, px: 2 }}>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: "20px",
                  bgcolor: "#e3fcef",
                  color: "#00875a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mx: "auto",
                  mb: 2,
                }}
              >
                <PaidRoundedIcon sx={{ fontSize: 36 }} />
              </Box>
              <Typography
                variant="h2"
                sx={{
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 800,
                  fontSize: "1.75rem",
                  color: "#1a1c1e",
                  mb: 0.5,
                }}
              >
                € {paymentsTotal.toFixed(2)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3.5 }}>
                {t("payments.count", { count: payments.length })}
              </Typography>
              <Button
                variant="outlined"
                onClick={() => navigate(`/members/${member.id}/payments`)}
                sx={{ borderRadius: "9999px", px: 3 }}
              >
                {t("memberDetail.paymentsButton")}
              </Button>
            </Box>
          )}

          {tab === 4 && (
            <AuditSection
              createdAt={member.created_at}
              createdBy={member.created_by}
              updatedAt={member.updated_at}
              updatedBy={member.updated_by}
            />
          )}
        </Box>

        {hasPermission(user, "members", "update") && (
          <>
            <Divider />
            <Box sx={{ p: 2.5 }}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<EditRoundedIcon />}
                onClick={() => navigate(`/members/${member.id}/edit`)}
                size="large"
                sx={{
                  py: 1.25,
                  borderRadius: "9999px",
                  boxShadow: "0 4px 14px rgba(217, 4, 41, 0.25)",
                }}
              >
                {t("memberDetail.editButton")}
              </Button>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
}

