// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";

const triggersModule = "./syncRetryTriggers";

async function install() {
  const { installSyncRetries } = await import(/* @vite-ignore */ triggersModule);
  const persistence = { retryPending: vi.fn().mockResolvedValue([]) };
  const cleanup = installSyncRetries(persistence);
  return { persistence, cleanup };
}

describe("syncRetryTriggers on pagehide", () => {
  it("pagehide retries pending syncs and cleanup removes the listener", async () => {
    const { persistence, cleanup } = await install();
    expect(persistence.retryPending).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new Event("pagehide"));
    expect(persistence.retryPending).toHaveBeenCalledTimes(2);

    cleanup();
    window.dispatchEvent(new Event("pagehide"));
    expect(persistence.retryPending).toHaveBeenCalledTimes(2);
  });
});
