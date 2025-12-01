# IT Deployment Guide - Infrastructure Requirements

## Overview

This guide documents the external infrastructure requirements for deploying the Training Management Application in a SOC2-compliant production environment. The application code provides security controls; this guide covers the infrastructure layer.

---

## 1. Environment Requirements

### 1.1 Required Environment Variables

```env
# Database (Required)
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require

# Session Management (Required)
SESSION_SECRET=<minimum 32 characters, cryptographically random>
SESSION_STORE_URL=redis://host:6379  # For production session storage

# Application
NODE_ENV=production
PORT=5000

# Optional: MFA Provider
MFA_ISSUER=TrainingHub
TOTP_SECRET_ENCRYPTION_KEY=<32 character key for encrypting MFA secrets>

# Optional: Email Integration
SMTP_HOST=smtp.provider.com
SMTP_PORT=587
SMTP_USER=noreply@domain.com
SMTP_PASS=<encrypted>
```

### 1.2 Secret Management

**Required**: Use a dedicated secrets manager (HashiCorp Vault, AWS Secrets Manager, or similar)

**Never**:
- Store secrets in source control
- Pass secrets via command line arguments
- Log secret values

**Rotation Schedule**:
| Secret | Rotation Frequency |
|--------|-------------------|
| SESSION_SECRET | 90 days |
| Database credentials | 90 days |
| API keys | 90 days |
| MFA encryption key | Annually |

---

## 2. Database Configuration

### 2.1 PostgreSQL Requirements

**Minimum Version**: PostgreSQL 14+

**Security Configuration**:
```sql
-- Enforce SSL connections
ALTER SYSTEM SET ssl = on;

-- Require strong passwords
ALTER SYSTEM SET password_encryption = 'scram-sha-256';

-- Enable connection logging
ALTER SYSTEM SET log_connections = on;
ALTER SYSTEM SET log_disconnections = on;
```

### 2.2 Connection Security

- **TLS Required**: All connections must use TLS 1.2+
- **Connection Pooling**: Use PgBouncer or similar with connection limits
- **IP Allowlisting**: Restrict to application server IPs only

### 2.3 Backup Configuration

**Requirements**:
- Daily full backups
- Point-in-time recovery enabled
- 30-day retention minimum
- Cross-region replication for disaster recovery

**Verification**:
- Weekly restore tests
- Integrity verification via checksums

### 2.4 Audit Log Immutability

Configure the `audit_logs` table for append-only access:

```sql
-- Create audit log write-only role
CREATE ROLE audit_writer;
GRANT INSERT ON audit_logs TO audit_writer;
REVOKE UPDATE, DELETE ON audit_logs FROM audit_writer;

-- Application uses this role for audit writes
CREATE ROLE app_user;
GRANT audit_writer TO app_user;
```

---

## 3. Session Store Configuration

### 3.1 Redis Configuration (Recommended)

```conf
# redis.conf for production
requirepass <strong-password>
bind 127.0.0.1
port 6379
maxmemory 256mb
maxmemory-policy volatile-lru

# TLS
tls-port 6380
tls-cert-file /path/to/redis.crt
tls-key-file /path/to/redis.key
tls-ca-cert-file /path/to/ca.crt
```

### 3.2 Session Security Settings

Apply via application configuration:
```typescript
{
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true,           // HTTPS only
    httpOnly: true,         // No JavaScript access
    sameSite: 'strict',     // CSRF protection
    maxAge: 3600000,        // 1 hour
    domain: '.yourdomain.com'
  },
  rolling: true,            // Extend session on activity
  name: '__Host-session'    // Secure cookie prefix
}
```

---

## 4. Multi-Factor Authentication

### 4.1 TOTP Implementation

The application schema supports MFA:
```typescript
mfaEnabled: boolean("mfa_enabled").default(false),
mfaSecret: text("mfa_secret"),  // Encrypted TOTP secret
```

**External Requirements**:
1. Encrypt `mfaSecret` at rest using `TOTP_SECRET_ENCRYPTION_KEY`
2. Generate QR codes for authenticator app enrollment
3. Provide backup codes (store hashed)

### 4.2 Recommended Providers

For enterprise SSO with MFA:
- Okta
- Azure AD
- Auth0
- Google Workspace

### 4.3 MFA Enforcement Policy

| Role | MFA Requirement |
|------|----------------|
| admin | Required |
| training_manager | Required |
| finance | Required |
| trainer | Optional |

---

## 5. Network Security

### 5.1 TLS Configuration

**Requirements**:
- TLS 1.2 minimum, TLS 1.3 preferred
- Strong cipher suites only
- HSTS enabled with 1-year max-age

**Nginx Example**:
```nginx
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
ssl_prefer_server_ciphers on;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

### 5.2 Web Application Firewall (WAF)

**Required Rules**:
- SQL injection protection
- XSS protection
- Rate limiting (supplement to application-level)
- Bot detection

**Recommended Services**:
- Cloudflare WAF
- AWS WAF
- Azure Front Door

### 5.3 DDoS Protection

- Enable at CDN/WAF layer
- Configure rate limiting thresholds
- Set up alerting for traffic anomalies

---

## 6. Logging & Monitoring

### 6.1 Centralized Logging

**Requirements**:
- Ship logs to centralized system (ELK, Splunk, Datadog)
- Separate application logs from audit logs
- Enable log integrity verification

**Log Retention**:
| Log Type | Retention |
|----------|----------|
| Application | 90 days |
| Access | 1 year |
| Audit | 2 years |
| Security events | 7 years |

### 6.2 Audit Log Immutability

Configure log storage for append-only:
- S3 with Object Lock
- Azure Blob with Immutable Storage
- GCS with Retention Policies

### 6.3 Monitoring & Alerting

**Required Alerts**:
| Event | Threshold | Response |
|-------|-----------|----------|
| Failed logins | 5 in 5 minutes | Investigate |
| Account lockouts | Any | Review |
| Admin actions | All | Audit |
| 500 errors | 10 in 1 minute | On-call |
| Rate limit hits | 100 in 1 minute | Review |

---

## 7. Deployment Pipeline

### 7.1 CI/CD Security

**Requirements**:
- Signed commits required
- Branch protection on main
- Automated security scanning (SAST/DAST)
- Dependency vulnerability scanning

### 7.2 Approval Workflow

| Environment | Approvers Required |
|-------------|-------------------|
| Development | None (automated) |
| Staging | 1 developer |
| Production | 2 (including security) |

### 7.3 Rollback Procedure

1. Identify issue via monitoring
2. Trigger rollback via CI/CD
3. Verify rollback successful
4. Investigate root cause
5. Document in incident log

---

## 8. Backup & Recovery

### 8.1 Backup Schedule

| Data | Frequency | Retention | Location |
|------|-----------|-----------|----------|
| Database | Daily | 30 days | Cross-region |
| Audit logs | Hourly | 2 years | Immutable storage |
| Configuration | On change | 90 days | Version control |
| Sessions | None | N/A | Ephemeral |

### 8.2 Recovery Objectives

- **RTO (Recovery Time Objective)**: 4 hours
- **RPO (Recovery Point Objective)**: 1 hour

### 8.3 Disaster Recovery

1. Secondary region with warm standby
2. Database replication to secondary
3. DNS failover via health checks
4. Documented runbook for failover

---

## 9. Compliance Checklist

### Pre-Production Checklist

- [ ] SSL certificates installed and valid
- [ ] Environment variables configured in secrets manager
- [ ] Database backup automation verified
- [ ] Monitoring and alerting configured
- [ ] WAF rules enabled
- [ ] Session store (Redis) configured with TLS
- [ ] Audit log shipping to immutable storage
- [ ] MFA enabled for admin users
- [ ] Rate limiting configured at infrastructure layer
- [ ] DDoS protection enabled

### Ongoing Compliance

- [ ] Weekly: Review security alerts
- [ ] Monthly: Rotate secrets per schedule
- [ ] Quarterly: Penetration testing
- [ ] Annually: SOC2 Type II audit
- [ ] Annually: Disaster recovery test

---

## 10. Support Contacts

| Role | Contact | Escalation |
|------|---------|------------|
| Security Team | security@company.com | 24/7 on-call |
| Database Admin | dba@company.com | Business hours |
| Infrastructure | ops@company.com | 24/7 on-call |

---

*Document Version: 1.0*
*Last Updated: December 2024*
*Next Review: March 2025*
