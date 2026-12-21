import { env } from '../config/env';

const INSTITUTIONAL_ID_REGEX = /^[A-Z0-9][A-Z0-9._@-]{2,49}$/;

/**
 * Normalizes an institutional ID (trims whitespace and uppercases).
 */
export function normalizeInstitutionalId(rawId: string): string {
  return rawId.trim().toUpperCase();
}

/**
 * Validates that a normalized institutional ID matches allowed institutional formats.
 */
export function isValidInstitutionalId(normalizedId: string): boolean {
  return INSTITUTIONAL_ID_REGEX.test(normalizedId);
}

/**
 * Deterministically maps an institutional ID to a Firebase Email/Password address.
 * If the identifier is already an email address (e.g., admin institutional email), returns it lowercased.
 */
export function mapInstitutionalIdToAuthEmail(
  rawInstitutionalId: string,
  domain: string = env.institutionalEmailDomain
): string {
  const trimmed = rawInstitutionalId.trim().toLowerCase();
  if (trimmed.includes('@')) {
    return trimmed;
  }
  const safeLocalPart = trimmed.replace(/[^a-z0-9._-]/g, '-');
  return `${safeLocalPart}@${domain}`;
}
