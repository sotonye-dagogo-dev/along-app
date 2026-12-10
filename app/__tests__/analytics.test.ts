import { sendGAEvent } from "@next/third-parties/google";
import { trackAnalyticsEvent } from "@/app/lib/analytics";

jest.mock("@next/third-parties/google", () => ({
  sendGAEvent: jest.fn(),
}));

const mockedSendGAEvent = jest.mocked(sendGAEvent);

describe("trackAnalyticsEvent", () => {
  const originalGaId = process.env.NEXT_PUBLIC_GA_ID;

  beforeEach(() => {
    mockedSendGAEvent.mockClear();
    process.env.NEXT_PUBLIC_GA_ID = "G-TEST123456";
  });

  afterEach(() => {
    if (originalGaId === undefined) delete process.env.NEXT_PUBLIC_GA_ID;
    else process.env.NEXT_PUBLIC_GA_ID = originalGaId;
  });

  it("sends a typed event with its parameters", () => {
    trackAnalyticsEvent("route_shared", { method: "clipboard" });

    expect(mockedSendGAEvent).toHaveBeenCalledWith("event", "route_shared", {
      method: "clipboard",
    });
  });

  it("sends events without optional parameters", () => {
    trackAnalyticsEvent("sign_up");

    expect(mockedSendGAEvent).toHaveBeenCalledWith("event", "sign_up", {});
  });

  it("does not send events when GA is not configured", () => {
    process.env.NEXT_PUBLIC_GA_ID = "";

    trackAnalyticsEvent("route_searched", { result_count: 0 });

    expect(mockedSendGAEvent).not.toHaveBeenCalled();
  });
});
