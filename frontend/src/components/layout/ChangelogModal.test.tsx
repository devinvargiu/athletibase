import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChangelogModal from "../ChangelogModal";
import { renderWithProviders } from "../../test/test-utils";

describe("<ChangelogModal />", () => {
  it("renders changelog modal and close button", async () => {
    const handleClose = vi.fn();
    renderWithProviders(<ChangelogModal onClose={handleClose} />);

    expect(screen.getAllByText(/Changelog/i).length).toBeGreaterThan(0);
    const closeBtn = screen.getByRole("button", { name: "✕" });
    expect(closeBtn).toBeInTheDocument();
    await userEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
