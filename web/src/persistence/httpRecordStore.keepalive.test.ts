import { describe, expect, it } from "vitest";

const storeModule = "./httpRecordStore";

describe("httpRecordStore keepalive", () => {
  it("PUT is sent with keepalive true", async () => {
    const inits: Array<RequestInit | undefined> = [];
    const fetchStub = async (_url: string, init?: RequestInit) => {
      inits.push(init);
      return new Response(JSON.stringify({ key: "k", stored_at: "2026-01-01T00:00:00Z" }), { status: 200 });
    };
    const { createHttpRecordStore } = await import(/* @vite-ignore */ storeModule);

    await createHttpRecordStore({ fetch: fetchStub, baseUrl: "http://api.example.test" }).put("k", { a: 1 });

    expect(inits[0]?.method).toBe("PUT");
    expect(inits[0]?.keepalive).toBe(true);
  });
});
