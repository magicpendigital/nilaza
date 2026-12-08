import { requestHandoffSummary } from "../../../backendClient";

const options = { baseUrl: "https://api.example.com", apiKey: "k" };
const input = {
  language: "vi" as const,
  persona: { id: "1", slug: "test", type: "historical_figure", name: "Test", displayRole: "Role", sourceInspiration: "Src", transparencyNote: "Note" },
  sanitizedHistory: [{ role: "user" as const, text: "xin chào" }]
} as Parameters<typeof requestHandoffSummary>[0];

describe("requestHandoffSummary", () => {
  let mockFetch: jest.Mock;
  beforeEach(() => { mockFetch = jest.fn(); global.fetch = mockFetch; });

  it("asks the persona-chat function for a summary and returns it", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ summary: "  Người dùng đang phân vân chuyện đổi việc.  ", reason: "ok" }) });
    await expect(requestHandoffSummary(input, options)).resolves.toBe("Người dùng đang phân vân chuyện đổi việc.");
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe("https://api.example.com/ai/persona-chat");
    expect(JSON.parse(init.body)).toMatchObject({ action: "handoff_summary", language: "vi" });
  });

  it("returns null on a null, empty, too long or unreadable summary", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ summary: null, reason: "too_short" }) });
    await expect(requestHandoffSummary(input, options)).resolves.toBeNull();
    mockFetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ summary: "   " }) });
    await expect(requestHandoffSummary(input, options)).resolves.toBeNull();
    mockFetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ summary: "x".repeat(601) }) });
    await expect(requestHandoffSummary(input, options)).resolves.toBeNull();
    mockFetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => { throw new SyntaxError("bad"); } });
    await expect(requestHandoffSummary(input, options)).resolves.toBeNull();
  });

  it("returns null when the network fails or the server refuses (the last three messages are used instead)", async () => {
    mockFetch.mockRejectedValueOnce(new TypeError("Network request failed"));
    await expect(requestHandoffSummary(input, options)).resolves.toBeNull();
    mockFetch.mockResolvedValueOnce({ ok: false, status: 429, json: async () => ({ error: "daily_limit_reached" }) });
    await expect(requestHandoffSummary(input, options)).resolves.toBeNull();
  });

  it("sends nothing when there is no backend address", async () => {
    await expect(requestHandoffSummary(input, {})).resolves.toBeNull();
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
