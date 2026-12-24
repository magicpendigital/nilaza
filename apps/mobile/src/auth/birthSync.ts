// Birth details are uploaded only when they differ from what this device last saw in the account. Uploading the local
// copy on every launch would put back details the person cleared on another device (profile-upsert inserts a new row).
export const BIRTH_SYNCED_KEY = "nilaza.birthSynced";

type Birth = { birthDate?: string; birthTime?: string; birthTimeKnown?: boolean; birthPlace?: string };

/** "" when there is nothing to upload. Time zone and consent version are left out: travelling or updating is not an edit. */
export function birthSignature(birth: Birth): string {
  const date = birth.birthDate?.trim() ?? "";
  const time = birth.birthTimeKnown === false ? "" : birth.birthTime?.trim() ?? "";
  const place = birth.birthPlace?.trim() ?? "";
  return date || time || place ? JSON.stringify([date, time, place]) : "";
}
