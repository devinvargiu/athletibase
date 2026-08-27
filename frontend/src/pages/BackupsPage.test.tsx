import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import BackupsPage from "./BackupsPage";
import { renderWithProviders } from "../test/test-utils";

describe("<BackupsPage />", () => {
  it("renders backups management page", () => {
    renderWithProviders(<BackupsPage />);
    expect(screen.getByRole("heading", { name: /Backup/i })).toBeInTheDocument();
  });
});
