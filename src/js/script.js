const pagesByRole = { admin: 'admin.html', attendant: 'attendant.html', customer: 'customer.html' };
const userStorageKey = 'carwash-users';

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
  });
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
    updateBookingSummary();
    showToast('Booking created successfully. Payment is recorded for this demo.');
  });
  updateBookingSummary();
  setActiveLink();
  window.addEventListener('hashchange', () => setActiveLink());
  // Remove potential UI-locking by ensuring sidebar-backdrop never blocks clicks permanently
  // (Intentionally no global click handlers here; sidebar handled only by menu button + backdrop.)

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
}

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
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initialiseDashboard();
  initialiseRegistration();
  initialiseLogin();
  initialiseAdminDashboard().catch((error) => showToast(error.message, 'error'));
});
