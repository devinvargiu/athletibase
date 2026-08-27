import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import AuditSection from "./AuditSection";
import { renderWithProviders } from "../test/test-utils";

describe("<AuditSection />", () => {
  it("renders creator and editor audit details", () => {
    renderWithProviders(
      <AuditSection
        createdAt="2026-01-01T12:00:00Z"
        createdBy="admin@admin.it"
        updatedAt="2026-02-01T15:00:00Z"
        updatedBy="manager@admin.it"
      />
    );

    expect(screen.getByText(/admin@admin.it/i)).toBeInTheDocument();
    expect(screen.getByText(/manager@admin.it/i)).toBeInTheDocument();
  });
});
