import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import KpiCard from "./KpiCard";
import { renderWithProviders } from "../../test/test-utils";

describe("<KpiCard />", () => {
  it("renders label, value, subLabel and handles click", async () => {
    const handleClick = vi.fn();
    renderWithProviders(
      <KpiCard
        icon={<span>Icon</span>}
        label="ATLETI"
        value={42}
        subLabel="Atleti attivi"
        onClick={handleClick}
      />
    );

    expect(screen.getByText("ATLETI")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.getByText("Atleti attivi")).toBeInTheDocument();

    await userEvent.click(screen.getByText("ATLETI"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
