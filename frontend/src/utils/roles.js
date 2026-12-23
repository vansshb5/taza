// Roles that have a dedicated page under /role/:role (see pages/roles/RoleDashboard.jsx).
const ROLE_PAGES = new Set([
  "farmer",
  "aggregator",
  "pack-house",
  "mandi",
  "cold-chain",
  "retailer",
  "consumer",
]);

/** Where a signed-in user's "Dashboard" link should go. */
export function dashboardPathForRole(role) {
  return role && ROLE_PAGES.has(role) ? `/role/${role}` : "/dashboard";
}
