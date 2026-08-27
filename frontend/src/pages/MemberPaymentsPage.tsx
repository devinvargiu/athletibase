import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Table from "@mui/material/Table";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ReceiptIcon from "@mui/icons-material/ReceiptOutlined";
import AddIcon from "@mui/icons-material/AddRounded";
import AttachFileRoundedIcon from "@mui/icons-material/AttachFileRounded";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchMembersRequest } from "../store/slices/membersSlice";
import {
  fetchPaymentsRequest,
  createPaymentRequest, updatePaymentRequest, deletePaymentRequest,
  resetSaveStatus,
} from "../store/slices/paymentsSlice";
import { useAuth, hasPermission } from "../contexts/AuthContext";
import { useBranding } from "../contexts/BrandingContext";
import { Member, Payment, PaymentPayload, ClubBranding } from "../api";
import { useDateFormat } from "../hooks/useDateFormat";
import PageHeader from "../components/ui/PageHeader";
import EmptyState from "../components/ui/EmptyState";
import AttachmentManager from "../components/attachments/AttachmentManager";

const EMPTY_FORM: PaymentPayload = { amount: 0, payment_date: "", period: "", notes: "" };

function formatCurrency(n: number, locale: string) {
  return new Intl.NumberFormat(locale === "it" ? "it-IT" : "en-GB", { style: "currency", currency: "EUR" }).format(n);
}

// ── Receipt ────────────────────────────────────────────────────────────────

function fmtIT(iso: string) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  const months = ["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
  return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y}`;
}
function fmtITShort(iso: string) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
function fmtEUR(n: number) { return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(n); }

function printReceipt(member: Member, payment: Payment, branding?: ClubBranding) {
  const receiptNum = `RIC-${String(payment.id).padStart(4, "0")}`;
  const memberNum = `#${String(member.id).padStart(4, "0")}`;
  const today = fmtITShort(new Date().toISOString().slice(0, 10));
  const expiry = member.membership_fee_expiry;
  const isExpired = expiry ? new Date(expiry) < new Date() : false;
  const expiryHtml = expiry
    ? `<div class="expiry-row${isExpired ? " expiry-expired" : ""}"><span class="expiry-label">Validità tessera dopo questo pagamento</span><span class="expiry-value">${fmtITShort(expiry)}</span></div>`
    : "";
  const fiscalRow = member.fiscal_code ? `<tr><td>Codice fiscale</td><td>${member.fiscal_code}</td></tr>` : "";

  const clubName = branding?.club_name || "AthletiBase Sports";
  const clubSub = branding?.club_subtitle || "Associazione Sportiva Dilettantistica";
  const clubLegal = branding?.club_legal_name || clubName;

  const html = `<!DOCTYPE html><html lang="it"><head><meta charset="UTF-8"><title>${receiptNum}</title>
  <style>@page{size:A4;margin:20mm 25mm}*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Helvetica Neue',Arial,sans-serif;color:#1a1a2e}
  .receipt{max-width:580px;margin:0 auto}.header{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:18px;border-bottom:2.5px solid #1a1a2e}
  .club-name{font-size:22px;font-weight:800}.club-sub{font-size:10.5px;color:#999;margin-top:3px;text-transform:uppercase;letter-spacing:.6px}
  .rec-meta{text-align:right}.rec-num{font-size:19px;font-weight:700}.rec-date{font-size:12px;color:#999;margin-top:4px}
  .section{margin-top:26px}.sec-label{font-size:10px;font-weight:700;color:#bbb;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px}
  .member-name{font-size:19px;font-weight:700}.member-sub{font-size:13px;color:#666;margin-top:4px}
  .dtable{width:100%;border-collapse:collapse;margin-top:4px}.dtable td{padding:7px 0;font-size:13px;border-bottom:1px solid #f0f0f0}
  .dtable td:first-child{color:#888;width:42%}.dtable td:last-child{font-weight:600}
  .amount-box{margin-top:22px;background:#f5f7fb;border-radius:8px;padding:18px 22px;border-left:4px solid #1a1a2e;display:flex;justify-content:space-between;align-items:center}
  .amount-label{font-size:11px;color:#888;text-transform:uppercase;letter-spacing:.5px}.amount-value{font-size:30px;font-weight:800}
  .expiry-row{margin-top:14px;padding:11px 16px;border-radius:6px;border:1px solid #b2dfcc;background:#eaf7f1;display:flex;justify-content:space-between;align-items:center;font-size:13px}
  .expiry-label{color:#555}.expiry-value{font-weight:700;color:#27ae60}.expiry-expired{border-color:#f5b8bc!important;background:#fff0f0!important}.expiry-expired .expiry-value{color:#e63946}
  .sig-wrap{margin-top:44px;display:flex;justify-content:flex-end}.sig-box{text-align:center}.sig-line{width:200px;border-bottom:1px solid #1a1a2e;margin-bottom:7px;height:36px}.sig-lbl{font-size:11px;color:#999}
  .footer{margin-top:36px;padding-top:14px;border-top:1px solid #eee;font-size:10.5px;color:#ccc;text-align:center;line-height:1.6}
  .print-btn{display:block;margin:0 auto 32px;background:#1a1a2e;color:#fff;border:none;padding:10px 30px;border-radius:6px;font-size:14px;font-weight:600;cursor:pointer}
  @media print{.print-btn{display:none!important}}</style></head>
  <body><button class="print-btn" onclick="window.print()">⬇ Stampa / Salva PDF</button>
  <div class="receipt"><div class="header"><div class="club"><div class="club-name">${clubName}</div><div class="club-sub">${clubSub}</div></div>
  <div class="rec-meta"><div class="rec-num">${receiptNum}</div><div class="rec-date">Emessa il ${today}</div></div></div>
  <div class="section"><div class="sec-label">Ricevuto da</div><div class="member-name">${member.first_name} ${member.last_name}</div>
  <div class="member-sub">Tessera ${memberNum}${member.fiscal_code ? " · C.F. " + member.fiscal_code : ""}</div></div>
  <div class="section"><div class="sec-label">Dettagli pagamento</div><table class="dtable">
  <tr><td>Periodo</td><td>${payment.period}</td></tr><tr><td>Data pagamento</td><td>${fmtIT(payment.payment_date)}</td></tr>${fiscalRow}
  <tr><td>Note</td><td>${payment.notes || "—"}</td></tr></table></div>
  <div class="amount-box"><span class="amount-label">Quota associativa</span><span class="amount-value">${fmtEUR(Number(payment.amount))}</span></div>
  ${expiryHtml}<div class="sig-wrap"><div class="sig-box"><div class="sig-line"></div><div class="sig-lbl">Firma del responsabile</div></div></div>
  <div class="footer">${clubLegal} · Ricevuta ${receiptNum} generata il ${today}</div></div></body></html>`;

  const win = window.open("", "_blank", "width=720,height=900");
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
}

// ── Component ──────────────────────────────────────────────────────────────

export default function MemberPaymentsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { branding } = useBranding();
  const locale = i18n.language?.slice(0, 2) ?? "en";
  const { formatDate } = useDateFormat();

  const { items: members, loading: membersLoading } = useAppSelector((s) => s.members);
  const { items: payments, loading, error, saveStatus } = useAppSelector((s) => s.payments);

  const memberId = parseInt(id ?? "", 10);
  const member = members.find((m) => m.id === memberId);

  const [editing, setEditing] = useState<Payment | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<PaymentPayload>(EMPTY_FORM);
  const [attachmentPayment, setAttachmentPayment] = useState<Payment | null>(null);

  const canCreate = hasPermission(user, "members", "create");
  const canUpdate = hasPermission(user, "members", "update");
  const canDelete = hasPermission(user, "members", "delete");

  useEffect(() => {
    if (!member && !membersLoading) dispatch(fetchMembersRequest());
  }, [member, membersLoading, dispatch]);

  useEffect(() => {
    if (memberId) dispatch(fetchPaymentsRequest(memberId));
    return () => { dispatch(resetSaveStatus()); };
  }, [memberId, dispatch]);

  useEffect(() => {
    if (saveStatus === "saved") {
      dispatch(resetSaveStatus());
      setShowForm(false);
      setEditing(null);
    }
  }, [saveStatus, dispatch]);

  if (!member) {
    return <Typography color="text.secondary">{membersLoading ? "…" : "—"}</Typography>;
  }

  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, payment_date: new Date().toISOString().slice(0, 10) });
    setShowForm(true);
  };
  const openEdit = (p: Payment) => {
    setEditing(p);
    setForm({ amount: p.amount, payment_date: p.payment_date, period: p.period, notes: p.notes ?? "" });
    setShowForm(true);
  };
  const handleDelete = (paymentId: number) => {
    if (!confirm(t("payments.deleteConfirm"))) return;
    dispatch(deletePaymentRequest({ memberId, paymentId }));
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, amount: Number(form.amount), notes: form.notes || null };
    if (editing) dispatch(updatePaymentRequest({ memberId, paymentId: editing.id, payload }));
    else dispatch(createPaymentRequest({ memberId, payload }));
  };

  const total = payments.reduce((s, p) => s + Number(p.amount), 0);

  return (
    <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto" }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(`/members/${memberId}`)}
        sx={{ mb: 2, textTransform: "none", fontWeight: 700, borderRadius: "10px" }}
      >
        {t("payments.backToMember")}
      </Button>

      <PageHeader
        title={t("payments.heading", { name: `${member.first_name} ${member.last_name}` })}
        actions={
          canCreate && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openNew}
              sx={{ borderRadius: "12px", fontWeight: 700, px: 2.5 }}
            >
              {t("payments.newButton")}
            </Button>
          )
        }
      />
      <Typography variant="body2" color="text.secondary" sx={{ mt: -2, mb: 3 }}>
        {t("payments.count", { count: payments.length })}
        {payments.length > 0 && (
          <> · {t("payments.total")}: <strong>{formatCurrency(total, locale)}</strong></>
        )}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: "12px" }}>{error}</Alert>}

      <Dialog open={showForm} onClose={() => setShowForm(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "20px" } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>{editing ? t("payments.form.titleEdit") : t("payments.form.titleNew")}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField
                label={t("payments.form.period")}
                value={form.period}
                onChange={(e) => setForm((f) => ({ ...f, period: e.target.value }))}
                placeholder={t("payments.form.periodPlaceholder")}
                required
                size="small"
                fullWidth
              />
              <TextField
                label={t("payments.form.amount")}
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: parseFloat(e.target.value) || 0 }))}
                required
                size="small"
                fullWidth
              />
              <TextField
                label={t("payments.form.date")}
                type="date"
                value={form.payment_date}
                onChange={(e) => setForm((f) => ({ ...f, payment_date: e.target.value }))}
                required
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label={t("payments.form.notes")}
                value={form.notes ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                size="small"
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2, pt: 0 }}>
            <Button onClick={() => setShowForm(false)} variant="outlined" sx={{ borderRadius: "8px" }}>
              {t("payments.form.cancel")}
            </Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: "8px", fontWeight: 700 }}>
              {editing ? t("payments.form.save") : t("payments.form.add")}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {loading && payments.length === 0 && <Typography color="text.secondary">…</Typography>}

      {!loading && payments.length === 0 ? (
        <EmptyState icon={<ReceiptIcon fontSize="inherit" />} title={t("payments.empty")} />
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: "18px",
            border: "1px solid rgba(0,0,0,0.08)",
            overflowX: "auto",
            boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
          }}
        >
          <Table sx={{ minWidth: 720 }}>
            <TableHead sx={{ bgcolor: "surfaceContainerLow" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>{t("payments.columns.period")}</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>{t("payments.columns.date")}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>{t("payments.columns.amount")}</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>{t("payments.columns.notes")}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, pr: 2.5 }}>Azioni</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell>
                    <Chip size="small" label={p.period} sx={{ fontWeight: 700, bgcolor: "secondaryContainer", color: "onSecondaryContainer" }} />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{formatDate(p.payment_date)}</TableCell>
                  <TableCell align="right" sx={{ fontSize: "1rem" }}>
                    <Typography component="span" fontWeight={800} color="primary.main">
                      {formatCurrency(Number(p.amount), locale)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {p.notes ?? "—"}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ pr: 2.5 }}>
                    <Stack direction="row" spacing={0.75} justifyContent="flex-end" alignItems="center">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<AttachFileRoundedIcon sx={{ fontSize: "1.05rem" }} />}
                        onClick={() => setAttachmentPayment(p)}
                        sx={{
                          borderRadius: "8px",
                          textTransform: "none",
                          fontWeight: 700,
                          px: 1.2,
                          py: 0.4,
                          fontSize: "0.78rem",
                          whiteSpace: "nowrap",
                        }}
                      >
                        Allegati
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ReceiptIcon sx={{ fontSize: "1.05rem" }} />}
                        onClick={() => printReceipt(member, p, branding)}
                        sx={{
                          borderRadius: "8px",
                          textTransform: "none",
                          fontWeight: 600,
                          px: 1.2,
                          py: 0.4,
                          fontSize: "0.78rem",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("payments.receiptButton")}
                      </Button>
                      {canUpdate && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => openEdit(p)}
                          sx={{
                            borderRadius: "8px",
                            textTransform: "none",
                            fontWeight: 600,
                            px: 1.2,
                            py: 0.4,
                            fontSize: "0.78rem",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {t("payments.editButton")}
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() => handleDelete(p.id)}
                          sx={{
                            borderRadius: "8px",
                            textTransform: "none",
                            fontWeight: 600,
                            px: 1.2,
                            py: 0.4,
                            fontSize: "0.78rem",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {t("payments.deleteButton")}
                        </Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Payment Attachments Dialog */}
      <Dialog
        open={Boolean(attachmentPayment)}
        onClose={() => setAttachmentPayment(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: "20px", p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>
          Ricevuta / Contabile Pagamento ({attachmentPayment?.period})
        </DialogTitle>
        <DialogContent>
          {attachmentPayment && (
            <AttachmentManager
              entityType="payment"
              entityId={attachmentPayment.id}
              category="payment_receipt"
              title="Ricevute e Contabili Bonifico"
              allowUpload={canUpdate || canCreate}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setAttachmentPayment(null)} variant="outlined" sx={{ borderRadius: "10px" }}>
            Chiudi
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
