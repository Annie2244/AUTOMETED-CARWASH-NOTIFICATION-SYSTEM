-- PostgreSQL database schema for the Car Wash Notification System.
-- Run this file with a Postgres user that can create databases.
-- Example:
--   psql -U postgres -f src/database/database.sql

CREATE DATABASE carwash_notification_system;
\connect carwash_notification_system;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'customer', 'attendant')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attendant_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  service TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  price NUMERIC(10,2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO users (name, email, password_hash, role) VALUES
  ('Admin User', 'admin@example.com', '$2b$10$examplehashadmin', 'admin'),
  ('Jane Customer', 'jane.customer@example.com', '$2b$10$examplehashcustomer', 'customer'),
  ('Mark Attendant', 'mark.attendant@example.com', '$2b$10$examplehashattendant', 'attendant');

INSERT INTO bookings (customer_id, attendant_id, service, scheduled_at, status, price, notes) VALUES
  (2, 3, 'Exterior Wash', '2026-08-01 10:00:00+03', 'confirmed', 1200.00, 'Customer requested wax'),
  (2, 3, 'Interior Cleanup', '2026-08-01 11:30:00+03', 'pending', 800.00, 'Add air freshener');

INSERT INTO notifications (user_id, title, message) VALUES
  (2, 'Booking Confirmed', 'Your exterior wash appointment is confirmed for 1 August at 10:00.'),
  (3, 'New Assignment', 'You have been assigned a new booking for 1 August at 10:00.');
