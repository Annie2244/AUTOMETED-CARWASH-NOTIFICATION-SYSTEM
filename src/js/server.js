require('dotenv').config();
const express = require('express');
const path = require('path');
<<<<<<< HEAD
const fs = require('fs');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;
const rootDir = __dirname;
const DB_PATH = path.join(rootDir, 'data', 'db.json');

app.use(express.json());

// Serve static assets
=======
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const rootDir = path.join(__dirname, '..', '..');

app.use(express.json());
app.use((req, res, next) => {
  console.log('REQUEST', req.method, req.path);
  next();
});
>>>>>>> 9d54dec20a2fb943d36d589601b9a43fa80f763a
app.use('/js', express.static(path.join(rootDir, 'src/js')));
app.use('/css', express.static(path.join(rootDir, 'css')));

app.get('/backgroundvideo.mp4', (req, res) => {
    res.sendFile(path.join(rootDir, 'backgroundvideo.mp4'));
});

app.put('/api/bookings/:id', async (req, res) => {
  try {
    const booking = await db.updateBooking(Number(req.params.id), req.body || {});
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/bookings/:id', async (req, res) => {
  try {
    const deleted = await db.deleteBooking(Number(req.params.id));
    if (!deleted) {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    res.json({ message: 'Booking deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/customers/:id', async (req, res) => {
  try {
    const customer = await db.updateCustomer(Number(req.params.id), req.body || {});
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found.' });
    }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/customers/:id', async (req, res) => {
  try {
    const deleted = await db.deleteCustomer(Number(req.params.id));
    if (!deleted) {
      return res.status(404).json({ error: 'Customer not found.' });
    }
    res.json({ message: 'Customer deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/services/:id', async (req, res) => {
  try {
    const service = await db.updateService(Number(req.params.id), req.body || {});
    if (!service) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    res.json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/services/:id', async (req, res) => {
  try {
    const deleted = await db.deleteService(Number(req.params.id));
    if (!deleted) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    res.json({ message: 'Service deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/payments/:id', async (req, res) => {
  try {
    const payment = await db.updatePayment(Number(req.params.id), req.body || {});
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found.' });
    }
    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/payments/:id', async (req, res) => {
  try {
    const deleted = await db.deletePayment(Number(req.params.id));
    if (!deleted) {
      return res.status(404).json({ error: 'Payment not found.' });
    }
    res.json({ message: 'Payment deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    const currentTime = await db.ping();
    const stats = await db.getDashboardStats();
    res.json({ status: 'ok', currentTime, stats });
  } catch (error) {
    res.status(503).json({ status: 'error', error: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role = 'customer' } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required.' });
    }

    const user = await db.registerUser({ name, email, password, role });
    res.status(201).json({ message: 'User registered successfully.', user });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await db.authenticateUser(email, password);
    if (!user) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    res.json({ message: 'Login successful.', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await db.listBookings();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const booking = await db.createBooking(req.body || {});
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/customers', async (req, res) => {
  try {
    const customers = await db.listCustomers();
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/customers', async (req, res) => {
  try {
    const customer = await db.createCustomer(req.body || {});
    res.status(201).json(customer);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'A customer with this email already exists.' });
    }
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/services', async (req, res) => {
  try {
    const services = await db.listServices();
    res.json(services);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/services', async (req, res) => {
  try {
    const service = await db.createService(req.body || {});
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/payments', async (req, res) => {
  try {
    const payments = await db.listPayments();
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/notifications', async (req, res) => {
  try {
    const notifications = await db.listNotifications();
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/summary', async (req, res) => {
  try {
    const summary = await db.getAdminSummary();
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use(express.static(path.join(rootDir, 'src/pages'), { index: false }));

app.get('/', (req, res) => {
    res.sendFile(path.join(rootDir, 'src/pages/index.html'));
});

/* ===== SIMPLE FILE-BASED DATABASE ===== */

function readDB() {
    if (!fs.existsSync(DB_PATH)) {
        fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
        fs.writeFileSync(DB_PATH, JSON.stringify({ customers: [], bookings: [] }, null, 2));
    }
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeDB(db) {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

/* ===== EMAIL ===== */

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

async function sendRegistrationEmail(name, email, role) {
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.NOTIFY_EMAIL || process.env.EMAIL_USER,
            subject: 'New Carwash System Registration',
            text: `New user registered:\n\nName: ${name}\nEmail: ${email}\nRole: ${role}`,
        });
    } catch (err) {
        console.error('Email send failed:', err.message);
    }
}

/* ===== CUSTOMERS / AUTH API ===== */

app.get('/api/customers', (req, res) => {
    const db = readDB();
    const safeCustomers = db.customers.map(({ password, ...rest }) => rest);
    res.json(safeCustomers);
});

app.post('/api/register', async (req, res) => {
    const { name, email, password, role } = req.body || {};

    if (!name || !email || !password || !role) {
        return res.status(400).json({ ok: false, error: 'Missing required fields.' });
    }

    const db = readDB();
    const emailLower = email.trim().toLowerCase();

    if (db.customers.some((c) => c.email === emailLower)) {
        return res.status(409).json({ ok: false, error: 'An account with this email already exists.' });
    }

    const customer = {
        id: Date.now().toString(),
        name: name.trim(),
        email: emailLower,
        password,
        role,
    };
    db.customers.push(customer);
    writeDB(db);

    await sendRegistrationEmail(customer.name, customer.email, customer.role);

    const { password: _pw, ...safeCustomer } = customer;
    res.json({ ok: true, user: safeCustomer });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
        return res.status(400).json({ ok: false, error: 'Missing email or password.' });
    }
    const db = readDB();
    const emailLower = email.trim().toLowerCase();
    const user = db.customers.find((c) => c.email === emailLower && c.password === password);
    if (!user) {
        return res.status(401).json({ ok: false, error: 'Incorrect email or password.' });
    }
    const { password: _pw, ...safeUser } = user;
    res.json({ ok: true, user: safeUser });
});

app.put('/api/customers/:email', (req, res) => {
    const emailParam = decodeURIComponent(req.params.email).toLowerCase();
    const { name, email } = req.body || {};
    const db = readDB();
    const customer = db.customers.find((c) => c.email === emailParam);
    if (!customer) {
        return res.status(404).json({ ok: false, error: 'Customer not found.' });
    }
    if (name) customer.name = name;
    if (email) customer.email = email.trim().toLowerCase();
    writeDB(db);
    const { password: _pw, ...safeCustomer } = customer;
    res.json({ ok: true, user: safeCustomer });
});

/* ===== BOOKINGS API ===== */

app.get('/api/bookings', (req, res) => {
    const db = readDB();
    res.json(db.bookings);
});

app.post('/api/bookings', (req, res) => {
    const { customerName, customerEmail, service, amount, date, time, payment } = req.body || {};
    if (!customerEmail || !service) {
        return res.status(400).json({ ok: false, error: 'Missing required booking fields.' });
    }
    const db = readDB();
    const booking = {
        id: Date.now().toString(),
        customerName: customerName || 'Guest',
        customerEmail,
        service,
        amount,
        date,
        time,
        payment,
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
    };
    db.bookings.push(booking);
    writeDB(db);
    res.json({ ok: true, booking });
});

app.use((req, res) => res.status(404).send('Not found'));

<<<<<<< HEAD
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
=======
async function startServer() {
  try {
    await db.initDatabase();
    console.log('Database initialized successfully.');
  } catch (error) {
    console.warn('Database is not available yet. The server will continue using the configured connection string.', error.message);
  }

  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

startServer();
>>>>>>> 9d54dec20a2fb943d36d589601b9a43fa80f763a
