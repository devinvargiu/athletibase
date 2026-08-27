import React from "react";
import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { BrandingProvider, useBranding, getSportPreset, SPORT_PRESETS } from "./BrandingContext";

describe("BrandingContext & Presets", () => {
  it("returns correct presets for known sports", () => {
    const baseball = getSportPreset("baseball");
    expect(baseball.name).toBe("Baseball & Softball");
    expect(baseball.emoji).toBe("⚾");

    const soccer = getSportPreset("soccer");
    expect(soccer.emoji).toBe("⚽");

    const fallback = getSportPreset("unknown_sport");
    expect(fallback).toBeDefined();
    expect(fallback.id).toBe(SPORT_PRESETS[0].id);
  });

  it("provides default branding values", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <BrandingProvider>{children}</BrandingProvider>
    );

    const { result } = renderHook(() => useBranding(), { wrapper });
    expect(result.current.branding.app_name).toBe("AthletiBase");
    expect(result.current.sportPreset).toBeDefined();
  });
});
