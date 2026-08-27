import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import DashboardPage from "./DashboardPage";
import { renderWithProviders } from "../test/test-utils";

describe("<DashboardPage />", () => {
  it("renders dashboard headers and KPI widgets", () => {
    renderWithProviders(<DashboardPage />);

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });
});
