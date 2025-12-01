# AWS Deployment Guide - SOC2 Compliant Infrastructure

This guide provides specific AWS implementation instructions for deploying the Training Management Application with full SOC2 compliance.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              AWS Cloud                                       │
│                                                                             │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐                     │
│  │   Route 53  │───▶│ CloudFront  │───▶│   AWS WAF   │                     │
│  └─────────────┘    └─────────────┘    └─────────────┘                     │
│                                               │                             │
│                                               ▼                             │
│                          ┌────────────────────────────────┐                │
│                          │    Application Load Balancer   │                │
│                          └────────────────────────────────┘                │
│                                       │                                     │
│                    ┌──────────────────┼──────────────────┐                 │
│                    ▼                  ▼                  ▼                 │
│              ┌──────────┐      ┌──────────┐      ┌──────────┐             │
│              │   ECS    │      │   ECS    │      │   ECS    │             │
│              │ Task 1   │      │ Task 2   │      │ Task N   │             │
│              └──────────┘      └──────────┘      └──────────┘             │
│                    │                                    │                   │
│         ┌─────────┴────────────────────────────────────┤                   │
│         ▼                                              ▼                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐            │
│  │ ElastiCache  │  │   RDS        │  │   S3 (Audit Logs)    │            │
│  │   (Redis)    │  │ PostgreSQL   │  │   + Object Lock      │            │
│  └──────────────┘  └──────────────┘  └──────────────────────┘            │
│         │                │                      │                         │
│         └────────────────┴──────────────────────┘                         │
│                          │                                                 │
│  ┌──────────────┐  ┌─────┴──────┐  ┌──────────────┐  ┌──────────────┐   │
│  │   Cognito    │  │  Secrets   │  │  CloudWatch  │  │   CloudTrail │   │
│  │   (MFA)      │  │  Manager   │  │   Logs       │  │              │   │
│  └──────────────┘  └────────────┘  └──────────────┘  └──────────────┘   │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Session Store (Amazon ElastiCache for Redis)

### Why Redis?
- Cluster-safe session storage across multiple app instances
- Sub-millisecond latency for session lookups
- Automatic failover with Multi-AZ deployment

### Step 1: Create ElastiCache Cluster

```bash
# Create a Redis cluster via AWS CLI
aws elasticache create-replication-group \
  --replication-group-id training-app-sessions \
  --replication-group-description "Session store for Training App" \
  --engine redis \
  --engine-version 7.0 \
  --cache-node-type cache.t3.small \
  --num-cache-clusters 2 \
  --automatic-failover-enabled \
  --multi-az-enabled \
  --at-rest-encryption-enabled \
  --transit-encryption-enabled \
  --auth-token <your-auth-token> \
  --snapshot-retention-limit 7
```

### Step 2: Update Application Session Configuration

Create `server/config/session.ts`:

```typescript
import session from 'express-session';
import RedisStore from 'connect-redis';
import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL,
  password: process.env.REDIS_AUTH_TOKEN,
  socket: {
    tls: true,
    rejectUnauthorized: true
  }
});

redisClient.connect().catch(console.error);

export const sessionMiddleware = session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  name: '__Host-session',
  cookie: {
    secure: true,
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 60 * 60 * 1000, // 1 hour
    domain: process.env.APP_DOMAIN
  },
  rolling: true
});
```

### Step 3: Environment Variables

```env
REDIS_URL=rediss://training-app-sessions.xxxxx.use1.cache.amazonaws.com:6379
REDIS_AUTH_TOKEN=<your-auth-token>
```

### Cost Estimate
- `cache.t3.small` x 2 (Multi-AZ): ~$50/month

---

## 2. Multi-Factor Authentication (Amazon Cognito)

### Why Cognito?
- Built-in TOTP/SMS MFA support
- Integrates with AWS WAF for abuse protection
- Managed user directory with SOC2 compliance

### Step 1: Create Cognito User Pool

```bash
# Create user pool with MFA
aws cognito-idp create-user-pool \
  --pool-name training-app-users \
  --mfa-configuration ON \
  --auto-verified-attributes email \
  --username-attributes email \
  --policies '{
    "PasswordPolicy": {
      "MinimumLength": 12,
      "RequireUppercase": true,
      "RequireLowercase": true,
      "RequireNumbers": true,
      "RequireSymbols": true
    }
  }' \
  --account-recovery-setting '{
    "RecoveryMechanisms": [
      {"Priority": 1, "Name": "verified_email"}
    ]
  }'
```

### Step 2: Create App Client

```bash
aws cognito-idp create-user-pool-client \
  --user-pool-id <your-pool-id> \
  --client-name training-app-web \
  --generate-secret \
  --explicit-auth-flows ALLOW_USER_SRP_AUTH ALLOW_REFRESH_TOKEN_AUTH \
  --supported-identity-providers COGNITO \
  --callback-urls https://your-domain.com/auth/callback \
  --logout-urls https://your-domain.com/logout \
  --allowed-o-auth-flows code \
  --allowed-o-auth-scopes openid email profile
```

### Step 3: Application Integration

Install the AWS Cognito SDK:

```bash
npm install amazon-cognito-identity-js @aws-sdk/client-cognito-identity-provider
```

Create `server/auth/cognito.ts`:

```typescript
import { CognitoIdentityProviderClient, InitiateAuthCommand, 
         RespondToAuthChallengeCommand } from '@aws-sdk/client-cognito-identity-provider';

const cognitoClient = new CognitoIdentityProviderClient({ 
  region: process.env.AWS_REGION 
});

export async function authenticateUser(email: string, password: string) {
  const response = await cognitoClient.send(new InitiateAuthCommand({
    AuthFlow: 'USER_SRP_AUTH',
    ClientId: process.env.COGNITO_CLIENT_ID,
    AuthParameters: {
      USERNAME: email,
      PASSWORD: password
    }
  }));

  // Handle MFA challenge
  if (response.ChallengeName === 'SOFTWARE_TOKEN_MFA') {
    return { 
      requiresMfa: true, 
      session: response.Session 
    };
  }

  return { 
    accessToken: response.AuthenticationResult?.AccessToken,
    idToken: response.AuthenticationResult?.IdToken,
    refreshToken: response.AuthenticationResult?.RefreshToken
  };
}

export async function verifyMfa(session: string, mfaCode: string, email: string) {
  const response = await cognitoClient.send(new RespondToAuthChallengeCommand({
    ChallengeName: 'SOFTWARE_TOKEN_MFA',
    ClientId: process.env.COGNITO_CLIENT_ID,
    Session: session,
    ChallengeResponses: {
      USERNAME: email,
      SOFTWARE_TOKEN_MFA_CODE: mfaCode
    }
  }));

  return {
    accessToken: response.AuthenticationResult?.AccessToken,
    idToken: response.AuthenticationResult?.IdToken
  };
}
```

### Step 4: Environment Variables

```env
COGNITO_USER_POOL_ID=us-east-1_xxxxxxxxx
COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
COGNITO_CLIENT_SECRET=<from-aws-console>
AWS_REGION=us-east-1
```

### Cost Estimate
- First 50,000 MAUs: Free tier
- 50,000+ MAUs: $0.0055 per MAU

---

## 3. Secrets Management (AWS Secrets Manager)

### Why Secrets Manager?
- Automatic rotation support
- Encryption at rest with AWS KMS
- Fine-grained IAM access control
- Audit trail via CloudTrail

### Step 1: Create Secrets

```bash
# Database credentials
aws secretsmanager create-secret \
  --name training-app/database \
  --description "PostgreSQL database credentials" \
  --secret-string '{
    "host": "training-app.xxxxx.us-east-1.rds.amazonaws.com",
    "port": 5432,
    "username": "app_user",
    "password": "<strong-password>",
    "database": "training_app"
  }'

# Session secret
aws secretsmanager create-secret \
  --name training-app/session-secret \
  --description "Express session encryption key" \
  --secret-string '{"secret": "<32-character-random-string>"}'

# Redis auth token
aws secretsmanager create-secret \
  --name training-app/redis \
  --description "ElastiCache Redis auth token" \
  --secret-string '{"authToken": "<your-auth-token>"}'
```

### Step 2: Enable Automatic Rotation

```bash
# Enable 30-day rotation for database credentials
aws secretsmanager rotate-secret \
  --secret-id training-app/database \
  --rotation-lambda-arn arn:aws:lambda:us-east-1:xxxx:function:SecretsManagerRDSRotation \
  --rotation-rules '{"AutomaticallyAfterDays": 30}'
```

### Step 3: Application Integration

Create `server/config/secrets.ts`:

```typescript
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

const secretsClient = new SecretsManagerClient({ region: process.env.AWS_REGION });

const secretCache: Record<string, { value: any; expiresAt: number }> = {};

export async function getSecret(secretName: string): Promise<any> {
  // Check cache (5 minute TTL)
  const cached = secretCache[secretName];
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const response = await secretsClient.send(new GetSecretValueCommand({
    SecretId: `training-app/${secretName}`
  }));

  const value = JSON.parse(response.SecretString!);
  
  // Cache for 5 minutes
  secretCache[secretName] = {
    value,
    expiresAt: Date.now() + 5 * 60 * 1000
  };

  return value;
}

// Usage in application startup
export async function loadSecrets() {
  const [dbSecrets, sessionSecrets, redisSecrets] = await Promise.all([
    getSecret('database'),
    getSecret('session-secret'),
    getSecret('redis')
  ]);

  process.env.DATABASE_URL = `postgresql://${dbSecrets.username}:${dbSecrets.password}@${dbSecrets.host}:${dbSecrets.port}/${dbSecrets.database}`;
  process.env.SESSION_SECRET = sessionSecrets.secret;
  process.env.REDIS_AUTH_TOKEN = redisSecrets.authToken;
}
```

### Cost Estimate
- Per secret: $0.40/month
- Per 10,000 API calls: $0.05
- Estimated: ~$5/month

---

## 4. Audit Log Immutability (Amazon S3 with Object Lock)

### Why S3 Object Lock?
- WORM (Write Once Read Many) compliance
- Legal hold and governance modes
- Tamper-evident storage for SOC2

### Step 1: Create S3 Bucket with Object Lock

```bash
# Create bucket with Object Lock enabled
aws s3api create-bucket \
  --bucket training-app-audit-logs \
  --region us-east-1 \
  --object-lock-enabled-for-bucket

# Set default retention (2 years - GOVERNANCE mode)
aws s3api put-object-lock-configuration \
  --bucket training-app-audit-logs \
  --object-lock-configuration '{
    "ObjectLockEnabled": "Enabled",
    "Rule": {
      "DefaultRetention": {
        "Mode": "GOVERNANCE",
        "Years": 2
      }
    }
  }'

# Enable versioning (required for Object Lock)
aws s3api put-bucket-versioning \
  --bucket training-app-audit-logs \
  --versioning-configuration Status=Enabled
```

### Step 2: Create Audit Log Export Service

Create `server/services/auditExporter.ts`:

```typescript
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { storage } from '../storage';

const s3Client = new S3Client({ region: process.env.AWS_REGION });

export async function exportAuditLogs() {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  
  // Get audit logs from last 24 hours
  const logs = await storage.getAuditLogs({ since: oneDayAgo });
  
  if (logs.length === 0) return;

  const date = new Date().toISOString().split('T')[0];
  const key = `audit-logs/${date}/${Date.now()}.json`;

  await s3Client.send(new PutObjectCommand({
    Bucket: process.env.AUDIT_LOG_BUCKET,
    Key: key,
    Body: JSON.stringify(logs, null, 2),
    ContentType: 'application/json',
    // Additional tamper protection
    ObjectLockMode: 'GOVERNANCE',
    ObjectLockRetainUntilDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000) // 2 years
  }));

  console.log(`Exported ${logs.length} audit logs to ${key}`);
}

// Run daily via scheduled task
setInterval(exportAuditLogs, 24 * 60 * 60 * 1000);
```

### Cost Estimate
- S3 Standard: $0.023/GB/month
- Object Lock: No additional cost
- Estimated (100GB/year): ~$2.30/month

---

## 5. Rate Limiting (Cluster-Safe with Redis)

### Update Rate Limiter to Use Redis

Create `server/middleware/rateLimitRedis.ts`:

```typescript
import { Request, Response, NextFunction } from 'express';
import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL,
  password: process.env.REDIS_AUTH_TOKEN
});

redisClient.connect().catch(console.error);

interface RateLimitConfig {
  requests: number;
  windowMs: number;
}

const CONFIGS: Record<string, RateLimitConfig> = {
  default: { requests: 100, windowMs: 60 * 1000 },
  auth: { requests: 5, windowMs: 15 * 60 * 1000 },
  sensitive: { requests: 10, windowMs: 60 * 1000 }
};

export function rateLimit(type: keyof typeof CONFIGS = 'default') {
  const config = CONFIGS[type];

  return async (req: Request, res: Response, next: NextFunction) => {
    const key = `ratelimit:${type}:${req.ip}`;
    
    try {
      const current = await redisClient.incr(key);
      
      if (current === 1) {
        await redisClient.pExpire(key, config.windowMs);
      }

      const ttl = await redisClient.pTTL(key);
      
      res.setHeader('X-RateLimit-Limit', config.requests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, config.requests - current));
      res.setHeader('X-RateLimit-Reset', Date.now() + ttl);

      if (current > config.requests) {
        res.setHeader('Retry-After', Math.ceil(ttl / 1000));
        return res.status(429).json({
          error: 'Too many requests',
          code: 'RATE_LIMITED',
          retryAfter: Math.ceil(ttl / 1000)
        });
      }

      next();
    } catch (error) {
      // Fail open - allow request if Redis is unavailable
      console.error('Rate limit check failed:', error);
      next();
    }
  };
}
```

---

## 6. WAF & DDoS Protection (AWS WAF + Shield)

### Step 1: Create WAF Web ACL

```bash
# Create Web ACL with managed rule groups
aws wafv2 create-web-acl \
  --name training-app-waf \
  --scope CLOUDFRONT \
  --default-action '{"Allow": {}}' \
  --visibility-config '{
    "SampledRequestsEnabled": true,
    "CloudWatchMetricsEnabled": true,
    "MetricName": "TrainingAppWAF"
  }' \
  --rules '[
    {
      "Name": "AWSManagedRulesCommonRuleSet",
      "Priority": 1,
      "Statement": {
        "ManagedRuleGroupStatement": {
          "VendorName": "AWS",
          "Name": "AWSManagedRulesCommonRuleSet"
        }
      },
      "OverrideAction": {"None": {}},
      "VisibilityConfig": {
        "SampledRequestsEnabled": true,
        "CloudWatchMetricsEnabled": true,
        "MetricName": "CommonRuleSet"
      }
    },
    {
      "Name": "AWSManagedRulesSQLiRuleSet",
      "Priority": 2,
      "Statement": {
        "ManagedRuleGroupStatement": {
          "VendorName": "AWS",
          "Name": "AWSManagedRulesSQLiRuleSet"
        }
      },
      "OverrideAction": {"None": {}},
      "VisibilityConfig": {
        "SampledRequestsEnabled": true,
        "CloudWatchMetricsEnabled": true,
        "MetricName": "SQLiRuleSet"
      }
    },
    {
      "Name": "RateLimitRule",
      "Priority": 3,
      "Statement": {
        "RateBasedStatement": {
          "Limit": 2000,
          "AggregateKeyType": "IP"
        }
      },
      "Action": {"Block": {}},
      "VisibilityConfig": {
        "SampledRequestsEnabled": true,
        "CloudWatchMetricsEnabled": true,
        "MetricName": "RateLimitRule"
      }
    }
  ]'
```

### Step 2: Enable AWS Shield Standard

AWS Shield Standard is automatically enabled for all AWS accounts at no additional cost. It provides:
- DDoS protection for L3/L4 attacks
- Always-on detection and mitigation

For enhanced protection, consider Shield Advanced ($3,000/month).

### Cost Estimate
- WAF: $5/month + $1 per million requests
- Shield Standard: Free
- Shield Advanced: $3,000/month (optional)

---

## 7. Database Security (Amazon RDS PostgreSQL)

### Step 1: Create RDS Instance

```bash
aws rds create-db-instance \
  --db-instance-identifier training-app-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.4 \
  --master-username admin \
  --master-user-password <strong-password> \
  --allocated-storage 100 \
  --storage-type gp3 \
  --storage-encrypted \
  --kms-key-id alias/aws/rds \
  --multi-az \
  --vpc-security-group-ids sg-xxxxxxxxx \
  --db-subnet-group-name training-app-db-subnet \
  --backup-retention-period 30 \
  --delete-automated-backups \
  --enable-cloudwatch-logs-exports '["postgresql", "upgrade"]' \
  --enable-iam-database-authentication \
  --deletion-protection
```

### Step 2: Configure Security Group

```bash
# Allow only from application security group
aws ec2 authorize-security-group-ingress \
  --group-id sg-database \
  --protocol tcp \
  --port 5432 \
  --source-group sg-application
```

### Step 3: Create Application User with Limited Permissions

```sql
-- Connect as admin and create application user
CREATE ROLE app_user WITH LOGIN PASSWORD '<strong-password>';

-- Grant minimal required permissions
GRANT CONNECT ON DATABASE training_app TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;

-- Restrict audit log modifications
REVOKE UPDATE, DELETE ON audit_logs FROM app_user;

-- Create read-only role for reporting
CREATE ROLE readonly_user WITH LOGIN PASSWORD '<password>';
GRANT CONNECT ON DATABASE training_app TO readonly_user;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly_user;
```

### Cost Estimate
- `db.t3.medium` Multi-AZ: ~$140/month
- Storage (100GB): ~$12/month
- Backups (30 days): ~$10/month

---

## 8. Monitoring & Alerting (CloudWatch)

### Step 1: Create Log Groups

```bash
# Application logs
aws logs create-log-group --log-group-name /training-app/application

# Audit logs
aws logs create-log-group --log-group-name /training-app/audit

# Set retention
aws logs put-retention-policy \
  --log-group-name /training-app/audit \
  --retention-in-days 730  # 2 years
```

### Step 2: Create Security Alarms

```bash
# Failed login attempts alarm
aws cloudwatch put-metric-alarm \
  --alarm-name training-app-failed-logins \
  --alarm-description "High number of failed login attempts" \
  --metric-name FailedLoginAttempts \
  --namespace TrainingApp \
  --statistic Sum \
  --period 300 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1 \
  --alarm-actions arn:aws:sns:us-east-1:xxxx:security-alerts

# Account lockouts alarm
aws cloudwatch put-metric-alarm \
  --alarm-name training-app-account-lockouts \
  --alarm-description "Account lockout detected" \
  --metric-name AccountLockouts \
  --namespace TrainingApp \
  --statistic Sum \
  --period 60 \
  --threshold 1 \
  --comparison-operator GreaterThanOrEqualToThreshold \
  --evaluation-periods 1 \
  --alarm-actions arn:aws:sns:us-east-1:xxxx:security-alerts

# Privileged action alarm
aws cloudwatch put-metric-alarm \
  --alarm-name training-app-privileged-actions \
  --alarm-description "Privileged action performed" \
  --metric-name PrivilegedActions \
  --namespace TrainingApp \
  --statistic Sum \
  --period 60 \
  --threshold 1 \
  --comparison-operator GreaterThanOrEqualToThreshold \
  --evaluation-periods 1 \
  --alarm-actions arn:aws:sns:us-east-1:xxxx:security-alerts
```

### Step 3: Application CloudWatch Integration

Create `server/services/cloudwatch.ts`:

```typescript
import { CloudWatchClient, PutMetricDataCommand } from '@aws-sdk/client-cloudwatch';

const cloudwatch = new CloudWatchClient({ region: process.env.AWS_REGION });

export async function recordSecurityMetric(metricName: string, value: number = 1) {
  await cloudwatch.send(new PutMetricDataCommand({
    Namespace: 'TrainingApp',
    MetricData: [{
      MetricName: metricName,
      Value: value,
      Unit: 'Count',
      Timestamp: new Date()
    }]
  }));
}

// Usage in auth middleware
export async function onLoginFailed(userId: string) {
  await recordSecurityMetric('FailedLoginAttempts');
}

export async function onAccountLocked(userId: string) {
  await recordSecurityMetric('AccountLockouts');
}

export async function onPrivilegedAction(action: string) {
  await recordSecurityMetric('PrivilegedActions');
}
```

### Cost Estimate
- CloudWatch Logs: $0.50/GB ingested
- CloudWatch Metrics: First 10 custom metrics free, then $0.30/metric
- Alarms: $0.10/alarm/month

---

## 9. Infrastructure as Code (Terraform)

For repeatable deployments, use Terraform:

```hcl
# main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  
  backend "s3" {
    bucket = "training-app-terraform-state"
    key    = "prod/terraform.tfstate"
    region = "us-east-1"
    encrypt = true
  }
}

provider "aws" {
  region = "us-east-1"
}

module "vpc" {
  source = "terraform-aws-modules/vpc/aws"
  
  name = "training-app-vpc"
  cidr = "10.0.0.0/16"
  
  azs             = ["us-east-1a", "us-east-1b"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]
  
  enable_nat_gateway = true
}

# ... additional resources
```

---

## 10. Deployment Checklist

### Pre-Deployment

- [ ] Create VPC with private subnets for application/database
- [ ] Create security groups with minimal required access
- [ ] Create RDS PostgreSQL instance with Multi-AZ
- [ ] Create ElastiCache Redis cluster with encryption
- [ ] Create Cognito user pool with MFA enabled
- [ ] Create S3 bucket with Object Lock for audit logs
- [ ] Create secrets in Secrets Manager
- [ ] Configure WAF with managed rule groups
- [ ] Set up CloudWatch log groups and alarms
- [ ] Create SNS topic for security alerts

### Application Deployment

- [ ] Build Docker image with production dependencies
- [ ] Push image to ECR
- [ ] Create ECS task definition with secrets
- [ ] Deploy ECS service with load balancer
- [ ] Configure CloudFront distribution
- [ ] Update DNS in Route 53

### Post-Deployment Verification

- [ ] Test authentication flow with MFA
- [ ] Verify session persistence across restarts
- [ ] Confirm audit logs appearing in S3
- [ ] Validate WAF is blocking test attacks
- [ ] Test CloudWatch alarms with simulated events
- [ ] Verify database backups are running

---

## Cost Summary

| Service | Monthly Cost |
|---------|-------------|
| ECS Fargate (2 tasks) | ~$70 |
| RDS PostgreSQL (Multi-AZ) | ~$160 |
| ElastiCache Redis (Multi-AZ) | ~$50 |
| S3 (Audit Logs) | ~$5 |
| Secrets Manager | ~$5 |
| CloudWatch | ~$20 |
| WAF | ~$10 |
| NAT Gateway | ~$35 |
| Load Balancer | ~$20 |
| **Total** | **~$375/month** |

---

## Support Resources

- [AWS Well-Architected Security Pillar](https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/)
- [AWS SOC Compliance](https://aws.amazon.com/compliance/soc-faqs/)
- [Cognito Developer Guide](https://docs.aws.amazon.com/cognito/latest/developerguide/)
- [ElastiCache Best Practices](https://docs.aws.amazon.com/AmazonElastiCache/latest/red-ug/best-practices.html)

---

*Document Version: 1.0*
*Last Updated: December 2024*
