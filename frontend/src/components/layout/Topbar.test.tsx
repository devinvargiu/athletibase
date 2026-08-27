import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Topbar from "./Topbar";
import { renderWithProviders } from "../../test/test-utils";

describe("<Topbar />", () => {
  it("renders mobile menu button when showMobileMenuButton is true", async () => {
    const handleMenuClick = vi.fn();
    renderWithProviders(
      <Topbar onMobileMenuClick={handleMenuClick} showMobileMenuButton={true} />
    );

    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
    await userEvent.click(button);
    expect(handleMenuClick).toHaveBeenCalledTimes(1);
  });
});
