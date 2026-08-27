import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Sidebar from "./Sidebar";
import { renderWithProviders } from "../../test/test-utils";

describe("<Sidebar />", () => {
  it("renders dashboard and navigation links", () => {
    const handleClose = vi.fn();
    renderWithProviders(<Sidebar mobileOpen={false} onMobileClose={handleClose} />);

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });
});
