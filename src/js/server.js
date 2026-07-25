require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;
const rootDir = __dirname;
const DB_PATH = path.join(rootDir, 'data', 'db.json');

app.use(express.json());

app.use('/js', express.static(path.join(rootDir, 'src/js')));
app.use('/css', express.static(path.join(rootDir, 'css')));

app.get('/backgroundvideo.mp4', (req, res) => {
    res.sendFile(path.join(rootDir, 'backgroundvideo.mp4'));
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

/* ===== CUSTOMERS / AUTH ===== */

app.get('/api/customers', (req, res) => {
    const db = readDB();
    // Never send passwords to the frontend
    const safeCustomers = db.customers.map(({ password, ...rest }) => rest);
    res.json(safeCustomers);
});

app.post('/api/register', async (req, res) => {
    const { name, email, password, role } = req.body || {};

    if (!name || !email || !password || !role) {
        return res.status(400).json({ ok: false, error: 'Missing name, email, password, or role.' });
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
        password, // plain text for now — see note on hashing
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

/* ===== BOOKINGS ===== */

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

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});