# Training Management Application

## Overview
A SOC2-compliant training management application for managing the complete AI and Product Management training pipeline. The system handles client companies with multiple training engagements, including intake, proposal development, scheduling, delivery, session evaluations, and invoicing.

## Architecture

### Tech Stack
- **Frontend**: React + Vite + TypeScript
- **Backend**: Express.js
- **Database**: PostgreSQL (Neon)
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: TanStack Query (React Query)
- **Routing**: Wouter

### Project Structure
```
client/
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/          # Page components
│   ├── hooks/          # Custom React hooks
│   └── lib/            # Utilities and helpers
server/
├── routes.ts           # API endpoints
├── storage.ts          # Data access layer
└── index.ts           # Express server setup
shared/
└── schema.ts          # Drizzle ORM schema and types
```

### Data Model
The application uses a client-centric architecture:

- **Clients** - Company organizations
  - Each client can have multiple engagements
- **Engagements** - Training requests/projects
  - Tied to a client
  - Has status lifecycle: intake → scoping → proposal → negotiation → confirmed → in_progress → completed
- **Scheduled Events** - Individual training sessions
  - Tied to an engagement
- **Communications** - Email, call notes, and internal notes
  - Can be tied to a client (general) or specific engagement
- **Templates** - Document templates (proposals, SOWs, run of show, courseware)
- **Invoices** - Billing records with finance workflow
- **Feedback Surveys** - Post-training evaluations
- **Audit Logs** - SOC2 compliance tracking

## User Preferences

### Design System
- Linear + Notion-inspired minimal design
- Clean, professional appearance
- High contrast for accessibility
- Consistent spacing and typography

### Role-Based Access Control
Four roles with different permissions:
1. **Administrator** - Full system access, user management, audit logs
2. **Training Manager** - Manage requests, schedules, communications, invoicing
3. **Trainer** - View assigned events, materials (read-only)
4. **Finance** - Invoice management, payment tracking (restricted dashboard/invoicing views)

## SOC2 Compliance Status

### Security Middleware (Implemented)
Located in `server/middleware/`:
- `auth.ts` - Authentication, role-based access control, re-authentication
- `rateLimit.ts` - Rate limiting, progressive backoff, account lockout
- `audit.ts` - Audit logging middleware
- `security.ts` - CSRF protection, security headers, idempotency
- `validation.ts` - Input validation, file upload restrictions

### Documentation
- `documentation/SECURITY.md` - SOC2 compliance runbook
- `documentation/IT_DEPLOYMENT_GUIDE.md` - Infrastructure requirements

### SOC2 Compliance Checklist

| Area | Item | Status | Evidence |
|------|------|--------|----------|
| **ACCESS & IDENTITY** | | | |
| | Access authenticated/authorized for every request | ⚠️ | `server/middleware/auth.ts` - middleware exists, needs route integration |
| | MFA required for privileged actions | ⚠️ | Schema fields exist, integration pending (see IT_DEPLOYMENT_GUIDE.md) |
| | Least privilege / denied by default | ✅ | `requireRole()`, `requireMinRole()` in auth.ts |
| | Tenant data logically isolated | ⚠️ | Schema scopes by clientId, middleware enforcement pending |
| | Privilege elevation requires re-auth | ✅ | `requireReauth()` in auth.ts |
| **DATA HANDLING** | | | |
| | Personal data limited to stated purposes | ✅ | Schema defines minimal PII fields |
| | Sensitive data masked in UI/exports | ⚠️ | Sanitization helpers exist, UI masking pending |
| | Secrets never stored/displayed | ✅ | Environment variables, password hashing |
| | Retention/deletion enforced | ⚠️ | Policy defined, automation pending |
| **INPUT/OUTPUT/STATE** | | | |
| | All inputs validated | ✅ | Zod schemas via `validateBody()` in validation.ts |
| | Outputs safely encoded | ✅ | `sanitizeHtml()` in validation.ts |
| | CSRF protection | ✅ | `csrfProtection()` in security.ts |
| | Idempotent create/update operations | ✅ | `idempotencyCheck()` in security.ts |
| | File uploads restricted | ✅ | `FILE_UPLOAD_LIMITS` in validation.ts |
| **ABUSE CONTROLS** | | | |
| | Rate limits enforced | ✅ | `rateLimit()` in rateLimit.ts |
| | Progressive restrictions on auth failures | ✅ | `progressiveBackoff()`, account lockout |
| | No resource existence leakage | ✅ | `preventEnumeration()` in security.ts |
| **AUDITABILITY** | | | |
| | Security events in audit log | ✅ | `auditLogs` schema, `createAuditLog()` |
| | Audit records include subject/action/object/timestamp | ✅ | Schema in shared/schema.ts |
| | Audit records tamper-protected | ⚠️ | Append-only config required (see IT_DEPLOYMENT_GUIDE.md) |
| **CHANGE SAFETY** | | | |
| | Kill switches / feature flags | ❌ | Not implemented |
| | Expand/contract migrations | ✅ | Drizzle ORM migrations |
| | Config validated against schema | ⚠️ | Basic env var checks only |
| **PRIVACY** | | | |
| | Data access/export/delete | ⚠️ | Access exists, export/delete endpoints pending |
| | Processing traceable to lawful purposes | ✅ | Documented in SECURITY.md |
| **ADMIN SURFACES** | | | |
| | Admin segregated from end-user | ✅ | Role-based route protection |
| | High-risk actions require confirmation | ⚠️ | Frontend confirmation, backend re-auth pending |
| **DEPENDENCIES** | | | |
| | Approved libraries only | ✅ | package.json, no eval/dynamic code |
| | No unsafe evaluation | ✅ | No eval(), Function(), or dynamic imports |

**Legend**: ✅ Meets | ⚠️ Partially meets | ❌ Does not meet

## Recent Changes

### December 1, 2024 (Latest)
- **Email Filing Feature**:
  - Added email alias generation for each engagement (format: `tr-<request-number>@<domain>`)
  - Created `engagement_emails` table for storing filed emails with full metadata
  - Created `unassigned_emails` table for emails that couldn't be matched to an engagement
  - Added inbound webhook endpoint (`POST /api/emails/inbound`) for receiving forwarded emails
  - Added Email Filing Address section in Quick Info card with copy-to-clipboard functionality
  - Added Emails tab in RequestDetail page showing email history
  - Storage layer includes duplicate detection via messageId and reassignment capability

- **Configurable Timezone Feature**:
  - Added systemSettings table to store application-wide settings including timezone
  - Created TimezoneProvider context (`client/src/contexts/TimezoneContext.tsx`) for centralized timezone management
  - Built date formatting utilities (`client/src/lib/date.ts`) with `formatDate`, `formatMonthDay`, and `formatDateTime` functions
  - Added timezone selector UI in Settings page (Dashboard tab) with common IANA timezone options
  - Refactored 10+ components to use timezone context for consistent date display:
    - Dashboard, TrainingRequests, Schedule, ScheduleCalendar
    - ClientDetail, RequestDetail, Team, Templates, SlotFinder
  - Settings API (`/api/settings`) for GET/PUT operations with single-row configuration
- Added Attendees tab to Training Requests with full CRUD operations and Excel import capability
- Created Cost Categories management in Settings (Finance/Training Manager roles)
- Added Cancel and Archive actions for engagements via dropdown menu
- Added "archived" status to engagement status workflow
- Implemented client active/inactive status based on active engagements
- Added duplicate client detection with warning on new client creation
- Updated StatusBadge component to support archived status

### December 1, 2024
- Added interactive dialogs for RequestDetail page:
  - Edit Dates dialog with 6 date fields (Scoping, Proposal, SOW, Run of Show, Curriculum, Materials)
  - Edit Engagement dialog with all engagement fields and customization options
  - Add Session dialog for scheduling training sessions
- Connected MaterialsChecklist component to backend API
- Added curriculum_due_date field (replaced outline_due_date)
- Updated Key Dates display to show Curriculum Due instead of Outline Due
- Fixed backend date handling in PUT /api/engagements/:id to convert date strings to Date objects
- Added scheduled_events and checklist_items APIs for engagement management

### November 30, 2024
- Restructured data model to separate Clients from Engagements
- Created comprehensive database schema with all entities
- Built client management pages (list + detail views)
- Updated Dashboard with clickable metrics
- Reorganized Communications by client hierarchy
- Converted Documents to Templates system
- Updated Invoicing with finance team workflow
- Enhanced Feedback with class-based survey organization
- Added configurable settings for upcoming events (1-8 weeks) and recent requests display

## Development Notes

### Running the Application
```bash
npm run dev  # Starts both frontend and backend
```

### Database Commands
```bash
npm run db:push      # Push schema changes to database
npm run db:studio    # Open Drizzle Studio for database management
```

### Adding New Features
1. Update schema in `shared/schema.ts`
2. Run `npm run db:push` to sync database
3. Update storage interface in `server/storage.ts`
4. Add API routes in `server/routes.ts`
5. Create/update frontend components and pages

### Current Status
- Frontend prototype complete with all major features
- Mock data used for demonstration (API integration pending)
- Authentication not yet implemented
- File upload integration needed for document management

### Testing
All major pages verified:
- Dashboard with clickable metrics
- Clients (list + detail with engagements)
- Training Requests
- Templates (6 types: Run of Show, Course, Proposal, SOW, Offering Dates, Outline)
- Invoicing with finance workflow
- Feedback with class-based surveys
- Settings with configurable display options
