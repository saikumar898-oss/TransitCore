import type { UserRole } from './user.model';

export interface AuditLogRecord {
  logId?: string;
  actorUid: string;
  actorRole: UserRole | 'system';
  action: string;
  resourceType: 'user' | 'auth' | 'system';
  resourceId: string;
  metadata: Record<string, unknown>;
  timestamp: string;
}
