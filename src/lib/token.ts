/** Optional builder token (matches ADMIN_TOKEN on the server). Kept in this browser only. */
export function builderToken(): string | undefined {
  try {
    return localStorage.getItem('formpilot-token') ?? undefined;
  } catch {
    return undefined;
  }
}
