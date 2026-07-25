const pagesByRole = { admin: 'admin.html', attendant: 'attendant.html', customer: 'customer.html' };

/* ===== API HELPERS ===== */

async function apiGet(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} failed`);
  return res.json();
}

async function apiPost(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `POST ${url} failed`);
  return data;
}

async function apiPut(url, body) {
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `PUT ${url} failed`);
  return data;
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('carwash-current-user') || '{}');
}

function setCurrentUser(user) {
  localStorage.setItem('carwash-current-user', JSON.stringify(user));
}

/* ===== UI HELPERS ===== */

function showToast(message, type = 'success') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.className = `toast toast-${type} toast-visible`;
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.remove('toast-visible'), 3200);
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

  const hash = window.location.hash;
  let activeLink = clickedLink;
  if (!activeLink) {
    activeLink = hash ? links.find((link) => link.hash === hash) : null;
  }
  if (!activeLink) activeLink = links[0];

  links.forEach((link) => link.classList.remove('active'));
  activeLink.classList.add('active');

  const mainTitle = document.querySelector('.main-title h2');
  if (mainTitle) {
    if (!mainTitle.dataset.defaultTitle) mainTitle.dataset.defaultTitle = mainTitle.textContent;
    if (updateTitle || hash) {
      mainTitle.textContent = getLinkLabel(activeLink).toUpperCase();
    } else {
      mainTitle.textContent = mainTitle.dataset.defaultTitle;
    }
  }
}

function openSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;
  sidebar.classList.add('sidebar-open');
  document.querySelector('.sidebar-backdrop')?.classList.add('sidebar-backdrop-visible');
  document.querySelector('.menu-icon')?.setAttribute('aria-expanded', 'true');
  document.querySelector('.menu-icon')?.focus?.();
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;
  sidebar.classList.remove('sidebar-open');
  document.querySelector('.sidebar-backdrop')?.classList.remove('sidebar-backdrop-visible');
  document.querySelector('.menu-icon')?.setAttribute('aria-expanded', 'false');
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;
  if (sidebar.classList.contains('sidebar-open')) closeSidebar();
  else openSidebar();
}

function addDashboardBackground() {
  if (!document.body.classList.contains('dashboard-page')) return;
  const video = document.createElement('video');
  video.className = 'dashboard-background-video';
  video.autoplay = true;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('aria-hidden', 'true');
  video.innerHTML = '<source src="../../backgroundvideo.mp4" type="video/mp4">';
  const overlay = document.createElement('div');
  overlay.className = 'dashboard-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.prepend(overlay);
  document.body.prepend(video);
}

/* ===== LIVE DATA RENDERING (real API data, no hardcoded rows) ===== */

async function renderLiveData() {
  let bookings = [];
  let customers = [];
  try {
    [bookings, customers] = await Promise.all([apiGet('/api/bookings'), apiGet('/api/customers')]);
  } catch (err) {
    console.error('Failed to load live data:', err);
    return;
  }

  const current = getCurrentUser();
  const myBookings = bookings.filter((b) => b.customerEmail === current.email);

  const myBookingsList = document.getElementById('my-bookings-list');
  if (myBookingsList) {
    myBookingsList.innerHTML = myBookings.length
      ? myBookings
          .map(
            (b) => `
      <div class="feedback">
        <b>${b.service}</b>
        <p>${b.date} at ${b.time} · KSh ${b.amount} · ${b.payment} · <span class="badge confirmed">${b.status}</span></p>
      </div>`
          )
          .join('')
      : '<p class="muted" style="text-align:left;">You have no bookings yet.</p>';
  }

  const myPaymentsList = document.getElementById('my-payments-list');
  if (myPaymentsList) {
    myPaymentsList.innerHTML = myBookings.length
      ? myBookings
          .map(
            (b) => `
      <tr><td>${b.service}</td><td>KSh ${b.amount}</td><td>${b.payment}</td><td><span class="badge confirmed">${b.status}</span></td></tr>`
          )
          .join('')
      : '<tr><td colspan="4" class="muted">No payments yet.</td></tr>';
  }

  const attendantBookingsList = document.getElementById('attendant-bookings-list');
  if (attendantBookingsList) {
    attendantBookingsList.innerHTML = bookings.length
      ? `<div class="table-wrap"><table><thead><tr><th>Customer</th><th>Service</th><th>Date</th><th>Time</th><th>Status</th></tr></thead><tbody>${bookings
          .map(
            (b) => `
      <tr><td>${b.customerName}</td><td>${b.service}</td><td>${b.date}</td><td>${b.time}</td><td><span class="badge confirmed">${b.status}</span></td></tr>`
          )
          .join('')}</tbody></table></div>`
      : '<p class="muted" style="text-align:left;">No bookings yet.</p>';
  }

  const attendantPaymentsList = document.getElementById('attendant-payments-list');
  if (attendantPaymentsList) {
    attendantPaymentsList.innerHTML = bookings.length
      ? bookings
          .map(
            (b) => `
      <tr><td>${b.customerName}</td><td>${b.service}</td><td>KSh ${b.amount}</td><td>${b.payment}</td><td><span class="badge confirmed">${b.status}</span></td></tr>`
          )
          .join('')
      : '<tr><td colspan="5" class="muted">No payments yet.</td></tr>';
  }

  const totalBookingsEl = document.getElementById('total-bookings-count');
  if (totalBookingsEl) totalBookingsEl.textContent = bookings.length;

  const reportsTotalEl = document.getElementById('reports-total-bookings');
  if (reportsTotalEl) reportsTotalEl.textContent = bookings.length;

  const registeredCustomers = customers.filter((c) => c.role === 'customer');
  const custCountEl = document.getElementById('registered-customers-count');
  if (custCountEl) custCountEl.textContent = registeredCustomers.length;

  const totalRevenue = bookings.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
  const revenueEl = document.getElementById('total-revenue-amount');
  if (revenueEl) revenueEl.textContent = `KSh ${totalRevenue.toLocaleString()}`;

  const transactionsEl = document.getElementById('total-transactions-count');
  if (transactionsEl) transactionsEl.textContent = bookings.length;

  const paymentsRevenueEl = document.getElementById('payments-total-revenue');
  if (paymentsRevenueEl) paymentsRevenueEl.textContent = `KSh ${totalRevenue.toLocaleString()}`;

  const paymentsCompletedEl = document.getElementById('payments-completed-revenue');
  if (paymentsCompletedEl) paymentsCompletedEl.textContent = `KSh ${totalRevenue.toLocaleString()}`;

  const reportsRevenueEl = document.getElementById('reports-revenue');
  if (reportsRevenueEl) reportsRevenueEl.textContent = `KSh ${totalRevenue.toLocaleString()}`;

  const bookingsRowsHtml = bookings.length
    ? bookings
        .map(
          (b) => `
    <tr><td>${b.customerName}</td><td>${b.service}</td><td>${b.date}, ${b.time}</td><td><span class="badge confirmed">${b.status}</span></td></tr>`
        )
        .join('')
    : '<tr><td colspan="4" class="muted">No bookings yet.</td></tr>';
  const previewList = document.getElementById('all-bookings-list');
  if (previewList) previewList.innerHTML = bookingsRowsHtml;
  const fullList = document.getElementById('all-bookings-table');
  if (fullList) fullList.innerHTML = bookingsRowsHtml;

  const customersTable = document.getElementById('registered-customers-table');
  if (customersTable) {
    customersTable.innerHTML = registeredCustomers.length
      ? registeredCustomers.map((c) => `<tr><td>${c.name}</td><td>${c.email}</td><td>${c.role}</td></tr>`).join('')
      : '<tr><td colspan="3" class="muted">No customers yet.</td></tr>';
  }

  const paymentsTable = document.getElementById('admin-payments-table');
  if (paymentsTable) {
    paymentsTable.innerHTML = bookings.length
      ? bookings
          .map(
            (b) => `
      <tr><td>${b.customerName}</td><td>${b.service}</td><td>KSh ${b.amount}</td><td>${b.payment}</td><td><span class="badge confirmed">${b.status}</span></td></tr>`
          )
          .join('')
      : '<tr><td colspan="5" class="muted">No payments yet.</td></tr>';
  }
}

function initialiseDashboard() {
  if (!document.body.classList.contains('dashboard-page')) return;
  addDashboardBackground();
  const sidebarBackdrop = document.createElement('button');
  sidebarBackdrop.type = 'button';
  sidebarBackdrop.className = 'sidebar-backdrop';
  sidebarBackdrop.setAttribute('aria-label', 'Close navigation menu');
  sidebarBackdrop.addEventListener('click', () => closeSidebar());
  document.body.append(sidebarBackdrop);

  document.querySelector('.menu-icon')?.addEventListener('click', (e) => {
    e.preventDefault();
    toggleSidebar();
  });
  document.querySelector('.close-sidebar')?.addEventListener('click', closeSidebar);

  document.querySelectorAll('.sidebar-list-item a').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (link.dataset.action === 'logout') {
        event.preventDefault();
        localStorage.removeItem('carwash-current-user');
        window.location.href = 'index.html';
        return;
      }
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) {
        closeSidebar();
        return;
      }
      event.preventDefault();
      window.location.hash = href;
      setActiveLink(link, true);
      if (typeof updateDashboardView === 'function') updateDashboardView();
      closeSidebar();
      showToast(`${getLinkLabel(link)} selected.`);
    });
  });

  document.querySelectorAll('.text-button').forEach((button) => {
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

  function updateBookingSummary() {
    if (!serviceSelect || !summary) return;
    const [service, amount] = serviceSelect.value.split('|');
    summary.textContent = `${service} · KSh ${amount}`;
  }

  serviceSelect?.addEventListener('change', updateBookingSummary);
  availabilityButton?.addEventListener('click', () => {
    if (!bookingForm.reportValidity()) return;
    availabilityMessage.textContent = 'This time slot is available. You can proceed to payment.';
  });
  document.querySelectorAll('.payment-option').forEach((option) => {
    option.addEventListener('click', () => {
      const group = option.closest('.payment-options');
      group?.querySelectorAll('.payment-option').forEach((item) => item.classList.remove('active'));
      option.classList.add('active');
      option.querySelector('input').checked = true;
    });
  });

  bookingForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    updateBookingSummary();

    const [service, amount] = serviceSelect.value.split('|');
    const current = getCurrentUser();

    try {
      await apiPost('/api/bookings', {
        customerName: current.name || 'Guest',
        customerEmail: current.email || '',
        service,
        amount,
        date: bookingForm.querySelector('[name="date"]')?.value || '',
        time: bookingForm.querySelector('[name="time"]')?.value || '',
        payment: bookingForm.querySelector('input[name="payment"]:checked')?.value || 'N/A',
      });
      await renderLiveData();
      showToast('Booking created successfully.');
    } catch (err) {
      showToast('Could not save booking. Please try again.', 'error');
      console.error(err);
    }
  });
  updateBookingSummary();

  setActiveLink();
  window.addEventListener('hashchange', () => {
    setActiveLink();
    if (typeof updateDashboardView === 'function') updateDashboardView();
  });

  document.querySelectorAll('.header-right .material-icons-outlined').forEach((icon) => {
    icon.setAttribute('tabindex', '0');
    icon.setAttribute('role', 'button');
    const iconName = icon.textContent.trim();
    icon.setAttribute('aria-label', `${iconName} panel`);
    let action;
    if (iconName === 'account_circle') {
      action = () => { window.location.hash = '#profile'; };
    } else {
      action = () => showToast(`${iconName} panel opened.`);
    }
    icon.addEventListener('click', action);
    icon.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') action();
    });
  });

  document.querySelectorAll('.demo-form:not(.profile-form)').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      showToast('Saved successfully.');
    });
  });
  document.querySelectorAll('.demo-button').forEach((button) => {
    button.addEventListener('click', () => showToast('Action recorded.'));
  });

  initialiseProfile();
  renderLiveData();
}

function isValidPassword(password) {
  if (password.length < 6) return false;
  const digitCount = (password.match(/[0-9]/g) || []).length;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  return digitCount >= 2 && hasLetter && hasSymbol;
}

function initialiseRegistration() {
  const form = document.querySelector('#register-form form');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const name = formData.get('name').trim();
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');
    const role = formData.get('role');

    if (!isValidPassword(password)) {
      showToast('Password needs at least 6 characters, 2 numbers, a letter, and a symbol.', 'error');
      return;
    }

    try {
      const { user } = await apiPost('/api/register', { name, email, password, role });
      setCurrentUser(user);
      window.location.href = pagesByRole[user.role];
    } catch (err) {
      showToast(err.message || 'Registration failed.', 'error');
    }
  });
}

function initialiseLogin() {
  const form = document.querySelector('#login-form form');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');

    try {
      const { user } = await apiPost('/api/login', { email, password });
      setCurrentUser(user);
      window.location.href = pagesByRole[user.role];
    } catch (err) {
      showToast(err.message || 'Incorrect email or password.', 'error');
    }
  });
}

function initialiseProfile() {
  const form = document.querySelector('.profile-form');
  if (!form) return;
  const current = getCurrentUser();
  if (current.name) form.querySelector('[name="name"]').value = current.name;
  if (current.email) form.querySelector('[name="email"]').value = current.email;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const name = formData.get('name').trim();
    const email = formData.get('email').trim().toLowerCase();

    try {
      const { user } = await apiPut(`/api/customers/${encodeURIComponent(current.email)}`, { name, email });
      setCurrentUser({ ...current, ...user });
      showToast('Profile updated successfully.');
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initialiseDashboard();
  initialiseRegistration();
  initialiseLogin();
  if (typeof setupDashboardSwitcher === 'function') {
    setupDashboardSwitcher();
  }
});