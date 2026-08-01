document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // API HELPERS
  // ==========================================
  // Set your backend server address here:
  const API_BASE = 'http://localhost:5000';

  async function apiGet(endpoint) {
    const res = await fetch(`${API_BASE}${endpoint}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  }

  async function apiPost(endpoint, body) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return await res.json();
  }

  async function apiPut(endpoint, body) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return await res.json();
  }

  // Session Storage Helpers
  const getLoggedInUser = () => JSON.parse(localStorage.getItem('carwash_logged_user'));
  const setLoggedInUser = (user) => localStorage.setItem('carwash_logged_user', JSON.stringify(user));
  const clearLoggedInUser = () => localStorage.removeItem('carwash_logged_user');

  // ==========================================
  // 1. REGISTRATION HANDLER (signup.html)
  // ==========================================
  const registerForm = document.querySelector('#register-form form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = registerForm.querySelector('input[name="name"]').value;
      const email = registerForm.querySelector('input[name="email"]').value;
      const password = registerForm.querySelector('input[name="password"]').value;
      const role = registerForm.querySelector('select[name="role"]').value;

      try {
        const result = await apiPost('/api/register', { name, email, password, role });
        if (result.ok) {
          alert('Registration successful! Redirecting to login page...');
          window.location.href = 'login.html';
        } else {
          alert(result.error || 'Registration failed.');
        }
      } catch (err) {
        console.error('Registration error:', err);
        alert('Server connection failed.');
      }
    });
  }

  // ==========================================
  // 2. LOGIN HANDLER (login.html)
  // ==========================================
  const loginForm = document.querySelector('#login-form form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = loginForm.querySelector('input[name="email"]').value;
      const password = loginForm.querySelector('input[name="password"]').value;

      try {
        const result = await apiPost('/api/login', { email, password });
        if (result.ok && result.user) {
          setLoggedInUser(result.user);
          alert(`Welcome back, ${result.user.name}!`);

          // Redirect to appropriate page
          if (result.user.role === 'admin') {
            window.location.href = 'admin.html';
          } else if (result.user.role === 'attendant') {
            window.location.href = 'attendant.html';
          } else {
            window.location.href = 'customer.html';
          }
        } else {
          alert(result.error || 'Invalid email or password.');
        }
      } catch (err) {
        console.error('Login error:', err);
        alert('Server connection failed.');
      }
    });
  }

  // ==========================================
  // 3. LOGOUT HANDLER
  // ==========================================
  const logoutButtons = document.querySelectorAll('[data-action="logout"]');
  logoutButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      clearLoggedInUser();
      alert('Logged out successfully.');
      window.location.href = 'login.html';
    });
  });

  // ==========================================
  // 4. PROFILE POPULATION & UPDATES
  // ==========================================
  const currentUser = getLoggedInUser();
  if (currentUser) {
    const profileNameInput = document.querySelector('.profile-form input[name="name"]');
    const profileEmailInput = document.querySelector('.profile-form input[name="email"]');
    const profileRoleInput = document.querySelector('.profile-form input[name="role"]');

    if (profileNameInput) profileNameInput.value = currentUser.name || '';
    if (profileEmailInput) profileEmailInput.value = currentUser.email || '';
    if (profileRoleInput) profileRoleInput.value = currentUser.role || '';

    const profileForm = document.querySelector('.profile-form');
    if (profileForm) {
      profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newName = profileNameInput.value;
        const newEmail = profileEmailInput.value;

        try {
          const res = await apiPut(`/api/customers/${encodeURIComponent(currentUser.email)}`, { name: newName, email: newEmail });
          if (res.ok) {
            setLoggedInUser(res.user);
            alert('Profile updated successfully!');
          } else {
            alert(res.error || 'Failed to update profile.');
          }
        } catch (err) {
          console.error('Profile update error:', err);
        }
      });
    }
  }

  // ==========================================
  // 5. BOOKING FORM & SUMMARY CALCULATOR
  // ==========================================
  const serviceSelect = document.getElementById('service-select');
  const bookingSummary = document.getElementById('booking-summary');

  if (serviceSelect && bookingSummary) {
    serviceSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val) {
        const [name, price] = val.split('|');
        bookingSummary.textContent = `${name} · KSh ${Number(price).toLocaleString()}`;
      } else {
        bookingSummary.textContent = 'Select a service';
      }
    });
  }

  const bookingForm = document.querySelector('.booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!currentUser) {
        alert('Please log in to make a booking.');
        window.location.href = 'login.html';
        return;
      }

      const serviceVal = bookingForm.querySelector('[name="service"]').value;
      const date = bookingForm.querySelector('[name="date"]').value;
      const time = bookingForm.querySelector('[name="time"]').value;
      const paymentRadio = bookingForm.querySelector('input[name="payment"]:checked');

      if (!serviceVal) {
        alert('Please select a service.');
        return;
      }

      const [serviceName, priceStr] = serviceVal.split('|');
      const amount = Number(priceStr);
      const paymentMethod = paymentRadio ? paymentRadio.value : 'Cash';

      const bookingPayload = {
        customerName: currentUser.name,
        customerEmail: currentUser.email,
        service: serviceName,
        amount: amount,
        date: date,
        time: time,
        payment: paymentMethod
      };

      try {
        const res = await apiPost('/api/bookings', bookingPayload);
        if (res.ok) {
          alert('Booking confirmed!');
          bookingForm.reset();
          if (bookingSummary) bookingSummary.textContent = 'Select a service';
          loadDashboardData();
        } else {
          alert(res.error || 'Failed to create booking.');
        }
      } catch (err) {
        console.error('Booking submission error:', err);
        alert('Could not submit booking.');
      }
    });
  }

  // ==========================================
  // 6. DYNAMIC DATA RENDERER
  // ==========================================
  async function loadDashboardData() {
    try {
      const [bookings, customers] = await Promise.all([
        apiGet('/api/bookings').catch(() => []),
        apiGet('/api/customers').catch(() => [])
      ]);

      const totalBookingsCount = bookings.length;
      const totalRevenue = bookings.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
      const customerCount = customers.length;

      // Card Metric Displays
      const statBookingsEl = document.getElementById('stat-bookings') || document.getElementById('total-bookings-count') || document.getElementById('reports-total-bookings');
      if (statBookingsEl) statBookingsEl.textContent = totalBookingsCount;

      const statCustEl = document.getElementById('stat-customers') || document.getElementById('registered-customers-count');
      if (statCustEl) statCustEl.textContent = customerCount;

      const statRevEl = document.getElementById('stat-revenue') || document.getElementById('total-revenue-amount') || document.getElementById('reports-revenue') || document.getElementById('payments-total-revenue') || document.getElementById('dash-total-rev');
      if (statRevEl) statRevEl.textContent = `KSh ${totalRevenue.toLocaleString()}`;

      const txCountEl = document.getElementById('total-transactions-count') || document.getElementById('dash-tx-count');
      if (txCountEl) txCountEl.textContent = totalBookingsCount;

      const compRevEl = document.getElementById('payments-completed-revenue') || document.getElementById('dash-completed-rev');
      if (compRevEl) compRevEl.textContent = `KSh ${totalRevenue.toLocaleString()}`;

      // Customer Bookings
      const myBookingsList = document.getElementById('my-bookings-list');
      const myPaymentsList = document.getElementById('my-payments-list');

      if (currentUser && (myBookingsList || myPaymentsList)) {
        const userBookings = bookings.filter(b => b.customerEmail === currentUser.email);

        if (myBookingsList) {
          myBookingsList.innerHTML = userBookings.length
            ? userBookings.map(b => `<p style="text-align:left;"><b>${b.service}</b> - ${b.date} at ${b.time} <span class="badge confirmed">${b.status}</span></p>`).join('')
            : '<p class="muted" style="text-align:left;">You have no bookings yet.</p>';
        }

        if (myPaymentsList) {
          myPaymentsList.innerHTML = userBookings.length
            ? userBookings.map(b => `<tr><td>${b.service}</td><td>KSh ${Number(b.amount || 0).toLocaleString()}</td><td>${b.payment}</td><td><span class="badge confirmed">Paid</span></td></tr>`).join('')
            : '<tr><td colspan="4" class="muted">No payments yet.</td></tr>';
        }
      }

      // Admin & Attendant Bookings Table
      const allBookingsList = document.getElementById('all-bookings-list') || document.getElementById('all-bookings-table') || document.getElementById('attendant-bookings-list');
      if (allBookingsList) {
        if (allBookingsList.tagName === 'TBODY') {
          allBookingsList.innerHTML = bookings.length
            ? bookings.map(b => `<tr><td>${b.customerName}</td><td>${b.service}</td><td>${b.date} ${b.time}</td><td><span class="badge confirmed">${b.status}</span></td></tr>`).join('')
            : '<tr><td colspan="4" class="muted">No bookings yet.</td></tr>';
        } else {
          allBookingsList.innerHTML = bookings.length
            ? bookings.map(b => `<p style="text-align:left;"><b>${b.customerName}</b> - ${b.service} on ${b.date} at ${b.time} <span class="badge confirmed">${b.status}</span></p>`).join('')
            : '<p class="muted" style="text-align:left;">No bookings yet.</p>';
        }
      }

      // Admin Customer Table
      const regCustomersTable = document.getElementById('registered-customers-table') || document.getElementById('dashboard-customers-list');
      if (regCustomersTable) {
        regCustomersTable.innerHTML = customers.length
          ? customers.map(c => `<tr><td>${c.name}</td><td>${c.email}</td><td>${c.role}</td></tr>`).join('')
          : '<tr><td colspan="3" class="muted">No customers yet.</td></tr>';
      }

      // Admin & Attendant Payments Table
      const adminPaymentsTable = document.getElementById('admin-payments-table') || document.getElementById('attendant-payments-list') || document.getElementById('dash-payments-list');
      if (adminPaymentsTable) {
        const colSpan = adminPaymentsTable.getAttribute('id') === 'dash-payments-list' ? '6' : '5';
        adminPaymentsTable.innerHTML = bookings.length
          ? bookings.map(b => `<tr><td>${b.customerName}</td><td>${b.service}</td><td>KSh ${Number(b.amount || 0).toLocaleString()}</td><td>${b.payment}</td><td><span class="badge confirmed">Paid</span></td></tr>`).join('')
          : `<tr><td colspan="${colSpan}" class="muted">No payments recorded.</td></tr>`;
      }

    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  }

  loadDashboardData();

  // ==========================================
  // 7. SIDEBAR TOGGLES & TAB SWITCHING
  // ==========================================
  const menuIcon = document.querySelector('.menu-icon');
  const closeSidebar = document.querySelector('.close-sidebar');
  const sidebar = document.getElementById('sidebar');

  if (menuIcon && sidebar) {
    menuIcon.addEventListener('click', () => sidebar.classList.add('sidebar-open'));
  }
  if (closeSidebar && sidebar) {
    closeSidebar.addEventListener('click', () => sidebar.classList.remove('sidebar-open'));
  }

  window.addEventListener('hashchange', () => {
    if (typeof window.updateDashboardView === 'function') {
      window.updateDashboardView();
    }
  });

  if (typeof window.setupDashboardSwitcher === 'function') {
    window.setupDashboardSwitcher();
  }

  const availBtn = document.getElementById('availability-button');
  const availMsg = document.querySelector('.availability-message');
  if (availBtn && availMsg) {
    availBtn.addEventListener('click', () => {
      availMsg.textContent = 'Selected slot is available!';
    });
  }

});