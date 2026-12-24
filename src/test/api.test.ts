import { describe, expect, it } from "vitest";
import { FREE_RENEW_DAYS, canRenew, formatInr, getPlans, listServers, renewServer, serverAction, serverIdFor } from "@/lib/api";

describe("plans", () => {
  it("has a free plan at ₹0 and prices shown in rupees", () => {
    const free = getPlans().find((p) => p.id === "free");
    expect(free?.priceInr).toBe(0);
    expect(formatInr(0)).toBe("₹0");
    expect(formatInr(99)).toBe("₹99");
  });
});

describe("servers", () => {
  it("only free servers can be renewed", async () => {
    const all = await listServers();
    const free = all.find((s) => s.plan === "free");
    const paid = all.find((s) => s.plan !== "free");
    expect(free && canRenew(free)).toBe(true);
    expect(paid && canRenew(paid)).toBe(false);
    const renewed = await renewServer(free!.id);
    expect(renewed.expiresInDays).toBe(FREE_RENEW_DAYS);
    await expect(renewServer(paid!.id)).rejects.toThrow();
  });

  it("stop takes a server offline and start brings it back", async () => {
    const [first] = await listServers();
    const stopped = await serverAction(first!.id, "stop");
    expect(stopped.status).toBe("offline");
    expect(stopped.ramUsedMb).toBe(0);
    const started = await serverAction(first!.id, "start");
    expect(started.status).toBe("online");
  });

  it("gives the same server ID for the same bot and email", () => {
    expect(serverIdFor("My Bot", "a@b.co")).toBe(serverIdFor("my bot ", "A@B.co"));
    expect(serverIdFor("My Bot", "a@b.co")).toMatch(/^CX-[0-9A-F]{4}$/);
  });
});

describe("page opened after Google sign-in", () => {
  it("only allows the dashboard or the new-server page", async () => {
    const { safeAfterAuthPath } = await import("@/lib/api");
    expect(safeAfterAuthPath("/dashboard")).toBe("/dashboard");
    expect(safeAfterAuthPath("/new")).toBe("/new");
    expect(safeAfterAuthPath("https://evil.example")).toBeNull();
    expect(safeAfterAuthPath("//evil.example")).toBeNull();
    expect(safeAfterAuthPath(null)).toBeNull();
  });
});
