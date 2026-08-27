import { describe, it, expect } from "vitest";
import UserPreferencesPage from "./UserPreferencesPage";
import { renderWithProviders } from "../test/test-utils";

describe("<UserPreferencesPage />", () => {
  it("renders user preferences component", () => {
    const { container } = renderWithProviders(<UserPreferencesPage />);
    expect(container).toBeDefined();
  });
});
