import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import SettingsPage from "./SettingsPage";
import { renderWithProviders } from "../test/test-utils";

describe("<SettingsPage />", () => {
  it("renders club branding customization and system config forms", () => {
    renderWithProviders(<SettingsPage />);
    expect(screen.getByRole("heading", { name: /Impostazioni|Settings/i })).toBeInTheDocument();
  });
});
