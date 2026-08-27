import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import MembersTable from "./MembersTable";
import { Member } from "../api";
import { renderWithProviders } from "../test/test-utils";

const mockMembers: Member[] = [
  {
    id: 1,
    first_name: "Marco",
    last_name: "Rossi",
    date_of_birth: "2005-06-15",
    birth_place: "Milano",
    birth_province: "MI",
    nationality: "Italiana",
    sex: "M",
    phone: "3331112233",
    fiscal_code: "RSSMRC05H15F205Z",
    id_card_number: null,
    id_card_expiry: null,
    address_residence: "Via Roma 1",
    address_domicile: null,
    email: "marco.rossi@test.it",
    allergies: null,
    has_104_certification: false,
    law_article: null,
    is_minor: false,
    kit_size: "M",
    association_role: "athlete",
    jersey_number: 10,
    fibs_card_number: "12345",
    medical_certificate_expiry: "2027-01-01",
    membership_fee_expiry: "2027-01-01",
    is_registered: true,
    parents: [],
    created_at: "2026-01-01T00:00:00Z",
    created_by: "admin@admin.it",
    updated_at: null,
    updated_by: null,
  },
];

describe("<MembersTable />", () => {
  it("renders members in data grid", () => {
    const handleView = vi.fn();
    renderWithProviders(<MembersTable members={mockMembers} onView={handleView} />);

    expect(screen.getByText(/Rossi Marco/i)).toBeInTheDocument();
  });
});
