async function renderServices() {
  let services = [];
  try {
    services = await apiGet('/api/services');
  } catch (err) {
    console.error('Failed to load services:', err);
    return;
  }

  // Customer booking dropdown (populated from the API, no static options).
  const serviceSelect = document.getElementById('service-select');
  if (serviceSelect) {
    serviceSelect.innerHTML =
      '<option value="">Select a service</option>' +
      services
        .map((s) => `<option value="${s.name}|${s.price}">${s.name} — KSh ${Number(s.price).toLocaleString()}</option>`)
        .join('');
  }

  // Admin services management table.
  const servicesTable = document.getElementById('services-table');
  if (servicesTable) {
    servicesTable.innerHTML = services.length
      ? services
          .map(
            (s) => `
      <tr><td>${s.name}</td><td>KSh ${Number(s.price).toLocaleString()}</td><td><input type="checkbox" ${s.available ? 'checked' : ''}></td><td><button type="button" class="demo-button text-button">Edit</button></td></tr>`
          )
          .join('')
      : '<tr><td colspan="4" class="muted">No services yet.</td></tr>';
  }
}

async function renderTimeSlots() {
  const timeSelect = document.getElementById('time-select');
  if (!timeSelect) return;
  let slots = [];
  try {
    slots = await apiGet('/api/timeslots');
  } catch (err) {
    console.error('Failed to load time slots:', err);
    return;
  }
  timeSelect.innerHTML =
    '<option value="">Select a time</option>' + slots.map((t) => `<option>${t}</option>`).join('');
}