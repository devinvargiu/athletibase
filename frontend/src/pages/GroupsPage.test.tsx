import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import GroupsPage from "./GroupsPage";
import { renderWithProviders } from "../test/test-utils";

describe("<GroupsPage />", () => {
  it("renders groups list header", () => {
    renderWithProviders(<GroupsPage />);
    expect(screen.getByRole("heading", { name: /Gruppi|Groups/i })).toBeInTheDocument();
  });
});
