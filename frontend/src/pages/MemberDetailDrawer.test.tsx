import { describe, it, expect } from "vitest";
import MemberDetailDrawer from "./MemberDetailDrawer";
import { renderWithProviders } from "../test/test-utils";

describe("<MemberDetailDrawer />", () => {
  it("renders detail drawer component without crashing", () => {
    const { container } = renderWithProviders(<MemberDetailDrawer />, {
      route: "/athletes/1",
    });
    expect(container).toBeDefined();
  });
});
