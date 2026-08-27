import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import LoginPage from "./LoginPage";
import { renderWithProviders } from "../test/test-utils";

describe("<LoginPage />", () => {
  it("renders email and password inputs and submit button", () => {
    renderWithProviders(<LoginPage />);

    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Accedi|Sign In|Log In/i })).toBeInTheDocument();
  });
});
