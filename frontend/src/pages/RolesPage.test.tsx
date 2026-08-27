import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import RolesPage from "./RolesPage";
import { renderWithProviders } from "../test/test-utils";

describe("<RolesPage />", () => {
  it("renders roles and permissions page", () => {
    renderWithProviders(<RolesPage />);
    expect(screen.getByRole("heading", { name: /Ruoli|Roles/i })).toBeInTheDocument();
  });
});
