import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useWindowWidth } from "./useWindowWidth";

describe("useWindowWidth", () => {
  it("returns the initial window width and updates on resize", () => {
    window.innerWidth = 1024;
    const { result } = renderHook(() => useWindowWidth());
    expect(result.current).toBe(1024);

    act(() => {
      window.innerWidth = 500;
      window.dispatchEvent(new Event("resize"));
    });

    expect(result.current).toBe(500);
  });
});
