import { mapPersonaMessages, mergeById, mergePersonaMessages } from "../personalData";
import type { ChatMessage, Persona } from "../../types";

// Shapes follow the app: the device writes `nowId()` ids and its own clock, then adopts the server session id;
// ai-persona-chat inserts one user row and one guide row in one statement, so both share `created_at`.
const persona = { id: "figure-aristotle", slug: "aristotle" } as Persona;
const S1 = "11111111-1111-4111-8111-111111111111";
const S2 = "22222222-2222-4222-8222-222222222222";
const uuid = (n: number) => `aaaaaaaa-0000-4000-8000-${String(n).padStart(12, "0")}`;

function local(n: number, role: "user" | "guide", text: string, createdAt: string, sessionId = S1, extra: Record<string, string | boolean> = {}): ChatMessage {
  return { id: `1766570400${n}-9f3a${n}`, personaId: persona.id, role, text, createdAt, uiMetadata: { sessionId, clientRequestId: `c${n}`, ...extra } };
}
function row(n: number, role: "user" | "guide", content: string, created_at: string, session_id = S1) {
  return { id: uuid(n), session_id, user_id: "u", persona_id: "9b1d0000-0000-4000-8000-000000000001", persona_slug: "aristotle", role, content, language: "vi", prompt_version_id: null, moderation_status: "not_reviewed", created_at };
}
const mapped = (...rows: ReturnType<typeof row>[]) => mapPersonaMessages(rows, [persona]);
const texts = (messages: ChatMessage[]) => messages.map((message) => `${message.role}:${message.text}`);

const turn = [
  local(1, "user", "Mình đang rối", "2026-12-24T10:00:00.000Z"),
  local(2, "guide", "Kể mình nghe nhé", "2026-12-24T10:00:09.000Z")
];
const turnRows = [
  row(1, "user", "Mình đang rối", "2026-12-24T10:00:08.412345+00:00"),
  row(2, "guide", "Kể mình nghe nhé", "2026-12-24T10:00:08.412345+00:00")
];

it("comparing ids alone shows one turn twice after a sync (the reported bug)", () => {
  expect(mergeById(turn, mapped(...turnRows))).toHaveLength(4);
});

it("keeps one copy, with the device id, and stays stable across later syncs and restarts", () => {
  const once = mergePersonaMessages(turn, mapped(...turnRows));
  expect(once.map((message) => message.id)).toEqual(turn.map((message) => message.id));
  expect(once.map((message) => message.uiMetadata?.remoteId)).toEqual([uuid(1), uuid(2)]);
  const restored = JSON.parse(JSON.stringify(once)) as ChatMessage[];
  expect(mergePersonaMessages(restored, mapped(...turnRows))).toEqual(once);
});

it("cleans up copies an earlier sync already stored on the device", () => {
  const stored = mergeById(turn, mapped(...turnRows));
  expect(mergePersonaMessages(stored, mapped(...turnRows)).map((message) => message.id)).toEqual(turn.map((message) => message.id));
  // Even when this sync brings no row for them.
  expect(mergePersonaMessages(stored, [])).toHaveLength(2);
});

it("never merges the same text sent twice", () => {
  const twice = [
    local(1, "user", "ừ", "2026-12-24T10:00:00.000Z"), local(2, "guide", "Ừm", "2026-12-24T10:00:05.000Z"),
    local(3, "user", "ừ", "2026-12-24T10:00:20.000Z"), local(4, "guide", "Ừm", "2026-12-24T10:00:25.000Z")
  ];
  const merged = mergePersonaMessages(twice, mapped(
    row(1, "user", "ừ", "2026-12-24T10:00:04+00:00"), row(2, "guide", "Ừm", "2026-12-24T10:00:04+00:00"),
    row(3, "user", "ừ", "2026-12-24T10:00:24+00:00"), row(4, "guide", "Ừm", "2026-12-24T10:00:24+00:00")
  ));
  expect(merged.map((message) => message.uiMetadata?.remoteId)).toEqual([uuid(1), uuid(2), uuid(3), uuid(4)]);
});

it("pairs the server row with the attempt that was answered, keeping the earlier unanswered one", () => {
  const attempts = [
    local(1, "user", "Alo", "2026-12-24T10:00:00.000Z"),
    local(2, "user", "Alo", "2026-12-24T10:03:00.000Z"),
    local(3, "guide", "Mình đây", "2026-12-24T10:03:08.000Z")
  ];
  const merged = mergePersonaMessages(attempts, mapped(
    row(1, "user", "Alo", "2026-12-24T10:03:07+00:00"), row(2, "guide", "Mình đây", "2026-12-24T10:03:07+00:00")
  ));
  expect(merged).toHaveLength(3);
  expect(merged[0].uiMetadata?.remoteId).toBeUndefined();
  expect(merged[1].uiMetadata?.remoteId).toBe(uuid(1));
});

it("recognises a message retried hours later (Thử lại keeps the first device time)", () => {
  const retried = [local(1, "user", "Giúp mình", "2026-12-23T22:00:00.000Z"), local(2, "guide", "Được", "2026-12-24T07:00:06.000Z")];
  const merged = mergePersonaMessages(retried, mapped(
    row(1, "user", "Giúp mình", "2026-12-24T07:00:05+00:00"), row(2, "guide", "Được", "2026-12-24T07:00:05+00:00")
  ));
  expect(merged).toHaveLength(2);
});

it("joins the server session when the app was closed before the reply arrived, and places the reply after its question", () => {
  const unfinished = [
    local(1, "user", "Mình đang rối", "2026-12-24T10:00:00.000Z", "persona-figure-aristotle-1"),
    { ...local(2, "user", "Chuyện khác", "2026-12-24T12:00:00.000Z", "persona-figure-aristotle-2") }
  ];
  const merged = mergePersonaMessages(unfinished, mapped(...turnRows));
  expect(texts(merged)).toEqual(["user:Mình đang rối", "guide:Kể mình nghe nhé", "user:Chuyện khác"]);
  expect(merged[0].uiMetadata?.sessionId).toBe(S1);
  expect(merged[1].uiMetadata?.sessionId).toBe(S1);
  expect(merged[2].uiMetadata?.sessionId).toBe("persona-figure-aristotle-2");
});

it("keeps one conversation when the next turn moved the device on to a newer server session", () => {
  // Turn 1 was cut off (stored in S1, device never heard); turn 2 went out without a server id and created S2.
  const moved = [
    local(1, "user", "Câu một", "2026-12-24T10:00:00.000Z", S2),
    local(3, "user", "Câu hai", "2026-12-24T10:01:00.000Z", S2),
    local(4, "guide", "Đáp hai", "2026-12-24T10:01:08.000Z", S2)
  ];
  const merged = mergePersonaMessages(moved, mapped(
    row(1, "user", "Câu một", "2026-12-24T10:00:07+00:00", S1), row(2, "guide", "Đáp một", "2026-12-24T10:00:07+00:00", S1),
    row(3, "user", "Câu hai", "2026-12-24T10:01:07+00:00", S2), row(4, "guide", "Đáp hai", "2026-12-24T10:01:07+00:00", S2)
  ));
  expect(texts(merged)).toEqual(["user:Câu một", "guide:Đáp một", "user:Câu hai", "guide:Đáp hai"]);
  expect(new Set(merged.map((message) => message.uiMetadata?.sessionId))).toEqual(new Set([S2]));
});

it("keeps messages apart across chats, guides and roles, and keeps history from another device", () => {
  const here = [local(1, "user", "Chào", "2026-12-24T10:00:00.000Z", S1)];
  const other = mapped(row(5, "user", "Chào", "2026-12-24T11:00:00+00:00", S2), row(6, "guide", "Chào", "2026-12-24T10:00:00+00:00", S1));
  expect(mergePersonaMessages(here, other).map((message) => message.id)).toEqual([here[0].id, uuid(6), uuid(5)]);
  expect(mergePersonaMessages([], mapped(...turnRows))).toHaveLength(2);
  // Server rows come back in no fixed order when both share a time: the question still goes first.
  expect(texts(mergePersonaMessages([], mapped(turnRows[1], turnRows[0])))).toEqual(["user:Mình đang rối", "guide:Kể mình nghe nhé"]);
});

it("keeps the stand-in label on a canned reply that comes back from the server", () => {
  const [vi, en, real, question] = mapped(
    row(1, "guide", "Aristotle (người dẫn lối) đang tạm phản hồi theo hướng an toàn trong khi kết nối AI được khôi phục: hãy gọi tên cảm xúc chính.", "2026-12-24T10:00:00+00:00"),
    row(2, "guide", "Aristotle (guide) is temporarily using a safe response while the AI connection is restored: name the main feeling.", "2026-12-24T10:01:00+00:00"),
    row(3, "guide", "Kể mình nghe nhé", "2026-12-24T10:02:00+00:00"),
    row(4, "user", "đang tạm phản hồi theo hướng an toàn trong khi kết nối AI được khôi phục là sao?", "2026-12-24T10:03:00+00:00")
  );
  expect([vi, en, real, question].map((message) => message.uiMetadata?.fallback)).toEqual([true, true, undefined, undefined]);
});

it("puts rows new to this device in time order inside their chat", () => {
  const here = [...turn, local(5, "user", "Mai mình kể tiếp", "2026-12-24T12:00:00.000Z"), local(6, "guide", "Ừ, mai nhé", "2026-12-24T12:00:05.000Z")];
  const merged = mergePersonaMessages(here, mapped(
    ...turnRows,
    row(3, "user", "Từ máy khác", "2026-12-24T11:00:00+00:00"), row(4, "guide", "Mình nghe đây", "2026-12-24T11:00:00+00:00"),
    row(5, "user", "Mai mình kể tiếp", "2026-12-24T12:00:04+00:00"), row(6, "guide", "Ừ, mai nhé", "2026-12-24T12:00:04+00:00")
  ));
  expect(merged.map((message) => message.text)).toEqual(["Mình đang rối", "Kể mình nghe nhé", "Từ máy khác", "Mình nghe đây", "Mai mình kể tiếp", "Ừ, mai nhé"]);
});
