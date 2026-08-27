import { useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchMembersRequest,
  createMemberRequest,
  updateMemberRequest,
  resetSaveStatus,
} from "../store/slices/membersSlice";
import MemberForm from "../components/MemberForm";
import { MemberPayload } from "../api";

export default function MemberFormPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { items, loading, saveStatus, saveError } = useAppSelector((s) => s.members);

  const isEditing = !!id;
  const member = id ? items.find((m) => m.id === parseInt(id, 10)) : undefined;

  const back = searchParams.get("back") ?? "athletes";
  const roleParam = searchParams.get("role");

  const STAFF_ROLES = new Set(["coach", "manager", "companion", "board_member", "supporter"]);
  const variant: "athletes" | "staff" = isEditing
    ? (member?.association_role && STAFF_ROLES.has(member.association_role) ? "staff" : "athletes")
    : (back === "staff" ? "staff" : "athletes");

  const EMPTY: MemberPayload = {
    first_name: "", last_name: "", date_of_birth: "", is_registered: false,
    ...(roleParam ? { association_role: roleParam } : {}),
  };

  useEffect(() => {
    dispatch(resetSaveStatus());
  }, [dispatch]);

  useEffect(() => {
    if (isEditing && items.length === 0 && !loading) {
      dispatch(fetchMembersRequest());
    }
  }, [isEditing, items.length, loading, dispatch]);

  useEffect(() => {
    if (saveStatus === "saved") {
      dispatch(resetSaveStatus());
      if (isEditing && id) {
        navigate(`/members/${id}`);
      } else {
        navigate(`/${back}`);
      }
    }
  }, [saveStatus, dispatch, navigate, isEditing, id, back]);

  if (isEditing && loading && !member) {
    return <div style={loadStyle}>…</div>;
  }

  const initial: MemberPayload = member
    ? {
        first_name: member.first_name,
        last_name: member.last_name,
        date_of_birth: member.date_of_birth,
        sex: member.sex,
        birth_place: member.birth_place,
        birth_province: member.birth_province,
        nationality: member.nationality,
        phone: member.phone,
        fiscal_code: member.fiscal_code,
        id_card_number: member.id_card_number,
        id_card_expiry: member.id_card_expiry,
        address_residence: member.address_residence,
        address_domicile: member.address_domicile,
        email: member.email,
        allergies: member.allergies,
        has_104_certification: member.has_104_certification,
        law_article: member.law_article,
        is_minor: member.is_minor,
        kit_size: member.kit_size,
        association_role: member.association_role,
        jersey_number: member.jersey_number,
        fibs_card_number: member.fibs_card_number,
        medical_certificate_expiry: member.medical_certificate_expiry,
        is_registered: member.is_registered,
        parents: member.parents.map((p) => ({
          first_name: p.first_name,
          last_name: p.last_name,
          phone: p.phone,
          fiscal_code: p.fiscal_code,
          relationship_type: p.relationship_type,
        })),
      }
    : EMPTY;

  const handleSubmit = (payload: MemberPayload) => {
    if (isEditing && member) {
      dispatch(updateMemberRequest({ id: member.id, payload }));
    } else {
      dispatch(createMemberRequest(payload));
    }
  };

  const handleCancel = () => {
    if (isEditing && id) {
      navigate(`/members/${id}`);
    } else {
      navigate(`/${back}`);
    }
  };

  return (
    <>
      {saveError && <div style={errStyle}>{saveError}</div>}
      <MemberForm
        initial={initial}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isEditing={isEditing}
        variant={variant}
      />
    </>
  );
}

const loadStyle: React.CSSProperties = { padding: "40px", textAlign: "center", color: "#888", fontSize: "18px" };
const errStyle: React.CSSProperties = {
  background: "#ffe0e0", border: "1px solid #e63946", color: "#c0392b",
  padding: "12px 16px", borderRadius: "6px", marginBottom: "20px",
};
