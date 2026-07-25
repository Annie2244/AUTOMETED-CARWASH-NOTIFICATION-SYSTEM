const pagesByRole = { admin: 'admin.html', attendant: 'attendant.html', customer: 'customer.html' };
const userStorageKey = 'carwash-users';
const bookingStorageKey = 'carwash-bookings';

/* ───── LOCAL STORAGE HELPERS ───── */
function getUsers() {
  return JSON.parse(localStorage.getItem(userStorageKey) || '[]');
}

function getBookings() {
  return JSON.parse(localStorage.getItem(bookingStorageKey) || '[]');
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('carwash-current-user'));
}

/* ───── TOAST ───── */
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

/* ───── USER GREETING ───── */
function displayCurrentUser() {
  const user = getCurrentUser();
  if (!user) return;

  const headerLeft = document.querySelector('.header-left');
  if (headerLeft) {
    const old = headerLeft.querySelector('.user-greeting');
    if (old) old.remove();

    const greeting = document.createElement('span');
    greeting.className = 'user-greeting';
    greeting.style.cssText = 'font-size:13px;margin-left:12px;opacity:0.9;';
    greeting.textContent = `Hello ${user.name}`;
    headerLeft.appendChild(greeting);
  }
}

/* ───── SIDEBAR ───── */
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
  }
  if (!activeLink) activeLink = links[0];

  links.forEach((link) => link.classList.remove('active'));
  activeLink.classList.add('active');

  if (updateTitle) {
    const mainTitle = document.querySelector('.main-title h2');
    if (mainTitle) mainTitle.textContent = getLinkLabel(activeLink).toUpperCase();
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

/* ───── BOOKINGS ───── */
function saveBooking(booking) {
  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem(bookingStorageKey, JSON.stringify(bookings));
}

function loadMyBookings() {
  const user = getCurrentUser();
  const container = document.getElementById('my-bookings-list');
  if (!container || !user) return;

  const myBookings = getBookings().filter(b => b.email === user.email);

  if (myBookings.length === 0) {
    container.innerHTML = '<p class="muted" style="text-align:left;">You have no bookings yet. Book a service above!</p>';
    return;
  }

  container.innerHTML = myBookings.map(b => `
    <div class="feedback">
      <b>${b.service} <span>${b.date} at ${b.time}</span></b>
      <p>Payment: ${b.payment} · <span class="badge confirmed">Confirmed</span></p>
    </div>
  `).join('');
}

function loadAllBookings() {
  const container = document.querySelector('#all-bookings-list tbody');
  if (!container) return;

  const bookings = getBookings();

  if (bookings.length === 0) {
    container.innerHTML = '<tr><td colspan="4" class="muted">No bookings yet.</td></tr>';
    return;
  }

  container.innerHTML = bookings.map(b => `
    <tr>
      <td>${b.customerName}</td>
      <td>${b.service}</td>
      <td>${b.date}, ${b.time}</td>
      <td><span class="badge confirmed">Confirmed</span></td>
    </tr>
  `).join('');
}

function loadAttendantBookings() {
  const container = document.getElementById('attendant-bookings-list');
  if (!container) return;

  const bookings = getBookings();

  if (bookings.length === 0) {
    container.innerHTML = '<p class="muted" style="text-align:left;">No bookings yet.</p>';
    return;
  }

  container.innerHTML = bookings.map(b => `
    <div class="feedback">
      <b>${b.customerName} <span>${b.service}</span></b>
      <p>${b.date} at ${b.time} · Payment: ${b.payment} · <span class="badge confirmed">Confirmed</span></p>
    </div>
  `).join('');
}

function updateDynamicStats() {
  const bookings = getBookings();
  const users = getUsers();

  const totalBookingsEl = document.querySelector('.stat-card:first-child strong');
  if (totalBookingsEl) totalBookingsEl.textContent = bookings.length;

  const customerCount = users.filter(u => u.role === 'customer').length;
  const customerStatEl = document.querySelector('.system-summary div:first-child strong');
  if (customerStatEl) customerStatEl.textContent = customerCount;

  const myBookings = getCurrentUser()
    ? getBookings().filter(b => b.email === getCurrentUser().email)
    : [];
  const bookingCountEl = document.querySelector('[href="#appointments"] .badge-count');
  if (bookingCountEl) bookingCountEl.textContent = myBookings.length;
}

/* ───── DASHBOARD INIT ───── */
function initialiseDashboard() {
  if (!document.body.classList.contains('dashboard-page')) return;

  addDashboardBackground();
  displayCurrentUser();

  const sidebarBackdrop = document.createElement('button');
  sidebarBackdrop.type = 'button';
  sidebarBackdrop.className = 'sidebar-backdrop';
  sidebarBackdrop.setAttribute('aria-label', 'Close navigation menu');
  sidebarBackdrop.addEventListener('click', closeSidebar);
  document.body.append(sidebarBackdrop);

  const sidebarList = document.querySelector('.sidebar-list');
  if (sidebarList && !sidebarList.querySelector('[data-action="logout"]')) {
    const logoutItem = document.createElement('li');
    logoutItem.className = 'sidebar-list-item sidebar-logout';
    logoutItem.innerHTML = '<a href="index.html" data-action="logout"><span class="material-icons-outlined">logout</span> Logout</a>';
    sidebarList.append(logoutItem);
  }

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
      event.preventDefault();
      window.location.hash = link.hash;
      setActiveLink(link, true);
      closeSidebar();
      showToast(`${getLinkLabel(link)} selected.`);

      if (link.hash === '#bookings' || link.hash === '#appointments') {
        loadAllBookings();
        loadMyBookings();
      }
    });
  });

  document.querySelectorAll('.product-button').forEach((button) => {
    button.addEventListener('click', () => showToast('This action is ready to connect to your backend.'));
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

  /* ───── BOOKING FORM ───── */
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
      document.querySelectorAll('.payment-option').forEach((item) => item.classList.remove('active'));
      option.classList.add('active');
      option.querySelector('input').checked = true;
    });
  });

  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;

    const user = getCurrentUser();
    if (!user) {
      showToast('Please log in first.', 'error');
      return;
    }

    const formData = new FormData(bookingForm);
    const [service, amount] = formData.get('service').split('|');
    const date = formData.get('date');
    const time = formData.get('time');
    const payment = bookingForm.querySelector('input[name="payment"]:checked')?.value || 'Cash';

    const booking = {
      id: Date.now(),
      customerName: user.name,
      email: user.email,
      service,
      amount: parseInt(amount),
      date,
      time,
      payment,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    saveBooking(booking);
    updateBookingSummary();
    showToast(`Booking confirmed! ${service} on ${date} at ${time}. Payment: ${payment}`);
    bookingForm.reset();
    updateBookingSummary();
    updateDynamicStats();
  });

  updateBookingSummary();
  setActiveLink();
  window.addEventListener('hashchange', () => setActiveLink());

  document.querySelectorAll('.header-right .material-icons-outlined').forEach((icon) => {
    icon.setAttribute('tabindex', '0');
    icon.setAttribute('role', 'button');
    icon.setAttribute('aria-label', `${icon.textContent.trim()} panel`);
    const action = () => showToast(`${icon.textContent.trim()} panel opened.`);
    icon.addEventListener('click', action);
    icon.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') action();
    });
  });

  loadMyBookings();
  loadAllBookings();
  loadAttendantBookings();
  updateDynamicStats();
}

/* ───── REGISTRATION ───── */
function initialiseRegistration() {
  const form = document.querySelector('#register-form form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const name = formData.get('name').trim();
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');
    const role = formData.get('role');

    // ─── Password validation ───
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(password);
    const isLongEnough = password.length >= 8;

    if (!hasLetter || !hasDigit || !hasSymbol || !isLongEnough) {
      showToast(
        'Password must be at least 8 characters and include letters, digits, and symbols.',
        'error'
      );
      return;
    }
    // ───────────────────────────

    const users = getUsers();
    if (users.some((user) => user.email === email)) {
      showToast('An account with this email already exists.', 'error');
      return;
    }
    users.push({ name, email, password, role });
    localStorage.setItem(userStorageKey, JSON.stringify(users));
    localStorage.setItem('carwash-current-user', JSON.stringify({ name, email, role }));
    window.location.href = pagesByRole[role];
  });
}

/* ───── LOGIN ───── */
function initialiseLogin() {
  const form = document.querySelector('#login-form form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');
    const user = getUsers().find((entry) => entry.email === email && entry.password === password);
    if (!user) {
      showToast('Incorrect email or password. Register an account first.', 'error');
      return;
    }
    localStorage.setItem('carwash-current-user', JSON.stringify({ name: user.name, email: user.email, role: user.role }));
    window.location.href = pagesByRole[user.role];
  });
}

/* ───── BOOT ───── */
document.addEventListener('DOMContentLoaded', () => {
  initialiseDashboard();
  initialiseRegistration();
  initialiseLogin();
});