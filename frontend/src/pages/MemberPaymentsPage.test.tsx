import { describe, it, expect } from "vitest";
import MemberPaymentsPage from "./MemberPaymentsPage";
import { renderWithProviders } from "../test/test-utils";

describe("<MemberPaymentsPage />", () => {
  it("renders member payments component without crashing", () => {
    const { container } = renderWithProviders(<MemberPaymentsPage memberId={1} isMinor={false} />);
    expect(container).toBeDefined();
  });
});
