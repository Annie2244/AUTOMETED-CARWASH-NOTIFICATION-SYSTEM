document.addEventListener('DOMContentLoaded', () => {

<<<<<<< HEAD
  // ==========================================
  // API HELPERS
  // ==========================================
  // Set your backend server address here:
  const API_BASE = 'http://localhost:5000';
=======
async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Request failed.');
  }
  return data;
}

function getUsers() {
  return JSON.parse(localStorage.getItem(userStorageKey) || '[]');
}
>>>>>>> 9d54dec20a2fb943d36d589601b9a43fa80f763a

  async function apiGet(endpoint) {
    const res = await fetch(`${API_BASE}${endpoint}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  }

<<<<<<< HEAD
  async function apiPost(endpoint, body) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return await res.json();
=======
function formatCurrency(value) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function createActionButtons(entityType, id) {
  return `
    <div class="action-buttons">
      <button type="button" class="text-button" data-action="edit" data-entity="${entityType}" data-id="${id}">Edit</button>
      <button type="button" class="text-button" data-action="delete" data-entity="${entityType}" data-id="${id}">Delete</button>
    </div>
  `;
}

function getEntityApiPath(entityType) {
  const normalized = (entityType || '').toLowerCase();
  if (normalized === 'booking') return 'bookings';
  if (normalized === 'service') return 'services';
  if (normalized === 'payment') return 'payments';
  if (normalized === 'customer') return 'customers';
  return normalized;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function openEditModal(entityType, item) {
  const entityLabel = entityType.charAt(0).toUpperCase() + entityType.slice(1);
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(10,15,34,0.72);display:flex;align-items:center;justify-content:center;padding:1rem;z-index:1000;';
  const dialog = document.createElement('div');
  dialog.style.cssText = 'width:min(560px,100%);background:#fff;border-radius:16px;padding:1.25rem;box-shadow:0 20px 60px rgba(0,0,0,0.28);';
  dialog.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
      <h3 style="margin:0;">Edit ${entityLabel}</h3>
      <button type="button" class="text-button" data-close-modal>Close</button>
    </div>
    <form id="edit-entity-form" class="panel-form"></form>
  `;
  overlay.appendChild(dialog);
  document.body.appendChild(overlay);

  const formContainer = dialog.querySelector('#edit-entity-form');
  const closeModal = () => overlay.remove();

  dialog.querySelector('[data-close-modal]')?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeModal();
  });

  try {
    if (entityType === 'customer') {
      formContainer.innerHTML = `
        <div class="field-row"><label>Name</label><input name="name" value="${escapeHtml(item.name || '')}" required></div>
        <div class="field-row"><label>Email</label><input type="email" name="email" value="${escapeHtml(item.email || '')}" required></div>
        <div style="display:flex;justify-content:flex-end;gap:0.75rem;margin-top:1rem;">
          <button type="button" class="text-button" data-close-modal>Cancel</button>
          <button type="submit" class="primary-button">Save changes</button>
        </div>
      `;
    } else if (entityType === 'service') {
      formContainer.innerHTML = `
        <div class="field-row"><label>Name</label><input name="name" value="${escapeHtml(item.name || '')}" required></div>
        <div class="field-row"><label>Price</label><input type="number" name="price" min="0" step="0.01" value="${Number(item.price || 0)}" required></div>
        <div class="field-row"><label>Description</label><textarea name="description" rows="3">${escapeHtml(item.description || '')}</textarea></div>
        <div style="display:flex;justify-content:flex-end;gap:0.75rem;margin-top:1rem;">
          <button type="button" class="text-button" data-close-modal>Cancel</button>
          <button type="submit" class="primary-button">Save changes</button>
        </div>
      `;
    } else if (entityType === 'booking') {
      const [customers, services] = await Promise.all([apiRequest('/api/customers'), apiRequest('/api/services')]);
      const customerOptions = customers.map((customer) => `<option value="${customer.id}" ${Number(item.customer_id) === customer.id ? 'selected' : ''}>${escapeHtml(customer.name)} (${escapeHtml(customer.email)})</option>`).join('');
      const serviceOptions = services.map((service) => `<option value="${escapeHtml(service.name)}" ${item.service === service.name ? 'selected' : ''}>${escapeHtml(service.name)} — KSh ${Number(service.price).toFixed(0)}</option>`).join('');
      formContainer.innerHTML = `
        <div class="field-row"><label>Customer</label><select name="customer_id" required>${customerOptions}</select></div>
        <div class="field-row"><label>Service</label><select name="service" required>${serviceOptions}</select></div>
        <div class="field-row"><label>Date &amp; time</label><input type="datetime-local" name="scheduled_at" value="${escapeHtml(item.scheduled_at ? new Date(item.scheduled_at).toISOString().slice(0, 16) : '')}" required></div>
        <div class="field-row"><label>Status</label><select name="status" required><option value="pending" ${item.status === 'pending' ? 'selected' : ''}>Pending</option><option value="confirmed" ${item.status === 'confirmed' ? 'selected' : ''}>Confirmed</option><option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Completed</option><option value="cancelled" ${item.status === 'cancelled' ? 'selected' : ''}>Cancelled</option></select></div>
        <div class="field-row"><label>Price</label><input type="number" name="price" min="0" step="0.01" value="${Number(item.price || 0)}" required></div>
        <div class="field-row"><label>Notes</label><textarea name="notes" rows="3">${escapeHtml(item.notes || '')}</textarea></div>
        <div style="display:flex;justify-content:flex-end;gap:0.75rem;margin-top:1rem;">
          <button type="button" class="text-button" data-close-modal>Cancel</button>
          <button type="submit" class="primary-button">Save changes</button>
        </div>
      `;
    } else if (entityType === 'payment') {
      formContainer.innerHTML = `
        <div class="field-row"><label>Amount</label><input type="number" name="amount" min="0" step="0.01" value="${Number(item.amount || 0)}" required></div>
        <div class="field-row"><label>Payment method</label><input name="payment_method" value="${escapeHtml(item.payment_method || '')}" required></div>
        <div class="field-row"><label>Status</label><select name="status" required><option value="pending" ${item.status === 'pending' ? 'selected' : ''}>Pending</option><option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Completed</option><option value="failed" ${item.status === 'failed' ? 'selected' : ''}>Failed</option></select></div>
        <div style="display:flex;justify-content:flex-end;gap:0.75rem;margin-top:1rem;">
          <button type="button" class="text-button" data-close-modal>Cancel</button>
          <button type="submit" class="primary-button">Save changes</button>
        </div>
      `;
    }
  } catch (error) {
    formContainer.innerHTML = `<p style="color:#c0392b;">${escapeHtml(error.message)}</p>`;
    return;
  }

  formContainer.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const payload = (() => {
      if (entityType === 'customer') {
        return {
          name: formData.get('name').toString().trim(),
          email: formData.get('email').toString().trim().toLowerCase(),
        };
      }
      if (entityType === 'service') {
        return {
          name: formData.get('name').toString().trim(),
          price: Number(formData.get('price')),
          description: formData.get('description').toString().trim(),
        };
      }
      if (entityType === 'booking') {
        return {
          customer_id: Number(formData.get('customer_id')),
          service: formData.get('service').toString().trim(),
          scheduled_at: formData.get('scheduled_at').toString().trim(),
          status: formData.get('status').toString().trim(),
          price: Number(formData.get('price')),
          notes: formData.get('notes').toString().trim(),
        };
      }
      return {
        amount: Number(formData.get('amount')),
        payment_method: formData.get('payment_method').toString().trim(),
        status: formData.get('status').toString().trim(),
      };
    })();

    try {
      await apiRequest(`/api/${getEntityApiPath(entityType)}/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      showToast(`${entityLabel} updated successfully.`);
      closeModal();
      await Promise.all([loadAdminCustomers(), loadAdminServices(), loadAdminBookings(), loadAdminPayments(), loadAdminSummary()]);
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
}

function formatBookingStatus(status) {
  const normalized = (status || '').toLowerCase();
  if (normalized === 'completed') return 'Completed';
  if (normalized === 'pending') return 'Pending';
  if (normalized === 'confirmed') return 'Confirmed';
  if (normalized === 'cancelled') return 'Cancelled';
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function getStatusBadgeClass(status) {
  const normalized = (status || '').toLowerCase();
  if (normalized === 'completed') return 'confirmed';
  if (normalized === 'pending') return 'pending';
  if (normalized === 'confirmed') return 'confirmed';
  if (normalized === 'cancelled') return 'pending';
  return 'progress';
}

function getLinkLabel(link) {
  const textNode = Array.from(link.childNodes).find(
    (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
  );
  return textNode ? textNode.textContent.trim() : link.textContent.trim();
}

function setActiveLink(clickedLink, updateTitle = false) {
  const links = Array.from(document.querySelectorAll('.sidebar-list-item a')).filter(
    (link) => link.dataset.action !== 'logout'
  );
  if (!links.length) return;

  let activeLink = clickedLink;
  if (!activeLink) {
    const hash = window.location.hash;
    activeLink = hash ? links.find((link) => link.hash === hash) : null;
>>>>>>> 9d54dec20a2fb943d36d589601b9a43fa80f763a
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

<<<<<<< HEAD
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
=======
function logoutUser() {
  localStorage.removeItem('carwash-current-user');
  localStorage.removeItem(userStorageKey);
  sessionStorage.removeItem('carwash-current-user');
  window.location.replace('/');
}

function initialiseDashboard() {
  if (!document.body.classList.contains('dashboard-page')) return;
  addDashboardBackground();
  const sidebarBackdrop = document.createElement('button');
  sidebarBackdrop.type = 'button';
  sidebarBackdrop.className = 'sidebar-backdrop';
  sidebarBackdrop.setAttribute('aria-label', 'Close navigation menu');
  sidebarBackdrop.addEventListener('click', () => {
    closeSidebar();
>>>>>>> 9d54dec20a2fb943d36d589601b9a43fa80f763a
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
<<<<<<< HEAD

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
=======
  document.querySelector('.menu-icon')?.addEventListener('click', (e) => {
    e.preventDefault();
    toggleSidebar();
  });
  document.querySelector('.close-sidebar')?.addEventListener('click', closeSidebar);
  document.addEventListener('click', (event) => {
    const logoutLink = event.target.closest('a[data-action="logout"]');
    if (!logoutLink) return;
    event.preventDefault();
    event.stopPropagation();
    logoutUser();
  });
  document.querySelectorAll('.sidebar-list-item a').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (link.dataset.action === 'logout') {
        event.preventDefault();
        event.stopPropagation();
        logoutUser();
        return;
      }
      event.preventDefault();
      window.location.hash = link.hash;
      setActiveLink(link, true);
      closeSidebar();
      showToast(`${getLinkLabel(link)} selected.`);
    });
  });
  document.querySelectorAll('.product-button').forEach((button) => {
    button.addEventListener('click', () => showToast('This action is ready to connect to your backend.'));
  });
  document.querySelectorAll('.text-button').forEach((button) => {
    if (button.dataset.action) return;
    button.addEventListener('click', () => showToast(`${button.textContent.trim()} selected.`));
  });
  document.querySelectorAll('.notification-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      showToast('Notification sent to the selected customer.');
    });
  });
  const bookingForm = document.querySelector('.booking-form');
  const availabilityButton = document.getElementById('availability-button');
  const availabilityMessage = document.querySelector('.availability-message');
  const serviceSelect = bookingForm?.querySelector('[name="service"]');
  const summary = document.getElementById('booking-summary');
>>>>>>> 9d54dec20a2fb943d36d589601b9a43fa80f763a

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

<<<<<<< HEAD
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
=======
async function loadAdminCustomers() {
  const customerSelect = document.getElementById('booking-customer');
  const customersBody = document.getElementById('customers-list-body');

  try {
    const customers = await apiRequest('/api/customers');
    if (customerSelect) {
      customerSelect.innerHTML = '<option value="">Select customer</option>' + customers.map((customer) => `
        <option value="${customer.id}">${customer.name} (${customer.email})</option>
      `).join('');
    }
    if (customersBody) {
      customersBody.innerHTML = customers.map((customer) => `
        <tr>
          <td>${customer.name}</td>
          <td>${customer.email}</td>
          <td>${new Date(customer.created_at).toLocaleDateString()}</td>
          <td>${createActionButtons('customer', customer.id)}</td>
        </tr>
      `).join('');
    }
  } catch (error) {
    showToast('Unable to load customers: ' + error.message, 'error');
  }
}

async function loadAdminServices() {
  const serviceSelect = document.getElementById('booking-service');
  const servicesBody = document.getElementById('services-list-body');

  try {
    const services = await apiRequest('/api/services');
    if (serviceSelect) {
      serviceSelect.innerHTML = '<option value="">Select service</option>' + services.map((service) => `
        <option value="${service.name}" data-price="${service.price}">${service.name} — KSh ${Number(service.price).toFixed(0)}</option>
      `).join('');
      serviceSelect.addEventListener('change', () => {
        const selected = serviceSelect.selectedOptions[0];
        const price = selected?.dataset?.price || '';
        const priceInput = document.getElementById('booking-price');
        if (priceInput) priceInput.value = price;
      });
    }
    if (servicesBody) {
      servicesBody.innerHTML = services.map((service) => `
        <tr>
          <td>${service.name}</td>
          <td>${formatCurrency(Number(service.price))}</td>
          <td>${service.description || '—'}</td>
          <td>${createActionButtons('service', service.id)}</td>
        </tr>
      `).join('');
    }
  } catch (error) {
    showToast('Unable to load services: ' + error.message, 'error');
  }
}

async function loadAdminPayments() {
  const paymentsBody = document.getElementById('payments-list-body');

  try {
    const payments = await apiRequest('/api/payments');
    if (paymentsBody) {
      paymentsBody.innerHTML = payments.map((payment) => `
        <tr>
          <td>${payment.customer_name || 'Unknown'}</td>
          <td>${payment.service || 'Unknown'}</td>
          <td>${formatCurrency(Number(payment.amount))}</td>
          <td>${payment.payment_method}</td>
          <td>${payment.status}</td>
          <td>${createActionButtons('payment', payment.id)}</td>
        </tr>
      `).join('');
    }
  } catch (error) {
    showToast('Unable to load payments: ' + error.message, 'error');
  }
}

async function createBookingFromForm(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  try {
    await apiRequest('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        customer_id: Number(formData.get('customer_id')),
        service: formData.get('service'),
        scheduled_at: formData.get('scheduled_at'),
        status: formData.get('status'),
        price: Number(formData.get('price')),
        notes: formData.get('notes'),
      }),
    });
    showToast('Booking created successfully.');
    form.reset();
    await Promise.all([loadAdminBookings(), loadAdminSummary(), loadAdminPayments(), loadAdminCustomers(), loadAdminServices()]);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function createServiceFromForm(event) {
  event.preventDefault();
  const formData = new FormData(event.target);

  try {
    await apiRequest('/api/services', {
      method: 'POST',
      body: JSON.stringify({
        name: formData.get('name'),
        price: Number(formData.get('price')),
        description: formData.get('description'),
      }),
    });
    showToast('Service added successfully.');
    event.target.reset();
    await Promise.all([loadAdminServices(), loadAdminSummary()]);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function createCustomerFromForm(event) {
  event.preventDefault();
  const formData = new FormData(event.target);

  try {
    await apiRequest('/api/customers', {
      method: 'POST',
      body: JSON.stringify({
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
      }),
    });
    showToast('Customer created successfully.');
    event.target.reset();
    await Promise.all([loadAdminCustomers(), loadAdminSummary(), loadAdminBookings()]);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadAdminBookings() {
  const recentBookingsBody = document.getElementById('recent-bookings-body');

  try {
    const bookings = await apiRequest('/api/bookings');
    if (recentBookingsBody) {
      recentBookingsBody.innerHTML = bookings.map((booking) => {
        const date = booking.scheduled_at ? new Date(booking.scheduled_at).toLocaleString() : 'Pending';
        return `
          <tr>
            <td>${booking.customer_name || 'Unknown customer'}</td>
            <td>${booking.service || 'Service'}</td>
            <td>${date}</td>
            <td><span class="badge ${getStatusBadgeClass(booking.status)}">${formatBookingStatus(booking.status)}</span></td>
            <td>${createActionButtons('booking', booking.id)}</td>
          </tr>`;
      }).join('');
    }
  } catch (error) {
    showToast('Unable to load bookings: ' + error.message, 'error');
  }
}

async function loadAdminSummary() {
  try {
    const summary = await apiRequest('/api/admin/summary');
    document.getElementById('total-bookings')?.replaceChildren(document.createTextNode(String(summary.totalBookings)));
    document.getElementById('completed-services')?.replaceChildren(document.createTextNode(String(summary.completedServices)));
    document.getElementById('pending-services')?.replaceChildren(document.createTextNode(String(summary.pendingServices)));
    document.getElementById('total-revenue')?.replaceChildren(document.createTextNode(formatCurrency(summary.totalRevenue)));
    document.getElementById('registered-customers')?.replaceChildren(document.createTextNode(String(summary.registeredCustomers)));
    document.getElementById('active-staff')?.replaceChildren(document.createTextNode(String(summary.activeStaff)));

    const recentBookingsBody = document.getElementById('recent-bookings-body');
    if (recentBookingsBody) {
      recentBookingsBody.innerHTML = (summary.recentBookings || []).map((booking) => {
        const date = booking.scheduled_at ? new Date(booking.scheduled_at).toLocaleString() : 'Pending';
        return `
          <tr>
            <td>${booking.customer_name || 'Unknown customer'}</td>
            <td>${booking.service || 'Service'}</td>
            <td>${date}</td>
            <td><span class="badge ${getStatusBadgeClass(booking.status)}">${formatBookingStatus(booking.status)}</span></td>
            <td>${createActionButtons('booking', booking.id)}</td>
          </tr>`;
      }).join('');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function initialiseAdminDashboard() {
  if (!document.body.classList.contains('admin-dashboard')) return;

  try {
    await loadAdminSummary();

    document.getElementById('booking-create-form')?.addEventListener('submit', createBookingFromForm);
    document.getElementById('service-create-form')?.addEventListener('submit', createServiceFromForm);
    document.getElementById('customer-create-form')?.addEventListener('submit', createCustomerFromForm);
    document.getElementById('refresh-bookings')?.addEventListener('click', loadAdminBookings);
    document.getElementById('refresh-services')?.addEventListener('click', loadAdminServices);
    document.getElementById('refresh-customers')?.addEventListener('click', loadAdminCustomers);
    document.getElementById('refresh-payments')?.addEventListener('click', loadAdminPayments);

    document.addEventListener('click', async (event) => {
      const editButton = event.target.closest('button[data-action="edit"]');
      if (editButton) {
        const { entity, id } = editButton.dataset;
        if (!entity || !id) return;
        try {
          const items = await apiRequest(`/api/${getEntityApiPath(entity)}`);
          const item = items.find((entry) => String(entry.id) === String(id));
          if (!item) throw new Error('This item is no longer available.');
          await openEditModal(entity, item);
        } catch (error) {
          showToast(error.message, 'error');
        }
        return;
      }

      const deleteButton = event.target.closest('button[data-action="delete"]');
      if (!deleteButton) return;
      const { entity, id } = deleteButton.dataset;
      if (!entity || !id) return;
      const confirmed = window.confirm(`Delete this ${entity}?`);
      if (!confirmed) return;
      try {
        const path = `/api/${getEntityApiPath(entity)}/${id}`;
        await apiRequest(path, { method: 'DELETE' });
        showToast(`${entity} deleted successfully.`);
        await Promise.all([loadAdminCustomers(), loadAdminServices(), loadAdminBookings(), loadAdminPayments(), loadAdminSummary()]);
      } catch (error) {
        showToast(error.message, 'error');
      }
    });

    await Promise.all([loadAdminCustomers(), loadAdminServices(), loadAdminBookings(), loadAdminPayments()]);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function initialiseRegistration() {
  const form = document.querySelector('#register-form form');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = {
      name: formData.get('name').trim(),
      email: formData.get('email').trim().toLowerCase(),
      password: formData.get('password'),
      role: formData.get('role'),
    };

    try {
      const result = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const users = getUsers();
      users.push({ ...result.user, password: payload.password });
      localStorage.setItem(userStorageKey, JSON.stringify(users));
      localStorage.setItem('carwash-current-user', JSON.stringify(result.user));
      window.location.href = pagesByRole[result.user.role];
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
}

function initialiseLogin() {
  const form = document.querySelector('#login-form form');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = {
      email: formData.get('email').trim().toLowerCase(),
      password: formData.get('password'),
    };

    try {
      const result = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const users = getUsers();
      if (!users.some((entry) => entry.email === result.user.email)) {
        users.push({ ...result.user, password: payload.password });
        localStorage.setItem(userStorageKey, JSON.stringify(users));
      }

      localStorage.setItem('carwash-current-user', JSON.stringify(result.user));
      window.location.href = pagesByRole[result.user.role];
    } catch (error) {
      showToast(error.message, 'error');
>>>>>>> 9d54dec20a2fb943d36d589601b9a43fa80f763a
    }
  });

<<<<<<< HEAD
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
=======
document.addEventListener('DOMContentLoaded', () => {
  initialiseDashboard();
  initialiseRegistration();
  initialiseLogin();
  initialiseAdminDashboard().catch((error) => showToast(error.message, 'error'));
});
>>>>>>> 9d54dec20a2fb943d36d589601b9a43fa80f763a
