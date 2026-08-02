# Automated Carwash Notification System

This project is a car wash notification system with a static frontend and a Postgres database schema.

## Postgres database setup

1. Install PostgreSQL and make sure `psql` is available.
2. Run the SQL script:

```bash
psql -U postgres -f src/database/database.sql
```

3. The script creates the `carwash_notification_system` database and sets up:
- `users`
- `bookings`
- `notifications`

## Notes

- The current frontend uses localStorage and is not yet wired to the Postgres backend.
- Use the database script as the starting point for backend integration.
