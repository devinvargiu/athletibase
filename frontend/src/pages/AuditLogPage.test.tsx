import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import AuditLogPage from "./AuditLogPage";
import { renderWithProviders } from "../test/test-utils";

describe("<AuditLogPage />", () => {
  it("renders audit logs header", () => {
    renderWithProviders(<AuditLogPage />);
    expect(screen.getByRole("heading", { name: /Log|Audit/i })).toBeInTheDocument();
  });
});
