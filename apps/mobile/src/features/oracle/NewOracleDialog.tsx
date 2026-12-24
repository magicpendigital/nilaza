// Hộp hỏi trước «Oracle mới». Cuộc đang mở được cất vào Lịch sử; khi đã đủ 20 cuộc thì nói rõ cuộc nào
// sẽ chuyển vào «Đã lưu trữ» và ngày đến hạn của nó.
import { ChatDialog } from "../../a2ui";
import { Language, OracleTurn } from "../../types";
import { formatHistoryDate, historyCopy } from "./historyCopy";
import { conversationTitle, dueDate, nextToArchive, type OracleHistory } from "./historyModel";

export function NewOracleDialog({
  history,
  language,
  onCancel,
  onConfirm,
  onOpenHistory,
  turns
}: {
  history: OracleHistory;
  language: Language;
  onCancel: () => void;
  onConfirm: () => void;
  onOpenHistory: () => void;
  turns: OracleTurn[];
}) {
  const copy = historyCopy(language);
  const oldest = nextToArchive(history, turns);
  const body = oldest
    ? copy.fullBody(
      history.settings.hideTitles ? copy.hiddenTitle : conversationTitle(oldest.turns),
      formatHistoryDate(dueDate({ ...oldest, archivedAt: new Date().toISOString() }), language)
    )
    : copy.newBody;
  return (
    <ChatDialog
      actions={[
        { label: copy.stay, onPress: onCancel },
        { label: copy.startNew, tone: "primary", onPress: onConfirm }
      ]}
      body={[body]}
      closeLabel={copy.stay}
      link={oldest ? { label: copy.fullLink, onPress: onOpenHistory } : undefined}
      onClose={onCancel}
      title={oldest ? copy.fullTitle : copy.newTitle}
    />
  );
}
