// In-app account deletion (Google Play and App Store requirement). The Delete account row and panel
// show only while this is true. Turned on in lot 1.1 (2026-12-18); merge and release only after the
// Owner prerequisites in docs/release/account-delete-live-2026-12-18/OWNER_PREREQUISITES.vi.md are done.
// Kept in one module so other screens (e.g. the privacy page) can read the same switch.
export const accountDeleteLive: boolean = true;

/** The Delete account row is offered only when the switch is on and someone is signed in. */
export function canOfferAccountDeletion(signedInUserId: string | undefined | null, live: boolean = accountDeleteLive): boolean {
  return live && typeof signedInUserId === "string" && signedInUserId.length > 0;
}
