<!-- Template. No real host name, IP, user or key in this file: name the setting, not its value. -->

# Deployment

## Environments

| Environment | Where | Deployed by | Config comes from |
|---|---|---|---|
| {{Production}} | {{provider, region}} | {{release script / pipeline}} | {{secret store, server `.env`}} |

## Release

1. {{The one command or pipeline that builds, checks, scans and publishes. What it refuses to do.}}
2. {{How the new version reaches the server.}}
3. {{How to see that it is healthy.}}

## Rollback

{{The exact steps to return to the previous release. What a rollback does not undo (migrations, data).}}

## Configuration and secrets

| Setting | Purpose | Kept in |
|---|---|---|
| `{{DATABASE_URL}}` | {{...}} | {{secret store}} |

Rotating a secret: {{steps}}.

## Database

- Migrations run {{when and by what}}.
- Backups: {{schedule, where kept, how long}}. Restore: {{steps}}; last tried {{date}}.

## Monitoring

{{Health check URL, where logs are, what alerts exist and who gets them.}}

## Server setup (once)

{{What a new server needs: runtime, reverse proxy, TLS, firewall, the non-root user.}}
