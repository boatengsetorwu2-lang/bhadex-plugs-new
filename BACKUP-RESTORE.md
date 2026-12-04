# BHADEX PLUGS — Backup and restore runbook

This runbook is a procedure, not proof that a backup exists. Confirm the database host's backup feature and retention in its dashboard.

## Before using production data

- Have the database owner / an authorized adult supervise this process.
- Never paste a database URL, password, API key, or backup file into chat, GitHub, or a public issue.
- Store backups in private, access-controlled storage. Encrypt them at rest and restrict access.
- Keep at least one backup separate from the production database account.
- Do not test restoration over the live production database.

## Create a PostgreSQL backup

Run this from a trusted computer with PostgreSQL client tools installed. Set the database connection through a secure environment variable or your host's approved connection method; do not put credentials directly into shell history.

```bash
pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" --file="bhadex-plugs-$(date +%Y%m%d-%H%M%S).dump"
```

Check that the dump file exists and has a non-zero size. Move it to encrypted private storage. Keep a dated record of when it was created and which database it came from.

## Restore test — staging database only

1. Create a separate, empty staging PostgreSQL database.
2. Confirm the target is staging, not production.
3. Restore the dump into staging:

```bash
pg_restore --clean --if-exists --no-owner --no-acl --dbname="$STAGING_DATABASE_URL" "bhadex-plugs-backup.dump"
```

4. Check that the app can start against staging and that expected tables exist (for example `orders`, `customers`, `customer_referrals`, `refund_requests`, and `staff_accounts`).
5. Check a small sample of records without exposing customer information.
6. Record the restore date, result, and any errors. Do not point the live Render service at staging.

## Restore readiness checklist

- [ ] A recent backup is available in private storage.
- [ ] The backup file is non-empty and retained separately from production.
- [ ] A staging database was created separately.
- [ ] Restore completed without errors.
- [ ] Required tables and application startup were checked.
- [ ] The production database was not modified.

## Important

A successful `pg_dump` command does not prove that the backup can be restored. Only a successful staging restore test verifies the recovery procedure. Check the current Render PostgreSQL plan and dashboard for provider-managed backup and point-in-time recovery availability; do not assume those features are enabled.
