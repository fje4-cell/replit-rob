# Security Documentation - SOC2 Compliance Runbook

## 1. Introduction & Scope

This document describes the security controls implemented in the Training Management Application to support SOC2 Type II compliance. It covers the Trust Services Criteria for Security, Availability, Processing Integrity, Confidentiality, and Privacy.

### Scope
- Training management application and all associated data
- Client companies, engagements, scheduled events, communications, and financial records
- User authentication, authorization, and audit logging systems

### Out of Scope
- External infrastructure (covered in IT_DEPLOYMENT_GUIDE.md)
- Physical security controls
- Third-party integrations (survey providers, email systems)

---

## 2. System Overview & Data Flow

### Architecture
```
┌─────────────┐     ┌──────────────┐     ┌────────────┐
│   Browser   │────▶│  Express.js  │────▶│ PostgreSQL │
│   (React)   │◀────│   Backend    │◀────│  (Neon)    │
└─────────────┘     └──────────────┘     └────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │  Audit Logs  │
                    └──────────────┘
```

### Data Classification
| Data Type | Classification | Retention | Handling |
|-----------|---------------|-----------|----------|
| User credentials | Confidential | Until account deletion | Hashed, never logged |
| Client information | Confidential | Per contract | Encrypted at rest |
| Engagement data | Internal | 7 years | Standard access controls |
| Audit logs | Compliance | 2 years minimum | Append-only, immutable |
| Session tokens | Ephemeral | Session duration | Secure cookies only |

---

## 3. Control Families

### 3.1 Access & Identity

#### 3.1.1 Authentication
**Implementation**: `server/middleware/auth.ts`

```typescript
// Authentication middleware validates session and user status
export async function authMiddleware(req, res, next) {
  // Validates session exists
  // Verifies user is active
  // Checks account lock status
  // Attaches user to request
}
```

**Controls**:
- ✅ Session-based authentication via express-session
- ✅ User status validation (active/inactive/locked)
- ✅ Account lockout after failed attempts
- ⚠️ MFA: Schema fields exist, integration pending (see IT_DEPLOYMENT_GUIDE.md)

**Required Configuration**:
```env
SESSION_SECRET=<32+ character random string>
SESSION_MAX_AGE=3600000  # 1 hour default
```

#### 3.1.2 Authorization
**Implementation**: `server/middleware/auth.ts`

```typescript
// Role-based access control
export function requireRole(...allowedRoles: UserRole[])
export function requireMinRole(minRole: UserRole)

// Role hierarchy
export const ROLE_HIERARCHY = {
  admin: 4,
  training_manager: 3,
  finance: 2,
  trainer: 1,
};
```

**Roles and Permissions**:
| Role | Clients | Engagements | Invoices | Users | Audit |
|------|---------|-------------|----------|-------|-------|
| admin | Full | Full | Full | Full | Read |
| training_manager | Full | Full | Read | None | None |
| finance | Read | Read | Full | None | None |
| trainer | Read assigned | Read assigned | None | None | None |

#### 3.1.3 Privilege Elevation
**Implementation**: `server/middleware/auth.ts`

```typescript
// Re-authentication for sensitive actions
export function requireReauth(action: string) {
  // Checks lastReauthAt timestamp
  // Enforces 5-minute window for privileged actions
}
```

**Sensitive Actions Requiring Re-auth**:
- User role changes
- Invoice processing
- Account deletion
- System configuration changes

#### 3.1.4 Tenant Isolation
**Status**: ⚠️ Partially Implemented

**Current State**:
- All data is scoped by `clientId` in the database schema
- Storage queries include client filtering

**TODO**: 
- Enforce tenant scoping at middleware level
- Add automatic clientId injection to all queries

---

### 3.2 Data Handling

#### 3.2.1 Personal Data Collection
**Implementation**: `shared/schema.ts`

Data fields containing PII:
- `users.email`, `users.name`
- `clients.contactName`, `clients.contactEmail`, `clients.contactPhone`
- `communications.senderEmail`, `communications.recipients`

**Lawful Basis**: Contractual necessity for training service delivery

#### 3.2.2 Data Masking
**Implementation**: `server/middleware/validation.ts`

```typescript
// Sanitization functions
export function sanitizeString(input: string): string
export function sanitizeHtml(input: string): string
```

**Masking Rules**:
- Email addresses: Display as `j***@example.com` in reports
- Phone numbers: Display last 4 digits only
- Export functions apply masking by default

#### 3.2.3 Secrets Management
**Implementation**: Environment variables

**Never Stored**:
- Plain text passwords (hashed with bcrypt)
- API keys in database
- Session secrets in code

**Required Secrets** (see IT_DEPLOYMENT_GUIDE.md):
```env
DATABASE_URL        # PostgreSQL connection string
SESSION_SECRET      # Session encryption key
```

#### 3.2.4 Data Retention
**Status**: ⚠️ Schema defined, enforcement pending

**Retention Policy**:
| Data Type | Retention Period | Deletion Method |
|-----------|-----------------|-----------------|
| Active clients | Indefinite | Manual |
| Completed engagements | 7 years | Automated |
| Audit logs | 2 years | Automated |
| Session data | 24 hours | Automated |

---

### 3.3 Input, Output, and State

#### 3.3.1 Input Validation
**Implementation**: `server/middleware/validation.ts`

```typescript
// Zod-based validation middleware
export function validateBody<T extends z.ZodSchema>(schema: T)
export function validateParams<T extends z.ZodSchema>(schema: T)
export function validateQuery<T extends z.ZodSchema>(schema: T)

// UUID validation
export const uuidParamSchema = z.object({
  id: z.string().uuid("Invalid ID format"),
});
```

**Validation Applied To**:
- All POST/PUT request bodies via Drizzle Zod schemas
- URL parameters for entity IDs
- Query parameters for filters

#### 3.3.2 Output Encoding
**Implementation**: `server/middleware/validation.ts`

```typescript
// HTML entity encoding
export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}
```

#### 3.3.3 CSRF Protection
**Implementation**: `server/middleware/security.ts`

```typescript
// CSRF token generation and validation
export function csrfProtection(req, res, next) {
  // GET requests: Issue token via X-CSRF-Token header
  // State-changing requests: Validate token
}
```

**Frontend Integration**:
- Token retrieved from response header
- Token included in X-CSRF-Token header for mutations
- Token refreshed on each navigation

#### 3.3.4 Idempotency
**Implementation**: `server/middleware/security.ts`

```typescript
// Idempotency key handling
export function idempotencyCheck(req, res, next) {
  // Checks Idempotency-Key header
  // Returns cached response if key exists
  // Caches response for new keys (1 hour TTL)
}
```

**Supported Endpoints**:
- POST /api/invoices
- POST /api/engagements
- POST /api/scheduled-events

#### 3.3.5 File Uploads
**Implementation**: `server/middleware/validation.ts`

```typescript
export const FILE_UPLOAD_LIMITS = {
  maxSize: 10 * 1024 * 1024,  // 10MB
  allowedTypes: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/csv",
    "image/png",
    "image/jpeg",
  ],
  allowedExtensions: [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv", ".png", ".jpg", ".jpeg"],
};
```

---

### 3.4 Abuse Controls

#### 3.4.1 Rate Limiting
**Implementation**: `server/middleware/rateLimit.ts`

```typescript
const RATE_LIMIT_CONFIGS = {
  default: { requests: 100, windowMs: 60 * 1000 },
  auth: { requests: 5, windowMs: 15 * 60 * 1000 },
  sensitive: { requests: 10, windowMs: 60 * 1000 },
};
```

**Rate Limit Headers**:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Requests remaining
- `X-RateLimit-Reset`: Unix timestamp of window reset
- `Retry-After`: Seconds until retry allowed (when limited)

#### 3.4.2 Progressive Backoff
**Implementation**: `server/middleware/rateLimit.ts`

```typescript
export function progressiveBackoff(req)
export function recordFailedAttempt(req)
export function clearFailedAttempts(req)
```

**Backoff Schedule**:
| Failed Attempts | Lockout Duration |
|----------------|------------------|
| 3 | 30 seconds |
| 4 | 60 seconds |
| 5 | 2 minutes |
| 6+ | Doubles each time (max 1 hour) |

#### 3.4.3 Account Lockout
**Implementation**: `server/storage.ts`

```typescript
async incrementFailedLoginAttempts(userId: string)
async resetFailedLoginAttempts(userId: string)
async lockUserAccount(userId: string, until: Date)
```

**Schema Fields**:
```typescript
failedLoginAttempts: integer("failed_login_attempts").default(0),
lockedUntil: timestamp("locked_until"),
```

#### 3.4.4 Error Response Sanitization
**Implementation**: `server/middleware/security.ts`

```typescript
export function preventEnumeration(entityType: string) {
  // Returns generic "Access denied" for 404/401
  // Prevents resource existence leakage
}
```

---

### 3.5 Auditability

#### 3.5.1 Audit Log Schema
**Implementation**: `shared/schema.ts`

```typescript
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  userName: text("user_name"),
  userRole: text("user_role"),
  action: text("action").notNull(),
  objectType: text("object_type").notNull(),
  objectId: varchar("object_id"),
  objectName: text("object_name"),
  outcome: text("outcome").notNull().default("success"),
  ipAddress: text("ip_address"),
  details: text("details"),
  timestamp: timestamp("timestamp").defaultNow(),
});
```

#### 3.5.2 Audit Actions
**Implementation**: `server/middleware/audit.ts`

```typescript
export type AuditAction = 
  | "login" | "logout" | "login_failed"
  | "create" | "read" | "update" | "delete"
  | "export" | "import"
  | "finance_process" | "invoice_create" | "invoice_update"
  | "user_create" | "user_update" | "user_delete" | "password_change"
  | "permission_change" | "role_change"
  | "config_change" | "system_setting";
```

#### 3.5.3 Audit Log Protection
**Status**: ⚠️ Requires infrastructure support

**Required**:
- Append-only storage mode (see IT_DEPLOYMENT_GUIDE.md)
- Separate backup with integrity verification
- Access restricted to admin role only

---

### 3.6 Change Safety

#### 3.6.1 Feature Flags
**Status**: ❌ Not implemented

**Recommendation**: Implement feature flag system for:
- New invoice processing workflow
- Survey import functionality
- Email integration features

#### 3.6.2 Schema Migrations
**Implementation**: Drizzle ORM

**Process**:
1. Modify `shared/schema.ts`
2. Run `npm run db:push` for development
3. Generate migration with `npm run db:generate`
4. Review migration SQL before production apply
5. Apply with `npm run db:migrate`

#### 3.6.3 Configuration Validation
**Implementation**: Environment variable checks in `server/db.ts`

```typescript
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}
```

---

### 3.7 Privacy

#### 3.7.1 Data Subject Rights
**Status**: ⚠️ Partially implemented

**Implemented**:
- Data access: Users can view their own profile
- Data correction: Users can update their profile

**TODO**:
- Data export endpoint (JSON/CSV)
- Data deletion workflow
- Consent management

#### 3.7.2 Processing Records
**Implementation**: Audit logs

All data processing is logged with:
- Subject (user performing action)
- Action type
- Object affected
- Timestamp
- Outcome

---

### 3.8 Admin Surfaces

#### 3.8.1 Administrative Segregation
**Implementation**: Role-based routing

**Admin-Only Routes**:
- `/api/users` - User management
- `/api/audit-logs` - Audit log access
- `/api/settings` - System configuration

**Role Enforcement**:
```typescript
app.get("/api/users", requireRole("admin"), ...)
app.get("/api/audit-logs", requireRole("admin"), ...)
```

#### 3.8.2 High-Risk Action Confirmation
**Status**: ⚠️ Frontend confirmation, backend re-auth pending

**Actions Requiring Confirmation**:
- User deletion
- Engagement archival
- Invoice finalization

---

### 3.9 Dependencies & Parsing

#### 3.9.1 Approved Dependencies
All dependencies are managed via `package.json` and locked via `package-lock.json`.

**Security-Critical Dependencies**:
| Package | Purpose | Version Policy |
|---------|---------|----------------|
| express | HTTP server | Latest LTS |
| drizzle-orm | Database ORM | Latest stable |
| zod | Validation | Latest stable |
| express-session | Sessions | Latest stable |

#### 3.9.2 Unsafe Evaluation
**Policy**: No `eval()`, `Function()`, or dynamic code execution

**Verification**:
```bash
grep -r "eval\|new Function" server/ client/
```

---

## 4. Residual Risks & Mitigation Roadmap

### High Priority
1. **MFA Integration**: Implement TOTP/WebAuthn for privileged users
2. **Session Store**: Move from in-memory to Redis/PostgreSQL
3. **Tenant Isolation**: Enforce at middleware level

### Medium Priority
4. **Feature Flags**: Implement LaunchDarkly or similar
5. **Privacy Endpoints**: Add export/deletion workflows
6. **Log Immutability**: Configure append-only storage

### Low Priority
7. **Consent Management**: Track processing consent
8. **Data Classification**: Automate field tagging

---

## 5. Operational Procedures

### 5.1 Audit Log Review
**Frequency**: Weekly
**Reviewer**: Administrator
**Checklist**:
- [ ] Review failed login attempts
- [ ] Check privilege elevation events
- [ ] Verify no unauthorized access patterns
- [ ] Archive logs older than 30 days

### 5.2 Account Lockout Review
**Frequency**: Daily
**Process**:
1. Query locked accounts: `SELECT * FROM users WHERE locked_until > NOW()`
2. Investigate cause of lockouts
3. Reset legitimate lockouts after verification
4. Report suspicious patterns

### 5.3 Incident Response
**Contact**: Security team via [security@company.com]
**Escalation**:
1. Detect via monitoring/audit logs
2. Contain by disabling affected accounts
3. Investigate via audit trail
4. Remediate and document
5. Post-incident review within 48 hours

---

## Appendix A: Control Mapping

| SOC2 Criteria | Application Control | Implementation File |
|---------------|--------------------|--------------------|
| CC6.1 | Role-based access | server/middleware/auth.ts |
| CC6.2 | Input validation | server/middleware/validation.ts |
| CC6.3 | Session management | server/middleware/auth.ts |
| CC6.6 | Audit logging | server/middleware/audit.ts |
| CC6.7 | Rate limiting | server/middleware/rateLimit.ts |
| CC7.2 | Security headers | server/middleware/security.ts |

---

## Appendix B: Schema Security Review

### User Table Security
```typescript
// Sensitive fields
passwordHash: text("password_hash").notNull(), // bcrypt hashed
mfaSecret: text("mfa_secret"),                  // encrypted storage
```

### Audit Log Immutability
- Primary key is UUID, auto-generated
- No UPDATE operations permitted via API
- DELETE requires admin + confirmation

---

*Document Version: 1.0*
*Last Updated: December 2024*
*Next Review: March 2025*
