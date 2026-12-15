import {
  disconnectDbRequest,
  getDbRequestStore,
  resolveWorkerConnectionString,
  runWithDbRequest,
} from "@/app/lib/db/requestContext";

describe("worker request-scoped DB context", () => {
  it("only selects Hyperdrive as the per-request connection string", () => {
    expect(
      resolveWorkerConnectionString({
        HYPERDRIVE: { connectionString: "postgres://hyperdrive.example/db" },
        DATABASE_URL: "postgres://raw.example/db",
      }),
    ).toBe("postgres://hyperdrive.example/db");

    expect(
      resolveWorkerConnectionString({
        DATABASE_URL: "postgres://raw.example/db",
      }),
    ).toBeUndefined();

    expect(
      resolveWorkerConnectionString({ HYPERDRIVE: { connectionString: "  " } }),
    ).toBeUndefined();
  });

  it("provides one store per request and clears the client on close", async () => {
    const disconnect = jest.fn(() => Promise.resolve());
    let seenBeforeClose: string | undefined;
    let seenAfterClose: string | undefined;

    await runWithDbRequest(
      { HYPERDRIVE: { connectionString: "postgres://hyperdrive.example/db" } },
      async (close) => {
        const store = getDbRequestStore();
        expect(store?.connectionString).toBe("postgres://hyperdrive.example/db");
        store!.client = { fake: true };
        store!.disconnect = disconnect;
        await close();
        seenBeforeClose = store?.connectionString;
        seenAfterClose = (store?.client as string | undefined) ?? "cleared";
        expect(getDbRequestStore()?.client).toBeUndefined();
      },
    );

    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(seenBeforeClose).toBe("postgres://hyperdrive.example/db");
    expect(seenAfterClose).toBe("cleared");
    expect(getDbRequestStore()).toBeUndefined();
  });

  it("keeps the storage on globalThis so duplicate bundles share it", async () => {
    await runWithDbRequest({}, async () => {
      expect(
        (globalThis as unknown as { __alongDbRequestStorage?: unknown })
          .__alongDbRequestStorage,
      ).toBeDefined();
    });
  });

  it("keeps the store empty without a Hyperdrive binding", async () => {
    await runWithDbRequest(
      { DATABASE_URL: "postgres://raw.example/db" },
      async (close) => {
        const store = getDbRequestStore();
        expect(store?.connectionString).toBeUndefined();
        const disconnect = jest.fn(() => Promise.resolve());
        store!.disconnect = disconnect;
        await close();
        expect(disconnect).toHaveBeenCalledTimes(1);
      },
    );
  });

  it("disconnectDbRequest is a no-op when no client was created", async () => {
    await expect(disconnectDbRequest()).resolves.toBeUndefined();
    await runWithDbRequest({}, async () => {
      await expect(disconnectDbRequest()).resolves.toBeUndefined();
    });
  });
});
