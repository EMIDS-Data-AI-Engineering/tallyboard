// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";

const triggersModule = "./syncRetryTriggers";

async function install() {
  const { installSyncRetries } = await import(/* @vite-ignore */ triggersModule);
  const persistence = { retryPending: vi.fn().mockResolvedValue([]) };
  const cleanup = installSyncRetries(persistence);
  return { persistence, cleanup };
}

describe("syncRetryTriggers", () => {
  it("retries pending games at start and on the online event", async () => {
    const { persistence, cleanup } = await install();
    expect(persistence.retryPending).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new Event("online"));

    expect(persistence.retryPending).toHaveBeenCalledTimes(2);
    cleanup();
  });

  it("cleanup removes the online listener", async () => {
    const { persistence, cleanup } = await install();

    cleanup();
    window.dispatchEvent(new Event("online"));

    expect(persistence.retryPending).toHaveBeenCalledTimes(1);
  });
});
