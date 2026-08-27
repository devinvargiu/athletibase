import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchGroupsRequest,
  createGroupRequest,
  updateGroupRequest,
  resetSaveStatus,
} from "../store/slices/groupsSlice";

const ASSOCIATION_ROLES = ["athlete", "coach", "manager", "companion", "board_member", "supporter"];
const KIT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

type FieldKey = "association_role" | "age" | "membership_fee_expiry" | "is_registered" | "kit_size" | "jersey_number";

const OPERATORS: Record<FieldKey, string[]> = {
  association_role: ["eq", "neq", "in"],
  age: ["lt", "lte", "gt", "gte", "between"],
  membership_fee_expiry: ["expired", "before", "after"],
  is_registered: ["eq"],
  kit_size: ["eq", "in"],
  jersey_number: ["eq", "lt", "lte", "gt", "gte"],
};

const FIELD_DEFAULTS: Record<FieldKey, { operator: string; value: string; value2: string }> = {
  association_role: { operator: "eq", value: "athlete", value2: "" },
  age: { operator: "gt", value: "0", value2: "" },
  membership_fee_expiry: { operator: "expired", value: "", value2: "" },
  is_registered: { operator: "eq", value: "true", value2: "" },
  kit_size: { operator: "eq", value: "XS", value2: "" },
  jersey_number: { operator: "eq", value: "1", value2: "" },
};

interface RuleForm {
  field: FieldKey;
  operator: string;
  value: string;
  value2: string;
}

function defaultRule(): RuleForm {
  return { field: "association_role", operator: "eq", value: "athlete", value2: "" };
}

export default function GroupFormPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const groupId = isEdit ? Number(id) : null;
  const dispatch = useAppDispatch();

  const groups = useAppSelector((s) => s.groups.items);
  const saveStatus = useAppSelector((s) => s.groups.saveStatus);
  const saveError = useAppSelector((s) => s.groups.saveError);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#4a90e2");
  const [logic, setLogic] = useState<"AND" | "OR">("AND");
  const [rules, setRules] = useState<RuleForm[]>([]);
  const [ready, setReady] = useState(!isEdit);

  useEffect(() => {
    if (!isEdit) return;
    if (groups.length === 0) {
      dispatch(fetchGroupsRequest());
      return;
    }
    const g = groups.find((g) => g.id === groupId);
    if (g) {
      setName(g.name);
      setDescription(g.description ?? "");
      setColor(g.color);
      setLogic(g.logic as "AND" | "OR");
      setRules(g.rules.map((r) => ({
        field: r.field as FieldKey,
        operator: r.operator,
        value: r.value,
        value2: r.value2 ?? "",
      })));
      setReady(true);
    }
  }, [groups, isEdit, groupId, dispatch]);

  useEffect(() => {
    if (saveStatus === "saved") {
      dispatch(resetSaveStatus());
      navigate("/groups");
    }
  }, [saveStatus, dispatch, navigate]);

  const addRule = () => setRules((prev) => [...prev, defaultRule()]);
  const removeRule = (i: number) => setRules((prev) => prev.filter((_, idx) => idx !== i));

  const updateRule = (i: number, patch: Partial<RuleForm>) => {
    setRules((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  };

  const changeField = (i: number, field: FieldKey) => {
    const defaults = FIELD_DEFAULTS[field];
    setRules((prev) =>
      prev.map((r, idx) =>
        idx === i ? { field, operator: defaults.operator, value: defaults.value, value2: defaults.value2 } : r
      )
    );
  };

  const changeOperator = (i: number, operator: string) => {
    updateRule(i, { operator, value: "", value2: "" });
  };

  const toggleInValue = (i: number, val: string) => {
    const current = rules[i].value.split(",").map((v) => v.trim()).filter(Boolean);
    const next = current.includes(val) ? current.filter((v) => v !== val) : [...current, val];
    updateRule(i, { value: next.join(",") });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      description: description || null,
      color,
      logic,
      rules: rules.map((r) => ({
        field: r.field,
        operator: r.operator,
        value: r.value,
        value2: r.value2 || null,
      })),
    };
    if (isEdit && groupId !== null) {
      dispatch(updateGroupRequest({ id: groupId, payload }));
    } else {
      dispatch(createGroupRequest(payload));
    }
  };

  if (!ready) return <Typography color="text.secondary">…</Typography>;

  return (
    <Box sx={{ maxWidth: 720 }}>
      <Typography variant="h1" sx={{ mb: 3 }}>
        {isEdit ? t("groups.form.titleEdit") : t("groups.form.titleNew")}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Card sx={{ mb: 2.5 }}>
          <CardContent>
            <Stack spacing={2.5}>
              <TextField
                label={t("groups.form.name")}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("groups.form.namePlaceholder")}
                fullWidth
                size="small"
              />
              <TextField
                label={t("groups.form.description")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("groups.form.descriptionPlaceholder")}
                fullWidth
                size="small"
              />
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Typography variant="body2" sx={{ minWidth: 130, fontWeight: 600, color: "text.secondary" }}>
                  {t("groups.form.color")}
                </Typography>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  style={{ width: 40, height: 32, border: "none", borderRadius: 4, cursor: "pointer", padding: 2, background: "none" }}
                />
                <Typography variant="caption" color="text.secondary" fontFamily="monospace">
                  {color}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Typography variant="body2" sx={{ minWidth: 130, fontWeight: 600, color: "text.secondary" }}>
                  {t("groups.form.logic")}
                </Typography>
                <ToggleButtonGroup value={logic} exclusive size="small" onChange={(_e, v) => v && setLogic(v)}>
                  <ToggleButton value="AND">AND</ToggleButton>
                  <ToggleButton value="OR">OR</ToggleButton>
                </ToggleButtonGroup>
                <Typography variant="caption" color="text.secondary">
                  {logic === "AND" ? t("groups.form.logicAND") : t("groups.form.logicOR")}
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ mb: 2.5 }}>
          <CardContent>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "text.disabled", textTransform: "uppercase", letterSpacing: 0.5 }}>
              {t("groups.form.rules")}
            </Typography>

            {rules.length === 0 && (
              <Typography variant="body2" color="text.disabled" sx={{ mt: 1.5, mb: 1.5 }}>
                {t("groups.form.noRules")}
              </Typography>
            )}

            <Stack spacing={1.5} sx={{ mt: 2 }}>
              {rules.map((rule, i) => (
                <RuleRow
                  key={i}
                  rule={rule}
                  onFieldChange={(f) => changeField(i, f)}
                  onOperatorChange={(op) => changeOperator(i, op)}
                  onValueChange={(v) => updateRule(i, { value: v })}
                  onValue2Change={(v) => updateRule(i, { value2: v })}
                  onToggleIn={(v) => toggleInValue(i, v)}
                  onRemove={() => removeRule(i)}
                />
              ))}
            </Stack>

            <Button startIcon={<AddIcon />} onClick={addRule} sx={{ mt: rules.length > 0 ? 2 : 0 }}>
              {t("groups.form.addRule")}
            </Button>
          </CardContent>
        </Card>

        {saveError && <Alert severity="error" sx={{ mb: 2 }}>{saveError}</Alert>}

        <Stack direction="row" spacing={1.5}>
          <Button type="submit" variant="contained" disabled={saveStatus === "saving"}>
            {saveStatus === "saving" ? "…" : isEdit ? t("groups.form.save") : t("groups.form.add")}
          </Button>
          <Button variant="outlined" onClick={() => navigate("/groups")}>
            {t("groups.form.cancel")}
          </Button>
        </Stack>
      </form>
    </Box>
  );
}

interface RuleRowProps {
  rule: RuleForm;
  onFieldChange: (f: FieldKey) => void;
  onOperatorChange: (op: string) => void;
  onValueChange: (v: string) => void;
  onValue2Change: (v: string) => void;
  onToggleIn: (v: string) => void;
  onRemove: () => void;
}

function RuleRow({ rule, onFieldChange, onOperatorChange, onValueChange, onValue2Change, onToggleIn, onRemove }: RuleRowProps) {
  const { t } = useTranslation();
  const ops = OPERATORS[rule.field];
  const selectedValues = rule.value.split(",").map((v) => v.trim()).filter(Boolean);

  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="flex-start"
      flexWrap="wrap"
      useFlexGap
      sx={{ p: 1.5, bgcolor: "background.default", borderRadius: 2, border: "1px solid", borderColor: "divider" }}
    >
      <FormControl size="small" sx={{ minWidth: 170 }}>
        <InputLabel>{t("groups.form.rules")}</InputLabel>
        <Select
          label={t("groups.form.rules")}
          value={rule.field}
          onChange={(e) => onFieldChange(e.target.value as FieldKey)}
        >
          {(Object.keys(OPERATORS) as FieldKey[]).map((f) => (
            <MenuItem key={f} value={f}>{t(`groups.fields.${f}`)}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 140 }}>
        <Select value={rule.operator} onChange={(e) => onOperatorChange(e.target.value)}>
          {ops.map((op) => (
            <MenuItem key={op} value={op}>{t(`groups.operators.${op}`)}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <ValueInput
        rule={rule}
        selectedValues={selectedValues}
        onValueChange={onValueChange}
        onValue2Change={onValue2Change}
        onToggleIn={onToggleIn}
      />

      <IconButton size="small" onClick={onRemove} sx={{ ml: "auto", color: "text.disabled" }} title="Rimuovi regola">
        <CloseIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
}

interface ValueInputProps {
  rule: RuleForm;
  selectedValues: string[];
  onValueChange: (v: string) => void;
  onValue2Change: (v: string) => void;
  onToggleIn: (v: string) => void;
}

function ValueInput({ rule, selectedValues, onValueChange, onValue2Change, onToggleIn }: ValueInputProps) {
  const { t } = useTranslation();
  const { field, operator } = rule;

  if (operator === "expired") return null;

  if (field === "association_role" && (operator === "eq" || operator === "neq")) {
    return (
      <FormControl size="small" sx={{ minWidth: 160 }}>
        <Select value={rule.value} onChange={(e) => onValueChange(e.target.value)}>
          {ASSOCIATION_ROLES.map((r) => (
            <MenuItem key={r} value={r}>{t(`form.associationRoles.${r}`)}</MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  if (field === "association_role" && operator === "in") {
    return (
      <Stack direction="row" flexWrap="wrap" useFlexGap alignItems="center">
        {ASSOCIATION_ROLES.map((r) => (
          <FormControlLabel
            key={r}
            sx={{ mr: 1.5 }}
            control={<Checkbox size="small" checked={selectedValues.includes(r)} onChange={() => onToggleIn(r)} />}
            label={<Typography variant="body2">{t(`form.associationRoles.${r}`)}</Typography>}
          />
        ))}
      </Stack>
    );
  }

  if (field === "kit_size" && operator === "eq") {
    return (
      <FormControl size="small" sx={{ minWidth: 100 }}>
        <Select value={rule.value} onChange={(e) => onValueChange(e.target.value)}>
          {KIT_SIZES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </Select>
      </FormControl>
    );
  }

  if (field === "kit_size" && operator === "in") {
    return (
      <Stack direction="row" flexWrap="wrap" useFlexGap alignItems="center">
        {KIT_SIZES.map((s) => (
          <FormControlLabel
            key={s}
            sx={{ mr: 1.5 }}
            control={<Checkbox size="small" checked={selectedValues.includes(s)} onChange={() => onToggleIn(s)} />}
            label={<Typography variant="body2">{s}</Typography>}
          />
        ))}
      </Stack>
    );
  }

  if (field === "is_registered") {
    return (
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <Select value={rule.value} onChange={(e) => onValueChange(e.target.value)}>
          <MenuItem value="true">{t("groups.values.true")}</MenuItem>
          <MenuItem value="false">{t("groups.values.false")}</MenuItem>
        </Select>
      </FormControl>
    );
  }

  if ((field === "age" || field === "jersey_number") && operator === "between") {
    return (
      <Stack direction="row" spacing={1} alignItems="center">
        <TextField size="small" type="number" inputProps={{ min: 0 }} value={rule.value} onChange={(e) => onValueChange(e.target.value)} sx={{ width: 80 }} placeholder="da" />
        <Typography variant="body2" color="text.secondary">{t("groups.form.between")}</Typography>
        <TextField size="small" type="number" inputProps={{ min: 0 }} value={rule.value2} onChange={(e) => onValue2Change(e.target.value)} sx={{ width: 80 }} placeholder="a" />
      </Stack>
    );
  }

  if (field === "age" || field === "jersey_number") {
    return (
      <TextField size="small" type="number" inputProps={{ min: 0 }} value={rule.value} onChange={(e) => onValueChange(e.target.value)} sx={{ width: 90 }} />
    );
  }

  if (field === "membership_fee_expiry") {
    return <TextField size="small" type="date" value={rule.value} onChange={(e) => onValueChange(e.target.value)} />;
  }

  return null;
}
