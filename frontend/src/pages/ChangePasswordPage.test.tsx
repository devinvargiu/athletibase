import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import ChangePasswordPage from "./ChangePasswordPage";
import { renderWithProviders } from "../test/test-utils";

describe("<ChangePasswordPage />", () => {
  it("renders change password form", () => {
    renderWithProviders(<ChangePasswordPage />);
    expect(screen.getByRole("heading", { name: /Cambia Password|Change Password/i })).toBeInTheDocument();
  });
});
