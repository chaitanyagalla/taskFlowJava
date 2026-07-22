import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "./apiClient";
import { tokenService } from "../auth/tokenService";

describe("apiRequest", () => {
  beforeEach(() => tokenService.clear());
  afterEach(() => vi.restoreAllMocks());

  it("adds the bearer token and unwraps a successful envelope", async () => {
    tokenService.set("test-token");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ success: true, data: { id: 7 }, timestamp: "now" }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    await expect(apiRequest<{ id: number }>("/example")).resolves.toEqual({ id: 7 });
    const headers = fetchMock.mock.calls[0]?.[1]?.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer test-token");
  });

  it("normalizes backend error envelopes", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ success: false, message: "Project not found", errorCode: "RESOURCE_NOT_FOUND", timestamp: "now" }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      ),
    );

    const request = apiRequest("/projects/99");
    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({ status: 404, errorCode: "RESOURCE_NOT_FOUND", message: "Project not found" });
  });
});
