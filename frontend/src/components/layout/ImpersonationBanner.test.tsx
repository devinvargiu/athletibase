import { describe, it, expect } from "vitest";
import ImpersonationBanner from "./ImpersonationBanner";
import { renderWithProviders } from "../../test/test-utils";

describe("<ImpersonationBanner />", () => {
  it("renders nothing when user is not impersonated", () => {
    const { container } = renderWithProviders(<ImpersonationBanner />);
    expect(container.firstChild).toBeNull();
  });
});
