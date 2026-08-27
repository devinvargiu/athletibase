import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import UsersPage from "./UsersPage";
import { renderWithProviders } from "../test/test-utils";

describe("<UsersPage />", () => {
  it("renders users administration page header", () => {
    renderWithProviders(<UsersPage />);
    expect(screen.getByRole("heading", { name: /Utenti|Users/i })).toBeInTheDocument();
  });
});
