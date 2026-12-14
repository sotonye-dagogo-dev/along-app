/**
 * @jest-environment node
 */
import fs from "fs";
import path from "path";
import { NextRequest } from "next/server";
import { POST, GET } from "@/app/api/auth/[...path]/route";

const root = process.cwd();

describe("same-origin auth proxy", () => {
  const originalFetch = global.fetch;
  const originalUrl = process.env.AUTH_SERVICE_URL;

  afterEach(() => {
    global.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.AUTH_SERVICE_URL;
    else process.env.AUTH_SERVICE_URL = originalUrl;
    jest.restoreAllMocks();
  });

  it("returns a clear 503 when AUTH_SERVICE_URL is missing", async () => {
    delete process.env.AUTH_SERVICE_URL;
    const request = new NextRequest("https://alongng.com/api/auth/login", {
      method: "POST",
      body: "{}",
    });
    const response = await POST(request);
    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.error).toContain("AUTH_SERVICE_URL");
  });

  it("forwards method, query, body, cookies, and Set-Cookie values", async () => {
    process.env.AUTH_SERVICE_URL = "https://auth.alongng.com/";
    const fetchMock = jest.fn(async () => {
      const headers = new Headers();
      headers.append("set-cookie", "access_token=abc; Path=/; HttpOnly");
      headers.append("set-cookie", "refresh_token=def; Path=/; HttpOnly");
      headers.set("content-type", "application/json");
      headers.set("transfer-encoding", "chunked");
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers,
      });
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const request = new NextRequest(
      "https://alongng.com/api/auth/otp/resend?ref=1",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: "along_pref=en",
        },
        body: JSON.stringify({ email: "a@example.com" }),
      }
    );
    const response = await POST(request);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://auth.alongng.com/api/auth/otp/resend?ref=1");
    expect(init.method).toBe("POST");
    const headers = new Headers(init.headers);
    expect(headers.get("cookie")).toBe("along_pref=en");
    expect(headers.get("content-type")).toBe("application/json");
    const forwardedBody = await new Response(init.body as BodyInit).text();
    expect(forwardedBody).toBe(JSON.stringify({ email: "a@example.com" }));

    expect(response.status).toBe(200);
    expect(response.headers.getSetCookie()).toEqual([
      "access_token=abc; Path=/; HttpOnly",
      "refresh_token=def; Path=/; HttpOnly",
    ]);
    expect(response.headers.get("transfer-encoding")).toBeNull();
    expect(await response.json()).toEqual({ ok: true });
  });

  it("returns 503 when the upstream is unreachable", async () => {
    process.env.AUTH_SERVICE_URL = "https://auth.alongng.com";
    global.fetch = jest.fn(async () => {
      throw new Error("network down");
    }) as unknown as typeof fetch;
    const request = new NextRequest("https://alongng.com/api/auth/login");
    const response = await POST(request);
    expect(response.status).toBe(503);
  });

  it("leaves only non-hashed auth routes as static handlers", () => {
    const authDir = path.join(root, "app/api/auth");
    const entries = fs.readdirSync(authDir).sort();
    expect(entries).toEqual(
      expect.arrayContaining([
        "[...path]",
        "logout",
        "me",
        "refresh",
        "google",
        "link",
      ])
    );
    for (const moved of [
      "register",
      "login",
      "change-password",
      "reset-password",
      "forgot-password",
      "otp",
      "verify-email",
      "change-email",
    ]) {
      expect(entries).not.toContain(moved);
    }
    expect(fs.existsSync(path.join(authDir, "link/password"))).toBe(false);
    expect(fs.existsSync(path.join(authDir, "link/status"))).toBe(true);
  });

  it("accepts GET and forwards it without a body", async () => {
    process.env.AUTH_SERVICE_URL = "https://auth.alongng.com";
    const fetchMock = jest.fn(async () => new Response("ok", { status: 200 }));
    global.fetch = fetchMock as unknown as typeof fetch;
    const request = new NextRequest("https://alongng.com/api/auth/unknown");
    const response = await GET(request);
    expect(response.status).toBe(200);
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.method).toBe("GET");
    expect(init.body).toBeUndefined();
  });
});
