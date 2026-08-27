import { describe, it, expect } from "vitest";
import { getApiError } from "./api";

describe("api module & getApiError", () => {
  it("extracts error details from Axios error objects", () => {
    const errorWithStringDetail = {
      isAxiosError: true,
      response: {
        data: {
          detail: "Invalid credentials provided",
        },
      },
    };
    expect(getApiError(errorWithStringDetail)).toBe("Invalid credentials provided");

    const errorWithArrayDetail = {
      isAxiosError: true,
      response: {
        data: {
          detail: [{ msg: "Field required" }, { msg: "Invalid format" }],
        },
      },
    };
    expect(getApiError(errorWithArrayDetail)).toBe("Field required, Invalid format");

    // Generic error fallback
    expect(getApiError(new Error("Network Error"))).toBe("Unexpected error");
  });
});
