const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const rootDir = path.join(__dirname, '..', '..');

app.use(express.json());
app.use((req, res, next) => {
  console.log('REQUEST', req.method, req.path);
  next();
});
app.use('/js', express.static(path.join(rootDir, 'src/js')));
app.use('/css', express.static(path.join(rootDir, 'css')));
app.get('/backgroundvideo.mp4', (req, res) => res.sendFile(path.join(rootDir, 'backgroundvideo.mp4')));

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
app.get('/', (req, res) => res.sendFile(path.join(rootDir, 'src/pages/index.html')));

app.use((req, res) => res.status(404).send('Not found'));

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
