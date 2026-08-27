import { describe, it, expect } from "vitest";
import MemberFormPage from "./MemberFormPage";
import { renderWithProviders } from "../test/test-utils";

describe("<MemberFormPage />", () => {
  it("renders new member form component without crashing", () => {
    const { container } = renderWithProviders(<MemberFormPage />);
    expect(container).toBeDefined();
  });
});
