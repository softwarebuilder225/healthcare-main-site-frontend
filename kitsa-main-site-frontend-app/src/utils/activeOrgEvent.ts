/** Event name for active org / available orgs updates (localStorage changed). */
export const ACTIVE_ORG_UPDATED = "activeOrgUpdated";

/**
 * Dispatches activeOrgUpdated on both document and window after a microtask
 * so Header (and other listeners) have committed and can receive the event.
 */
export function dispatchActiveOrgUpdated(): void {
  queueMicrotask(() => {
    document.dispatchEvent(new CustomEvent(ACTIVE_ORG_UPDATED));
    window.dispatchEvent(new CustomEvent(ACTIVE_ORG_UPDATED));
  });
}
