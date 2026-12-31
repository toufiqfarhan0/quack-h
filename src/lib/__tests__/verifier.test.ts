import { describe, expect, it } from "vitest";
import { sanitizeSecretText } from "@/lib/produck-mcp";
import {
  buildCreditFailoverPayload,
  parseDefiLlamaProtocolReceipt,
  parseYoutubeTimedTextXml,
  repairPayloadFromQuirk,
  sanitizeExternalUrl,
  sanitizeRepairedPayload,
} from "@/lib/verifier";
import {
  buildCompactTranscriptText,
  extractYoutubeId,
  formatTimestamp,
  parseManualTranscript,
} from "@/lib/youtube";

describe("youtube utilities", () => {
  it("extracts valid 11-character IDs from standard, short, and shorts URLs while rejecting plain words", () => {
    expect(extractYoutubeId("https://www.youtube.com/watch?v=aircAruvnKk")).toBe("aircAruvnKk");
    expect(extractYoutubeId("https://youtu.be/jNQXAC9IVRw?t=10")).toBe("jNQXAC9IVRw");
    expect(extractYoutubeId("https://youtube.com/shorts/aircAruvnKk")).toBe("aircAruvnKk");
    expect(extractYoutubeId("hello_world")).toBeNull();
    expect(extractYoutubeId("information")).toBeNull();
    expect(extractYoutubeId("not-a-url")).toBeNull();
  });

  it("formats timestamps accurately across seconds, minutes, and hours", () => {
    expect(formatTimestamp(0)).toBe("00:00");
    expect(formatTimestamp(85)).toBe("01:25");
    expect(formatTimestamp(3661)).toBe("1:01:01");
  });

  it("parses bracketed timestamp transcripts into millisecond segments", () => {
    const segs = parseManualTranscript(
      "[00:22] Reliance trades above 1200\n[01:05] Bitcoin is above 90000"
    );
    expect(segs).toHaveLength(2);
    expect(segs[0].offsetMs).toBe(22_000);
    expect(segs[1].offsetMs).toBe(65_000);
  });

  it("compacts oversized transcripts while prioritizing spoken numeric segments (ignoring [MM:SS] digits)", () => {
    const many = Array.from({ length: 120 }, (_, i) => ({
      offsetMs: i * 10_000,
      durationMs: 10_000,
      text:
        i >= 80 && i % 5 === 0
          ? `Stock price is $${100 + i} today.`
          : "Generic commentary without data ".repeat(4),
    }));
    const compact = buildCompactTranscriptText(many, 1200);
    expect(compact.length).toBeLessThanOrEqual(1200);
    expect(compact).toContain("$180");
    expect(compact).not.toContain("Generic commentary");
  });
});

describe("Slide 3/6 quirk repair loop (verified live quirks)", () => {
  it("repairs Supadata 502 composio_tool_failed by injecting mode='native'", () => {
    const payload = {
      route_id: "supadata:get:/transcript",
      query: { url: "https://www.youtube.com/watch?v=jNQXAC9IVRw" },
    };
    const fix = repairPayloadFromQuirk("supadata:get:/transcript", payload, {
      error: "composio_tool_failed",
    });
    expect(fix).not.toBeNull();
    expect(fix?.repaired.query).toEqual({
      url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
      mode: "native",
      lang: "en",
    });
  });

  it("repairs Open-Meteo 400 preflight_failed by coercing numeric lat/lon to strings", () => {
    const payload = {
      route_id: "open-meteo:get:/v1/forecast",
      query: { latitude: 19.076, longitude: 72.8777, current: "temperature_2m" },
    };
    const fix = repairPayloadFromQuirk("open-meteo:get:/v1/forecast", payload, {
      error: "preflight_failed",
      errors: [
        { field: "query.latitude", expected: "string", received: "number" },
        { field: "query.longitude", expected: "string", received: "number" },
      ],
    });
    expect(fix).not.toBeNull();
    expect(fix?.repaired.query).toEqual({
      latitude: "19.076",
      longitude: "72.8777",
      current: "temperature_2m",
    });
  });

  it("strips unrecognized query params like 'limit' on NWS 400 responses", () => {
    const payload = {
      route_id: "nws:get:/alerts/active",
      query: { area: "CA", limit: "2" },
    };
    const fix = repairPayloadFromQuirk(
      "nws:get:/alerts/active",
      payload,
      '{"parameterErrors":[{"parameter":"query.limit","message":"Query parameter \\"limit\\" is not recognized"}]}'
    );
    expect(fix).not.toBeNull();
    expect(fix?.repaired.query).toEqual({ area: "CA" });
  });
});

describe("Security & data-integrity guards", () => {
  it("blocks LLM prompt-injected route_id pivoting and strips headers/__proto__", () => {
    const pivoted = sanitizeRepairedPayload(
      { route_id: "stripe:post:/v1/charges", body: { amount: 9999 } },
      "open-meteo:get:/v1/forecast"
    );
    expect(pivoted).toBeNull();

    const withHeaders = sanitizeRepairedPayload(
      {
        route_id: "open-meteo:get:/v1/forecast",
        headers: { Authorization: "Bearer evil" },
        query: { latitude: "19.076", longitude: "72.8777" },
      },
      "open-meteo:get:/v1/forecast"
    );
    expect(withHeaders).toEqual({
      route_id: "open-meteo:get:/v1/forecast",
      query: { latitude: "19.076", longitude: "72.8777" },
    });
    expect("headers" in (withHeaders ?? {})).toBe(false);
  });

  it("extracts active TVL cleanly from a truncated DefiLlama JSON string", () => {
    const truncated =
      '{"id":"parent#aave","name":"Aave","symbol":"AAVE","url":"https://aave.com","currentChainTvls":{"Ethereum":12045654895,"Avalanche":253054093,"Ethereum-borrowed":8229539509},"tvl":[{"date":1730160000,"total';
    const parsed = parseDefiLlamaProtocolReceipt(truncated);
    expect(parsed).not.toBeNull();
    expect(parsed?.name).toBe("Aave");
    expect(parsed?.totalActiveTvlBillions).toBeCloseTo(12.3, 1);
  });

  it("rejects non-http(s) URLs and redacts Bearer tokens and query api_key secrets", () => {
    expect(sanitizeExternalUrl("https://www.sec.gov/10k")).toBe("https://www.sec.gov/10k");
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeExternalUrl("data:text/html,hi")).toBeUndefined();
    expect(sanitizeSecretText("Auth failed for Bearer pk_live_secret123")).toBe(
      "Auth failed for Bearer [REDACTED]"
    );
    expect(sanitizeSecretText("Upstream error https://api.test/q?api_key=abc123&x=1")).toBe(
      "Upstream error https://api.test/q?api_key=[REDACTED]&x=1"
    );
  });

  it("parses YouTube timedtext XML caption tracks cleanly as failover", () => {
    const xml =
      '<?xml version="1.0"?><timedtext format="3"><body><p t="4220" d="1180">This is a &quot;28x28&quot; digit &amp; grid.</p></body></timedtext>';
    const segs = parseYoutubeTimedTextXml(xml);
    expect(segs).toEqual([
      { offsetMs: 4220, durationMs: 1180, text: 'This is a "28x28" digit & grid.' },
    ]);
  });

  it("pivots 402 out_of_credits instant failures to zero-credit public Produck routes with URL-encoded titles", () => {
    expect(
      buildCreditFailoverPayload({
        domain: "web_fact",
        entity: "React (JavaScript library)",
        symbolOrId: "React",
      })
    ).toEqual({
      route_id: "wikipedia:get:/page/summary/{title}",
      path_params: { title: "React" },
    });
    expect(
      buildCreditFailoverPayload({
        domain: "fx",
        entity: "USD/INR",
        symbolOrId: "USD/INR",
      })
    ).toEqual({
      route_id: "wikipedia:get:/page/summary/{title}",
      path_params: { title: "USD%2FINR" },
    });
    expect(
      buildCreditFailoverPayload({
        domain: "research_paper",
        entity: "retrieval augmented generation",
        symbolOrId: "rag",
      })
    ).toEqual({
      route_id: "openalex:get:/works",
      query: { search: "retrieval augmented generation", "per-page": "3" },
    });
  });
});
