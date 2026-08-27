import { describe, it, expect } from "vitest";
import membersReducer, {
  fetchMembersRequest,
  fetchMembersSuccess,
  fetchMembersFailure,
  createMemberRequest,
  saveMemberSuccess,
  saveMemberFailure,
  deleteMemberSuccess,
  resetSaveStatus,
} from "./membersSlice";
import { Member } from "../../api";

const sampleMember: Member = {
  id: 1,
  first_name: "Luca",
  last_name: "Bianchi",
  date_of_birth: "2010-01-01",
  birth_place: null,
  birth_province: null,
  nationality: null,
  sex: null,
  phone: null,
  fiscal_code: null,
  id_card_number: null,
  id_card_expiry: null,
  address_residence: null,
  address_domicile: null,
  email: null,
  allergies: null,
  has_104_certification: false,
  law_article: null,
  is_minor: true,
  kit_size: null,
  association_role: "athlete",
  jersey_number: null,
  fibs_card_number: null,
  medical_certificate_expiry: null,
  membership_fee_expiry: null,
  is_registered: false,
  parents: [],
  created_at: "2026-01-01T00:00:00Z",
  created_by: "admin@admin.it",
  updated_at: null,
  updated_by: null,
};

describe("membersSlice", () => {
  it("handles fetchMembers actions", () => {
    const state1 = membersReducer(undefined, fetchMembersRequest());
    expect(state1.loading).toBe(true);
    expect(state1.error).toBeNull();

    const state2 = membersReducer(state1, fetchMembersSuccess([sampleMember]));
    expect(state2.loading).toBe(false);
    expect(state2.items).toHaveLength(1);

    const state3 = membersReducer(state1, fetchMembersFailure("Failed to load"));
    expect(state3.loading).toBe(false);
    expect(state3.error).toBe("Failed to load");
  });

  it("handles create, update, delete and reset save status", () => {
    let state = membersReducer(undefined, createMemberRequest({ first_name: "Luca", last_name: "Bianchi", date_of_birth: "2010-01-01" }));
    expect(state.saveStatus).toBe("saving");

    state = membersReducer(state, saveMemberSuccess());
    expect(state.saveStatus).toBe("saved");

    state = membersReducer({ ...state, items: [sampleMember] }, deleteMemberSuccess(1));
    expect(state.items).toHaveLength(0);

    state = membersReducer(state, saveMemberFailure("Save error"));
    expect(state.saveStatus).toBe("error");
    expect(state.saveError).toBe("Save error");

    state = membersReducer(state, resetSaveStatus());
    expect(state.saveStatus).toBe("idle");
  });
});
