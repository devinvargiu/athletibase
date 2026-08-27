import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import MembersListPage from "./MembersListPage";
import { renderWithProviders } from "../test/test-utils";

describe("<MembersListPage />", () => {
  it("renders athletes list view with search filter", () => {
    renderWithProviders(<MembersListPage variant="athletes" />);

    expect(screen.getByPlaceholderText(/Cerca|Search/i)).toBeInTheDocument();
  });

  it("renders staff list view with search filter", () => {
    renderWithProviders(<MembersListPage variant="staff" />);

    expect(screen.getByPlaceholderText(/Cerca|Search/i)).toBeInTheDocument();
  });
});
