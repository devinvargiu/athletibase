import { useEffect } from "react";
import { useParams, Navigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchMembersRequest } from "../store/slices/membersSlice";
import { getMemberVariant } from "../utils/memberRoles";

// Legacy /members/:id links (Groups, post-save redirects) funnel through here
// and land on the matching /athletes/:id or /staff/:id drawer route.
export default function MemberDetailRedirect() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector((s) => s.members);

  const memberId = parseInt(id ?? "", 10);
  const member = items.find((m) => m.id === memberId);

  useEffect(() => {
    if (!member && !loading) dispatch(fetchMembersRequest());
  }, [member, loading, dispatch]);

  if (!member) return null;

  const variant = getMemberVariant(member);
  return <Navigate to={`/${variant}/${member.id}`} replace />;
}
