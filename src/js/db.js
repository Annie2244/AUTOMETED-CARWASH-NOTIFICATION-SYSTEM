const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/carwash_notification_system';
let activePool = null;
let poolMode = 'none';

async function createPool() {
  if (activePool) {
    return activePool;
  }

  try {
    activePool = new Pool({
      connectionString,
      ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : false,
    });
    await activePool.query('SELECT 1');
    poolMode = 'postgres';
    return activePool;
  } catch (error) {
    try {
      const { newDb } = require('pg-mem');
      const db = newDb();
      const adapter = db.adapters.createPg();
      activePool = new adapter.Pool();
      poolMode = 'pg-mem';
      await activePool.query('SELECT 1');
      return activePool;
    } catch (fallbackError) {
      throw new Error(`Database connection unavailable. Tried PostgreSQL and pg-mem. ${fallbackError.message}`);
    }
  }
}

async function getPool() {
  if (!activePool) {
    await createPool();
  }
  return activePool;
}

async function initDatabase() {
  const pool = await getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'customer', 'attendant')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      customer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      attendant_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      service TEXT NOT NULL,
      scheduled_at TIMESTAMPTZ NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
      price NUMERIC(10,2) NOT NULL,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const seedPasswordHash = await bcrypt.hash('password123', 10);
  await pool.query(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email) DO NOTHING
  `, ['Demo Admin', 'demo@example.com', seedPasswordHash, 'admin']);

  await pool.query(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email) DO NOTHING
  `, ['Demo Customer', 'customer@example.com', seedPasswordHash, 'customer']);

  await pool.query(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email) DO NOTHING
  `, ['Demo Attendant', 'attendant@example.com', seedPasswordHash, 'attendant']);

  await pool.query(`
    INSERT INTO bookings (customer_id, attendant_id, service, scheduled_at, status, price, notes)
    SELECT id, NULL, 'Exterior Wash', NOW() + INTERVAL '1 day', 'confirmed', 1200.00, 'Demo booking'
    FROM users WHERE email = 'customer@example.com'
  `);

  await pool.query(`
    INSERT INTO bookings (customer_id, attendant_id, service, scheduled_at, status, price, notes)
    SELECT id, NULL, 'Interior Detail', NOW() + INTERVAL '2 days', 'pending', 800.00, 'Awaiting approval'
    FROM users WHERE email = 'customer@example.com'
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      price NUMERIC(10,2) NOT NULL,
      description TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      amount NUMERIC(10,2) NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed')),
      paid_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email) DO NOTHING
  `, ['Demo Admin', 'demo@example.com', seedPasswordHash, 'admin']);

  await pool.query(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email) DO NOTHING
  `, ['Demo Customer', 'customer@example.com', seedPasswordHash, 'customer']);

  await pool.query(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email) DO NOTHING
  `, ['Demo Attendant', 'attendant@example.com', seedPasswordHash, 'attendant']);

  await pool.query(`
    INSERT INTO services (name, price, description)
    VALUES
      ('Exterior Wash', 1200.00, 'Exterior-only wash and dry'),
      ('Interior Detail', 1800.00, 'Interior vacuum, polish, and deodorize')
    ON CONFLICT DO NOTHING
  `);

  await pool.query(`
    INSERT INTO bookings (customer_id, attendant_id, service, scheduled_at, status, price, notes)
    SELECT id, NULL, 'Exterior Wash', NOW() + INTERVAL '1 day', 'confirmed', 1200.00, 'Demo booking'
    FROM users WHERE email = 'customer@example.com'
  `);

  await pool.query(`
    INSERT INTO bookings (customer_id, attendant_id, service, scheduled_at, status, price, notes)
    SELECT id, NULL, 'Interior Detail', NOW() + INTERVAL '2 days', 'pending', 1800.00, 'Awaiting approval'
    FROM users WHERE email = 'customer@example.com'
  `);

  await pool.query(`
    INSERT INTO notifications (user_id, title, message)
    SELECT id, $1, $2
    FROM users WHERE email = 'customer@example.com'
  `, ['New booking', 'Your wash appointment has been scheduled.']);

  await pool.query(`
    INSERT INTO payments (booking_id, amount, payment_method, status, paid_at)
    SELECT b.id, b.price, 'M-Pesa', 'completed', NOW()
    FROM bookings b
    WHERE b.status = 'confirmed'
  `);

  if (poolMode === 'pg-mem') {
    console.log('Using pg-mem for local database testing.');
  }
}

async function ping() {
  const pool = await getPool();
  const result = await pool.query('SELECT 1 AS health_check');
  return result.rows[0].health_check;
}

async function getDashboardStats() {
  const pool = await getPool();
  const [usersResult, bookingsResult, notificationsResult] = await Promise.all([
    pool.query('SELECT COUNT(*)::int AS count FROM users'),
    pool.query('SELECT COUNT(*)::int AS count FROM bookings'),
    pool.query('SELECT COUNT(*)::int AS count FROM notifications'),
  ]);

  return {
    users: usersResult.rows[0].count,
    bookings: bookingsResult.rows[0].count,
    notifications: notificationsResult.rows[0].count,
  };
}

async function registerUser({ name, email, password, role = 'customer' }) {
  const pool = await getPool();
  const passwordHash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at`,
    [name, email.toLowerCase(), passwordHash, role]
  );
  return result.rows[0];
}

async function authenticateUser(email, password) {
  const pool = await getPool();
  const result = await pool.query(
    `SELECT id, name, email, password_hash, role, created_at
     FROM users
     WHERE email = $1`,
    [email.toLowerCase()]
  );

  if (!result.rows[0]) {
    return null;
  }

  const isValid = await bcrypt.compare(password, result.rows[0].password_hash);
  if (!isValid) {
    return null;
  }

  const { password_hash, ...user } = result.rows[0];
  return user;
}

async function listBookings(limit = 10) {
  const pool = await getPool();
  const result = await pool.query(`
    SELECT b.id, b.service, b.status, b.price, b.scheduled_at, u.name AS customer_name, a.name AS attendant_name
    FROM bookings b
    LEFT JOIN users u ON u.id = b.customer_id
    LEFT JOIN users a ON a.id = b.attendant_id
    ORDER BY b.created_at DESC
    LIMIT $1
  `, [limit]);
  return result.rows;
}

async function listCustomers(limit = 50) {
  const pool = await getPool();
  const result = await pool.query(`
    SELECT id, name, email, role, created_at
    FROM users
    WHERE role = 'customer'
    ORDER BY created_at DESC
    LIMIT $1
  `, [limit]);
  return result.rows;
}

async function createCustomer({ name, email, password }) {
  return registerUser({ name, email, password, role: 'customer' });
}

async function listServices(limit = 50) {
  const pool = await getPool();
  const result = await pool.query(`
    SELECT id, name, price, description, created_at
    FROM services
    ORDER BY created_at DESC
    LIMIT $1
  `, [limit]);
  return result.rows;
}

async function createService({ name, price, description }) {
  const pool = await getPool();
  const result = await pool.query(
    `INSERT INTO services (name, price, description)
     VALUES ($1, $2, $3)
     RETURNING id, name, price, description, created_at`,
    [name, price, description]
  );
  return result.rows[0];
}

async function createBooking({ customer_id, attendant_id, service, scheduled_at, status, price, notes }) {
  const pool = await getPool();
  const result = await pool.query(
    `INSERT INTO bookings (customer_id, attendant_id, service, scheduled_at, status, price, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, customer_id, attendant_id, service, scheduled_at, status, price, notes, created_at`,
    [customer_id, attendant_id || null, service, scheduled_at, status, price, notes]
  );
  return result.rows[0];
}

async function updateBooking(id, updates) {
  const pool = await getPool();
  const fields = [];
  const values = [];
  Object.entries(updates).forEach(([key, value]) => {
    if (value !== undefined) {
      fields.push(`${key} = $${fields.length + 1}`);
      values.push(value);
    }
  });
  if (!fields.length) {
    return null;
  }
  values.push(id);
  const result = await pool.query(`
    UPDATE bookings
    SET ${fields.join(', ')}
    WHERE id = $${values.length}
    RETURNING id, customer_id, attendant_id, service, scheduled_at, status, price, notes, created_at
  `, values);
  return result.rows[0];
}

async function deleteBooking(id) {
  const pool = await getPool();
  const result = await pool.query('DELETE FROM bookings WHERE id = $1 RETURNING id', [id]);
  return result.rows[0];
}

async function updateCustomer(id, updates) {
  const pool = await getPool();
  const fields = [];
  const values = [];
  Object.entries(updates).forEach(([key, value]) => {
    if (value !== undefined) {
      fields.push(`${key} = $${fields.length + 1}`);
      values.push(value);
    }
  });
  if (!fields.length) {
    return null;
  }
  values.push(id);
  const result = await pool.query(`
    UPDATE users
    SET ${fields.join(', ')}
    WHERE id = $${values.length} AND role = 'customer'
    RETURNING id, name, email, role, created_at
  `, values);
  return result.rows[0];
}

async function deleteCustomer(id) {
  const pool = await getPool();
  const result = await pool.query("DELETE FROM users WHERE id = $1 AND role = 'customer' RETURNING id", [id]);
  return result.rows[0];
}

async function updateService(id, updates) {
  const pool = await getPool();
  const fields = [];
  const values = [];
  Object.entries(updates).forEach(([key, value]) => {
    if (value !== undefined) {
      fields.push(`${key} = $${fields.length + 1}`);
      values.push(value);
    }
  });
  if (!fields.length) {
    return null;
  }
  values.push(id);
  const result = await pool.query(`
    UPDATE services
    SET ${fields.join(', ')}
    WHERE id = $${values.length}
    RETURNING id, name, price, description, created_at
  `, values);
  return result.rows[0];
}

async function deleteService(id) {
  const pool = await getPool();
  const result = await pool.query('DELETE FROM services WHERE id = $1 RETURNING id', [id]);
  return result.rows[0];
}

async function listPayments(limit = 50) {
  const pool = await getPool();
  const result = await pool.query(`
    SELECT p.id, p.amount, p.payment_method, p.status, p.paid_at, b.service, u.name AS customer_name
    FROM payments p
    JOIN bookings b ON b.id = p.booking_id
    LEFT JOIN users u ON u.id = b.customer_id
    ORDER BY p.created_at DESC
    LIMIT $1
  `, [limit]);
  return result.rows;
}

async function updatePayment(id, updates) {
  const pool = await getPool();
  const fields = [];
  const values = [];
  Object.entries(updates).forEach(([key, value]) => {
    if (value !== undefined) {
      fields.push(`${key} = $${fields.length + 1}`);
      values.push(value);
    }
  });
  if (!fields.length) {
    return null;
  }
  values.push(id);
  const result = await pool.query(`
    UPDATE payments
    SET ${fields.join(', ')}
    WHERE id = $${values.length}
    RETURNING id, booking_id, amount, payment_method, status, paid_at, created_at
  `, values);
  return result.rows[0];
}

async function deletePayment(id) {
  const pool = await getPool();
  const result = await pool.query('DELETE FROM payments WHERE id = $1 RETURNING id', [id]);
  return result.rows[0];
}

async function getAdminSummary() {
  const pool = await getPool();
  const [summaryResult, recentBookingsResult] = await Promise.all([
    pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM bookings) AS total_bookings,
        (SELECT COUNT(*)::int FROM bookings WHERE status = 'completed') AS completed_services,
        (SELECT COUNT(*)::int FROM bookings WHERE status IN ('pending', 'confirmed')) AS pending_services,
        (SELECT COALESCE(SUM(price)::numeric(10,2), 0) FROM bookings WHERE status IN ('completed', 'confirmed')) AS total_revenue,
        (SELECT COUNT(*)::int FROM users WHERE role = 'customer') AS registered_customers,
        (SELECT COUNT(*)::int FROM users WHERE role IN ('attendant', 'admin')) AS active_staff
    `),
    pool.query(`
      SELECT b.id, b.service, b.status, b.scheduled_at, u.name AS customer_name
      FROM bookings b
      LEFT JOIN users u ON u.id = b.customer_id
      ORDER BY b.created_at DESC
      LIMIT 5
    `),
  ]);

  const summary = summaryResult.rows[0];
  return {
    totalBookings: Number(summary.total_bookings || 0),
    completedServices: Number(summary.completed_services || 0),
    pendingServices: Number(summary.pending_services || 0),
    totalRevenue: Number(summary.total_revenue || 0),
    registeredCustomers: Number(summary.registered_customers || 0),
    activeStaff: Number(summary.active_staff || 0),
    recentBookings: recentBookingsResult.rows,
  };
}

async function listNotifications(limit = 10) {
  const pool = await getPool();
  const result = await pool.query(`
    SELECT n.id, n.title, n.message, n.is_read, n.sent_at, u.name AS user_name
    FROM notifications n
    LEFT JOIN users u ON u.id = n.user_id
    ORDER BY n.sent_at DESC
    LIMIT $1
  `, [limit]);
  return result.rows;
}

module.exports = {
  initDatabase,
  ping,
  getDashboardStats,
  registerUser,
  authenticateUser,
  listBookings,
  listCustomers,
  createCustomer,
  listServices,
  createService,
  createBooking,
  updateBooking,
  deleteBooking,
  listPayments,
  updatePayment,
  deletePayment,
  updateCustomer,
  deleteCustomer,
  updateService,
  deleteService,
  getAdminSummary,
  listNotifications,
};
