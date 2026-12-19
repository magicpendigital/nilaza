import { requestAccountDeletion } from "../backendClient";

// Lot 1.1 (2026-12-18): the app side of account deletion (account-delete, nilaza.account-delete.v1).
describe("requestAccountDeletion", () => {
  let mockFetch: jest.Mock;
  const signedIn = { baseUrl: "https://api.example.com", authToken: "fake-test-token", apiKey: "fake-anon-key", timeoutMs: 1000 };

  beforeEach(() => {
    mockFetch = jest.fn();
    global.fetch = mockFetch;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("asks nothing of the server when nobody is signed in or the backend is missing", async () => {
    await expect(requestAccountDeletion({ baseUrl: "https://api.example.com", timeoutMs: 1000 })).resolves.toBe("authentication_required");
    await expect(requestAccountDeletion({ authToken: "fake-test-token", timeoutMs: 1000 })).resolves.toBe("authentication_required");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("sends only the machine confirmation token with the person's own token", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ schemaVersion: "nilaza.account-delete.v1", status: "completed" }) });
    await expect(requestAccountDeletion(signedIn)).resolves.toBeNull();
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];
    expect(String(url)).toContain("account");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer fake-test-token");
    expect(init.headers.apikey).toBe("fake-anon-key");
    expect(JSON.parse(init.body)).toEqual({ confirm: "delete-my-account" });
  });

  it("never treats an answer without status completed as a deletion", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ status: "requested" }) });
    await expect(requestAccountDeletion(signedIn)).resolves.toBe("deletion_unavailable");
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => { throw new Error("not json"); } });
    await expect(requestAccountDeletion(signedIn)).resolves.toBe("deletion_unavailable");
  });

  it("passes the server error code through so the app keeps the account signed in", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 502, json: async () => ({ error: "deletion_incomplete", retry: true }) });
    await expect(requestAccountDeletion(signedIn)).resolves.toBe("deletion_incomplete");
    mockFetch.mockResolvedValueOnce({ ok: false, status: 403, json: async () => ({ error: "staff_account_requires_owner_review" }) });
    await expect(requestAccountDeletion(signedIn)).resolves.toBe("staff_account_requires_owner_review");
  });

  it("reports a network failure as unavailable instead of throwing", async () => {
    mockFetch.mockRejectedValueOnce(new Error("offline"));
    await expect(requestAccountDeletion(signedIn)).resolves.toBe("deletion_unavailable");
  });
});
