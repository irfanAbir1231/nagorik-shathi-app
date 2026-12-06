/**
 * Features that exist in the code but run on demo or simulated data.
 *
 * They are hidden from navigation and the dashboard until the thing each one
 * needs exists (a participating union council, an ID-verification service,
 * moderators, real office data; see docs/web-status-and-alignment.md §8).
 * The routes themselves are NOT removed, so turning this on restores them.
 */
export const SHOW_PROTOTYPE_FEATURES = false;

/**
 * "Nearby offices". Shown in the navigation because it works without any data we
 * have to invent: each record says whether it is a sample entry (invented street
 * address, no real phone number) or an OpenStreetMap record, and the page states
 * that at the top. Turn off to hide the link and the dashboard tile.
 */
export const SHOW_NEARBY = true;
