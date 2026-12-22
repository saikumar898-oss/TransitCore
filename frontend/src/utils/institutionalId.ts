/**
 * Maps an institutional ID (e.g. "22CS104", "DRV-107", "ADMIN001") to its
 * Firebase Email/Password address using the exact same deterministic rule as
 * backend/src/utils/institutionalId.ts.
 */
export function mapInstitutionalIdToAuthEmail(rawInstitutionalId: string): string {
  const domain =
    import.meta.env.VITE_INSTITUTIONAL_EMAIL_DOMAIN?.trim().toLowerCase() ||
    'transitcore.campus.edu';
  const trimmed = rawInstitutionalId.trim().toLowerCase();
  if (trimmed.includes('@')) {
    return trimmed;
  }
  const safeLocalPart = trimmed.replace(/[^a-z0-9._-]/g, '-');
  return `${safeLocalPart}@${domain}`;
}
