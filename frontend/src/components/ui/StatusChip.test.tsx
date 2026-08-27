import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import StatusChip, { getFeeStatus } from "./StatusChip";
import { renderWithProviders } from "../../test/test-utils";

describe("<StatusChip /> and getFeeStatus", () => {
  it("computes fee status correctly", () => {
    expect(getFeeStatus(null)).toBe("notSet");

    // Past date -> expired
    expect(getFeeStatus("2020-01-01")).toBe("expired");

    // Far future date -> valid
    expect(getFeeStatus("2099-12-31")).toBe("valid");
  });

  it("renders status chip label", () => {
    renderWithProviders(<StatusChip expiry={null} />);
    expect(screen.getByText(/Not set|Non impostata/i)).toBeInTheDocument();
  });
});
