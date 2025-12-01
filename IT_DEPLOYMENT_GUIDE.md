# IT Deployment & SOC2 Compliance Guide
## TrainingHub - Training Management Application

**Document Version:** 1.0  
**Last Updated:** December 2025  
**Target Audience:** IT Operations, DevOps, Security Teams

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Pre-Deployment Checklist](#pre-deployment-checklist)
3. [Email Filing System Setup](#email-filing-system-setup)
4. [SOC2 Compliance Requirements](#soc2-compliance-requirements)
5. [Infrastructure Requirements](#infrastructure-requirements)
6. [Security Configuration](#security-configuration)
7. [Monitoring & Alerting](#monitoring--alerting)
8. [Backup & Disaster Recovery](#backup--disaster-recovery)
9. [Ongoing Maintenance](#ongoing-maintenance)

---

## Executive Summary

TrainingHub is a SOC2-compliant training management application that requires the following IT configurations for full production deployment:

**Priority Tasks:**
1. Email service integration for automatic email filing
2. SSL/TLS certificate configuration
3. Multi-factor authentication setup
4. Audit log retention policy configuration
5. Backup and disaster recovery procedures

---

## Pre-Deployment Checklist

### Environment Setup
- [ ] Production database provisioned (PostgreSQL 14+)
- [ ] Production environment variables configured
- [ ] SSL/TLS certificates installed
- [ ] Domain DNS configured
- [ ] Load balancer configured (if applicable)
- [ ] CDN configured for static assets (optional)

### Security Prerequisites
- [ ] Web Application Firewall (WAF) configured
- [ ] DDoS protection enabled
- [ ] Network segmentation completed
- [ ] VPN access configured for admin functions

---

## Email Filing System Setup

### Overview
The application includes an email filing feature that automatically captures client emails per engagement. Each training engagement can have a unique email address (e.g., `tr-2025-003@yourdomain.com`) that routes emails to the system.

### Webhook Endpoint
```
POST /api/webhooks/inbound-email
Content-Type: application/json
```

### Expected Payload Format
```json
{
  "to": "tr-2025-003@yourdomain.com",
  "from": "client@example.com",
  "fromName": "Client Name",
  "subject": "Email Subject",
  "text": "Plain text body",
  "html": "<p>HTML body</p>",
  "messageId": "unique-message-id-from-email-server",
  "cc": "cc@example.com",
  "bcc": "bcc@example.com"
}
```

### Option A: SendGrid Inbound Parse (Recommended)

**Setup Steps:**
1. Create SendGrid account at https://sendgrid.com
2. Verify your domain in SendGrid
3. Configure MX records:
   ```
   Type: MX
   Host: @  (or subdomain like "mail")
   Value: mx.sendgrid.net
   Priority: 10
   ```
4. Set up Inbound Parse:
   - Go to Settings > Inbound Parse
   - Add Host & URL
   - Host: `yourdomain.com` or `mail.yourdomain.com`
   - URL: `https://your-app-url/api/webhooks/inbound-email`
   - Check "POST the raw, full MIME message"
5. Configure SendGrid webhook format to match expected payload

**SendGrid Parse Webhook Transformation:**
You may need a middleware to transform SendGrid's format:
```javascript
// SendGrid sends multipart/form-data, transform to JSON:
{
  to: req.body.to,
  from: req.body.from,
  fromName: req.body.from.split('<')[0].trim(),
  subject: req.body.subject,
  text: req.body.text,
  html: req.body.html,
  messageId: req.headers['message-id']
}
```

### Option B: Mailgun Routes

**Setup Steps:**
1. Create Mailgun account at https://mailgun.com
2. Add and verify your domain
3. Configure MX records as specified by Mailgun
4. Create a Route:
   - Expression: `match_recipient("tr-.*@yourdomain.com")`
   - Action: `forward("https://your-app-url/api/webhooks/inbound-email")`
   - Action: `store(notify="https://your-app-url/api/webhooks/inbound-email")`

### Option C: Postmark Inbound

**Setup Steps:**
1. Create Postmark account at https://postmarkapp.com
2. Set up an Inbound server
3. Configure MX records to point to Postmark
4. Set webhook URL: `https://your-app-url/api/webhooks/inbound-email`
5. Map Postmark fields to expected format

### Option D: AWS SES + Lambda

**Setup Steps:**
1. Verify domain in AWS SES
2. Configure MX records for SES
3. Create SES Receipt Rule to invoke Lambda
4. Create Lambda function to transform and forward to webhook
5. Lambda code should POST to `/api/webhooks/inbound-email`

### Email Domain Recommendations
- Use a subdomain like `mail.yourdomain.com` for inbound emails
- Keep your primary domain's MX records unchanged
- Example: `tr-2025-003@mail.traininghub.com`

### Testing Email Integration
```bash
curl -X POST https://your-app-url/api/webhooks/inbound-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "tr-2025-003@yourdomain.com",
    "from": "test@example.com",
    "fromName": "Test Sender",
    "subject": "Test Email",
    "text": "This is a test email body",
    "messageId": "test-123"
  }'
```

---

## SOC2 Compliance Requirements

### Trust Services Criteria
This application is designed for **SOC2 Type 2** compliance covering:
- **Security** (mandatory)
- **Availability** (recommended for SaaS)
- **Confidentiality** (for client data protection)

### Current Implementation Status

#### Authentication & Access Control
| Requirement | Status | Notes |
|-------------|--------|-------|
| User authentication | Implemented | Username/password with session management |
| Role-based access control (RBAC) | Implemented | Admin, Training Manager, Trainer, Finance roles |
| Multi-factor authentication (MFA) | Schema Ready | **IT Action: Enable and enforce MFA** |
| Password hashing | Implemented | Uses secure hashing |
| Session timeout | Implemented | Configurable timeout |
| Account lockout | Implemented | After failed login attempts |
| Failed login tracking | Implemented | Stored in database |

#### Data Security
| Requirement | Status | Notes |
|-------------|--------|-------|
| Data encryption at rest | **IT Action Required** | Configure database encryption |
| Data encryption in transit | **IT Action Required** | SSL/TLS certificate required |
| Input validation | Implemented | Zod schemas for all inputs |
| CSRF protection | **IT Action Required** | Configure CSRF middleware |
| SQL injection prevention | Implemented | Drizzle ORM parameterized queries |
| XSS prevention | Implemented | React escapes by default |

#### Audit & Logging
| Requirement | Status | Notes |
|-------------|--------|-------|
| Comprehensive audit logging | Implemented | All operations logged |
| Audit log viewer | Implemented | Admin-only access |
| Log retention policy | Configurable | Default 2 years, adjust in Settings |
| Tamper-evident logs | **IT Action Required** | Configure log integrity checks |

#### Data Management
| Requirement | Status | Notes |
|-------------|--------|-------|
| Data retention policies | Configurable | Set in application Settings |
| Data backup procedures | **IT Action Required** | Configure backup schedule |
| Data recovery testing | **IT Action Required** | Quarterly recovery tests |
| Tenant data isolation | Implemented | All data scoped to organization |

### IT Action Items for SOC2 Compliance

#### Priority 1: Critical (Before Production)
- [ ] **Enable HTTPS/TLS** - Install SSL certificate, enforce HTTPS redirects
- [ ] **Enable MFA** - Configure MFA provider, enforce for all users
- [ ] **Configure CSRF Protection** - Add CSRF tokens to all forms
- [ ] **Database Encryption** - Enable encryption at rest on PostgreSQL
- [ ] **Configure WAF** - Block common attacks (XSS, SQLi, CSRF)

#### Priority 2: High (Within 30 Days)
- [ ] **Backup Configuration** - Daily automated backups with 30-day retention
- [ ] **Log Aggregation** - Send logs to SIEM (Splunk, Datadog, etc.)
- [ ] **Intrusion Detection** - Configure IDS/IPS monitoring
- [ ] **Vulnerability Scanning** - Set up weekly automated scans
- [ ] **Access Reviews** - Schedule quarterly user access reviews

#### Priority 3: Medium (Within 90 Days)
- [ ] **Penetration Testing** - Annual third-party pentest
- [ ] **Disaster Recovery Plan** - Document and test DR procedures
- [ ] **Security Training** - All users complete security awareness training
- [ ] **Incident Response Plan** - Document and test IR procedures
- [ ] **Vendor Risk Assessment** - Assess all third-party vendors

---

## Infrastructure Requirements

### Minimum Production Specifications
```
Application Server:
- CPU: 2 vCPUs
- RAM: 4 GB
- Storage: 20 GB SSD

Database Server:
- PostgreSQL 14+
- CPU: 2 vCPUs
- RAM: 4 GB
- Storage: 50 GB SSD (scalable)

Network:
- HTTPS (port 443)
- Database port (5432) - internal only
```

### Recommended Production Specifications
```
Application Server (with load balancer):
- 2x instances for high availability
- CPU: 4 vCPUs each
- RAM: 8 GB each
- Auto-scaling configured

Database Server:
- PostgreSQL 14+ with read replicas
- CPU: 4 vCPUs
- RAM: 16 GB
- Storage: 100 GB SSD with auto-expansion
- Point-in-time recovery enabled
```

### Required Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/dbname

# Session Security
SESSION_SECRET=<generate-64-char-random-string>

# Application
NODE_ENV=production
PORT=5000

# Email Filing (after setup)
EMAIL_WEBHOOK_SECRET=<shared-secret-with-email-provider>

# Object Storage (if using file uploads)
DEFAULT_OBJECT_STORAGE_BUCKET_ID=<bucket-id>
```

---

## Security Configuration

### Firewall Rules
```
Inbound:
- 443/tcp (HTTPS) - Allow from anywhere
- 22/tcp (SSH) - Allow from VPN/bastion only

Outbound:
- 443/tcp - Allow (API calls, email webhooks)
- 5432/tcp - Allow to database server only

Database Server:
- 5432/tcp - Allow from application servers only
```

### Headers Configuration
Ensure these security headers are set:
```
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Content-Security-Policy: default-src 'self'
Referrer-Policy: strict-origin-when-cross-origin
```

### Rate Limiting
Configure rate limiting for:
- Login attempts: 5 per minute per IP
- API requests: 100 per minute per user
- Webhook endpoints: 1000 per minute (for email ingestion)

---

## Monitoring & Alerting

### Required Monitoring
- [ ] Application uptime (5-minute intervals)
- [ ] Database connection pool
- [ ] API response times (P50, P95, P99)
- [ ] Error rates by endpoint
- [ ] Login failure rates
- [ ] Disk space usage
- [ ] Memory utilization
- [ ] CPU utilization

### Alert Thresholds
| Metric | Warning | Critical |
|--------|---------|----------|
| Response time P95 | > 500ms | > 2000ms |
| Error rate | > 1% | > 5% |
| CPU usage | > 70% | > 90% |
| Memory usage | > 80% | > 95% |
| Disk usage | > 70% | > 85% |
| Failed logins (per hour) | > 10 | > 50 |

### Log Retention
- Application logs: 90 days
- Audit logs: 2 years (configurable, SOC2 minimum)
- Security logs: 1 year
- Access logs: 90 days

---

## Backup & Disaster Recovery

### Backup Schedule
| Type | Frequency | Retention |
|------|-----------|-----------|
| Full database | Daily | 30 days |
| Incremental | Hourly | 7 days |
| Transaction logs | Continuous | 7 days |
| Configuration | On change | 90 days |

### Recovery Objectives
- **RTO (Recovery Time Objective):** 4 hours
- **RPO (Recovery Point Objective):** 1 hour

### DR Testing Schedule
- Quarterly: Test restore from backup
- Annually: Full disaster recovery drill

---

## Ongoing Maintenance

### Daily
- [ ] Review security alerts
- [ ] Check backup completion
- [ ] Monitor error rates

### Weekly
- [ ] Review audit logs for anomalies
- [ ] Check for security patches
- [ ] Review failed login attempts

### Monthly
- [ ] Apply security patches
- [ ] Review user access
- [ ] Test backup restore
- [ ] Review performance metrics

### Quarterly
- [ ] User access certification review
- [ ] Security awareness training
- [ ] Disaster recovery test
- [ ] Vendor security review

### Annually
- [ ] Penetration testing
- [ ] Full SOC2 audit preparation
- [ ] Policy review and updates
- [ ] DR plan review and update

---

## Support Contacts

| Role | Contact | Escalation |
|------|---------|------------|
| Application Support | TBD | TBD |
| Database Admin | TBD | TBD |
| Security Team | TBD | TBD |
| On-Call Engineer | TBD | TBD |

---

## Appendix A: Database Schema Reference

Key tables requiring attention:
- `users` - User accounts with MFA fields
- `audit_logs` - All system activities (SOC2 critical)
- `engagement_emails` - Filed client emails
- `sessions` - Active user sessions

---

## Appendix B: API Endpoints Reference

### Public Endpoints (No Auth)
- `POST /api/webhooks/inbound-email` - Email filing webhook

### Protected Endpoints (Auth Required)
- All `/api/*` endpoints require authentication
- Role-based access enforced per endpoint

---

## Document Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Dec 2025 | System | Initial document |

