import axios from "axios";

// --- Types ---

export interface Parent {
  id: number;
  member_id: number;
  first_name: string;
  last_name: string;
  phone: string;
  fiscal_code: string;
  relationship_type: string;
}

export interface ParentPayload {
  first_name: string;
  last_name: string;
  phone: string;
  fiscal_code: string;
  relationship_type: string;
}

export interface Member {
  id: number;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  birth_place: string | null;
  birth_province: string | null;
  nationality: string | null;
  sex: string | null;
  phone: string | null;
  fiscal_code: string | null;
  id_card_number: string | null;
  id_card_expiry: string | null;
  address_residence: string | null;
  address_domicile: string | null;
  email: string | null;
  allergies: string | null;
  has_104_certification: boolean;
  law_article: string | null;
  is_minor: boolean;
  kit_size: string | null;
  association_role: string | null;
  jersey_number: number | null;
  fibs_card_number: string | null;
  medical_certificate_expiry: string | null;
  membership_fee_expiry: string | null;
  is_registered: boolean;
  parents: Parent[];
  created_at: string;
  created_by: string;
  updated_at: string | null;
  updated_by: string | null;
}

export interface MemberPayload {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  birth_place?: string | null;
  birth_province?: string | null;
  nationality?: string | null;
  sex?: string | null;
  phone?: string | null;
  fiscal_code?: string | null;
  id_card_number?: string | null;
  id_card_expiry?: string | null;
  address_residence?: string | null;
  address_domicile?: string | null;
  email?: string | null;
  allergies?: string | null;
  has_104_certification?: boolean;
  law_article?: string | null;
  is_minor?: boolean;
  kit_size?: string | null;
  association_role?: string | null;
  jersey_number?: number | null;
  fibs_card_number?: string | null;
  medical_certificate_expiry?: string | null;
  is_registered?: boolean;
  parents?: ParentPayload[];
}

export interface Role {
  id: number;
  name: string;
  is_system: boolean;
  permissions: string[];
  can_impersonate_role_ids?: number[];
}

export interface ImpersonateOut {
  access_token: string;
  impersonated_by: string;
  target_email: string;
  target_role: string;
}

export interface UserOut {
  id: number;
  email: string;
  is_active: boolean;
  role: Role;
  created_at: string;
  created_by: string;
  updated_at: string | null;
  updated_by: string | null;
}

export interface UserCreate {
  email: string;
  password: string;
  role_id: number;
}

export interface UserUpdate {
  email: string;
  role_id: number;
  is_active: boolean;
  password?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

// --- Axios instance ---

const api = axios.create({ baseURL: "/" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes("/auth/login")) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:logout"));
    }
    return Promise.reject(err);
  }
);

export function getApiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((d: { msg: string }) => d.msg).join(", ");
  }
  return "Unexpected error";
}

// --- Auth ---

export const login = (email: string, password: string) =>
  api.post<TokenResponse>("/auth/login", { email, password }).then((r) => r.data);

export const changePassword = (current_password: string, new_password: string) =>
  api.post("/users/me/change-password", { current_password, new_password });

// --- Members ---

export interface MemberSummary {
  total_athletes: number;
  total_staff: number;
  total_groups: number;
  medical_expired: number;
  medical_expiring_soon: number;
  medical_valid: number;
  medical_not_set: number;
  compliance_rate: number;
  payments_current_year_total: number;
  payments_current_year_count: number;
  payments_current_month_total: number;
}

export const getMembers = () => api.get<Member[]>("/members").then((r) => r.data);
export const getMembersSummary = () => api.get<MemberSummary>("/members/summary").then((r) => r.data);
export const createMember = (d: MemberPayload) => api.post<Member>("/members", d).then((r) => r.data);
export const updateMember = (id: number, d: MemberPayload) => api.put<Member>(`/members/${id}`, d).then((r) => r.data);
export const deleteMember = (id: number) => api.delete(`/members/${id}`);

// --- Roles ---

export const getRoles = () => api.get<Role[]>("/roles").then((r) => r.data);
export const createRole = (name: string, permissions: string[], can_impersonate_role_ids: number[] = []) =>
  api.post<Role>("/roles", { name, permissions, can_impersonate_role_ids }).then((r) => r.data);
export const updateRole = (
  id: number,
  payload: { name?: string; permissions?: string[]; can_impersonate_role_ids?: number[] }
) => api.put<Role>(`/roles/${id}`, payload).then((r) => r.data);
export const deleteRole = (id: number) => api.delete(`/roles/${id}`);

// --- Users ---

export const getUsers = () => api.get<UserOut[]>("/users").then((r) => r.data);
export const createUser = (d: UserCreate) => api.post<UserOut>("/users", d).then((r) => r.data);
export const updateUser = (id: number, d: UserUpdate) => api.put<UserOut>(`/users/${id}`, d).then((r) => r.data);
export const deleteUser = (id: number) => api.delete(`/users/${id}`);
export const impersonateUser = (userId: number) =>
  api.post<ImpersonateOut>(`/users/${userId}/impersonate`).then((r) => r.data);
export const exitImpersonation = () => api.post("/users/me/impersonate-exit");

// --- Audit Log ---

export interface AuditLog {
  id: number;
  timestamp: string;
  user_email: string;
  action: string;
  resource_type: string;
  resource_id: number | null;
  resource_label: string | null;
}

export const getAuditLogs = () => api.get<AuditLog[]>("/audit").then((r) => r.data);

// --- Payments ---

export interface Payment {
  id: number;
  member_id: number;
  amount: number;
  payment_date: string;
  period: string;
  notes: string | null;
  created_at: string;
  created_by: string;
}

export interface PaymentPayload {
  amount: number;
  payment_date: string;
  period: string;
  notes?: string | null;
}

// --- Settings ---

export interface SystemConfig {
  backup_enabled: string;
  backup_hour: string;
  backup_retain_days: string;
  audit_retain_days: string;
  session_duration: string;
}

export interface SystemConfigUpdate {
  backup_enabled: boolean;
  backup_hour: number;
  backup_retain_days: number;
  audit_retain_days: number;
  session_duration: string;
}

export const getSettings = () => api.get<SystemConfig>("/settings").then((r) => r.data);
export const updateSettings = (d: SystemConfigUpdate) =>
  api.put<SystemConfig>("/settings", d).then((r) => r.data);
export const triggerBackup = () => api.post("/settings/backup/trigger").then((r) => r.data);

// --- Club Branding & White-label Customization ---

export interface ClubBranding {
  app_name: string;
  club_name: string;
  club_subtitle: string;
  club_sport: string;
  club_primary_color: string;
  club_secondary_color: string;
  club_legal_name: string;
  club_tax_code: string | null;
  club_federation_code: string | null;
  club_logo_url: string | null;
}

export const getClubBranding = () => api.get<ClubBranding>("/settings/branding").then((r) => r.data);
export const updateClubBranding = (d: Partial<ClubBranding>) =>
  api.put<ClubBranding>("/settings/branding", d).then((r) => r.data);

// --- Payments ---

// --- User Preferences ---

export interface UserPreference {
  language: string;
  date_format: string;
  time_format: string;
}

export interface UserPreferenceUpdate {
  language: string;
  date_format: string;
  time_format: string;
}

export const getPreferences = () =>
  api.get<UserPreference>("/users/me/preferences").then((r) => r.data);
export const updatePreferences = (d: UserPreferenceUpdate) =>
  api.put<UserPreference>("/users/me/preferences", d).then((r) => r.data);

// --- Groups ---

export interface GroupRule {
  id?: number;
  group_id?: number;
  field: string;
  operator: string;
  value: string;
  value2?: string | null;
}

export interface Group {
  id: number;
  name: string;
  description: string | null;
  color: string;
  logic: string;
  rules: GroupRule[];
  created_at: string;
  created_by: string;
  member_count: number | null;
}

export interface GroupPayload {
  name: string;
  description?: string | null;
  color: string;
  logic: string;
  rules: { field: string; operator: string; value: string; value2?: string | null }[];
}

export const getGroups = () => api.get<Group[]>("/groups").then((r) => r.data);
export const getGroup = (id: number) => api.get<Group>(`/groups/${id}`).then((r) => r.data);
export const createGroup = (d: GroupPayload) => api.post<Group>("/groups", d).then((r) => r.data);
export const updateGroup = (id: number, d: GroupPayload) => api.put<Group>(`/groups/${id}`, d).then((r) => r.data);
export const deleteGroup = (id: number) => api.delete(`/groups/${id}`);
export const getGroupMembers = (id: number) => api.get<Member[]>(`/groups/${id}/members`).then((r) => r.data);

// --- Payments ---

export const getPayments = (memberId: number) =>
  api.get<Payment[]>(`/members/${memberId}/payments`).then((r) => r.data);
export const createPayment = (memberId: number, d: PaymentPayload) =>
  api.post<Payment>(`/members/${memberId}/payments`, d).then((r) => r.data);
export const updatePayment = (memberId: number, paymentId: number, d: PaymentPayload) =>
  api.put<Payment>(`/members/${memberId}/payments/${paymentId}`, d).then((r) => r.data);
export const deletePayment = (memberId: number, paymentId: number) =>
  api.delete(`/members/${memberId}/payments/${paymentId}`);

// --- Backups ---

export interface BackupItem {
  filename: string;
  size_bytes: number;
  created_at: string;
}

export const getBackups = () => api.get<BackupItem[]>("/backups").then((r) => r.data);
export const createBackup = () => api.post<BackupItem>("/backups").then((r) => r.data);
export const deleteBackup = (filename: string) => api.delete<{ message: string }>(`/backups/${filename}`).then((r) => r.data);
export const restoreBackup = (filename: string) => api.post<{ message: string }>(`/backups/${filename}/restore`).then((r) => r.data);
export const getBackupDownloadUrl = (filename: string) => {
  const base = (import.meta as any).env?.VITE_API_URL || "http://localhost:8000";
  return `${base}/backups/${filename}/download`;
};

// --- Attachments ---

export interface Attachment {
  id: number;
  entity_type: string;
  entity_id: number;
  category: string;
  original_filename: string;
  stored_filename: string;
  content_type: string;
  file_size_bytes: number;
  file_hash_sha256: string;
  description?: string | null;
  created_at: string;
  created_by: string;
}

export const uploadAttachment = (formData: FormData) =>
  api
    .post<Attachment>("/attachments/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);

export const getEntityAttachments = (entityType: string, entityId: number) =>
  api.get<Attachment[]>(`/attachments/entity/${entityType}/${entityId}`).then((r) => r.data);

export const deleteAttachment = (id: number) =>
  api.delete<{ message: string }>(`/attachments/${id}`).then((r) => r.data);

export const fetchAttachmentBlob = async (
  id: number,
  mode: "preview" | "download" = "preview"
): Promise<{ blob: Blob; contentType: string }> => {
  const token = localStorage.getItem("token");
  const base = (import.meta as any).env?.VITE_API_URL || "http://localhost:8000";
  const res = await fetch(`${base}/attachments/${id}/${mode}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error(`Failed to load document (${res.status})`);
  }
  const blob = await res.blob();
  const contentType = res.headers.get("content-type") || "application/octet-stream";
  return { blob, contentType };
};


