// Tennis Practice Booking Script
// This script handles date selection, schedule rendering and booking persistence using localStorage.

// Define time slots for the day (hourly from 07:00 to 21:00)
const timeSlots = [];
for (let hour = 7; hour <= 20; hour++) {
  const nextHour = hour + 1;
  const start = hour.toString().padStart(2, '0') + ':00';
  const end = nextHour.toString().padStart(2, '0') + ':00';
  timeSlots.push(`${start} - ${end}`);
}

// Helper: format date to YYYY-MM-DD
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Load bookings from localStorage or return empty object
function loadBookings() {
  const data = localStorage.getItem('tennisBookings');
  return data ? JSON.parse(data) : {};
}

// Save bookings to localStorage
function saveBookings(bookings) {
  localStorage.setItem('tennisBookings', JSON.stringify(bookings));
}

// Render schedule table for selected date
function renderSchedule(dateStr) {
  const scheduleContainer = document.getElementById('scheduleContainer');
  const bookings = loadBookings();
  const bookedSlots = bookings[dateStr] || [];

  let html = `<h2>Schedule for ${dateStr}</h2>`;
  html += '<table><thead><tr><th>Time Slot</th><th>Status</th></tr></thead><tbody>';
  timeSlots.forEach(slot => {
    const isBooked = bookedSlots.includes(slot);
    const cellClass = isBooked ? 'booked' : 'available';
    const status = isBooked ? 'Booked' : 'Available';
    html += `<tr><td>${slot}</td><td class="${cellClass}" data-slot="${slot}">${status}</td></tr>`;
  });
  html += '</tbody></table>';
  scheduleContainer.innerHTML = html;

  // Add click listeners to available cells
  scheduleContainer.querySelectorAll('td.available').forEach(cell => {
    cell.addEventListener('click', () => {
      // Determine slot time from data-slot attribute or fallback to first cell of row
      let slot = cell.getAttribute('data-slot');
      if (!slot) {
        slot = cell.parentElement.children[0].textContent.trim();
      }
      // Update bookings if not already booked
      if (!bookedSlots.includes(slot)) {
        bookedSlots.push(slot);
        bookings[dateStr] = bookedSlots;
        saveBookings(bookings);
        renderSchedule(dateStr);
      }
    });
  });

  // Add click listeners to booked cells for cancellation
  scheduleContainer.querySelectorAll('td.booked').forEach(cell => {
    cell.addEventListener('click', () => {
      // Determine slot time from data-slot attribute or fallback to first cell of row
      let slot = cell.getAttribute('data-slot');
      if (!slot) {
        slot = cell.parentElement.children[0].textContent.trim();
      }
      const index = bookedSlots.indexOf(slot);
      if (index > -1) {
        if (confirm(`Cancel booking for ${slot}?`)) {
          bookedSlots.splice(index, 1);
          // Clean up storage if no bookings left for the date
          if (bookedSlots.length === 0) {
            delete bookings[dateStr];
          } else {
            bookings[dateStr] = bookedSlots;
          }
          saveBookings(bookings);
          renderSchedule(dateStr);
        }
      }
    });
  });
}

// Initialize the page
function init() {
  const datePicker = document.getElementById('datePicker');
  const prevDayBtn = document.getElementById('prevDay');
  const nextDayBtn = document.getElementById('nextDay');
  const resetBtn = document.getElementById('resetBtn');
  const yearSpan = document.getElementById('year');

  // set current year in footer
  yearSpan.textContent = new Date().getFullYear();

  // Set default date to today
  const today = new Date();
  const todayStr = formatDate(today);
  datePicker.value = todayStr;
  renderSchedule(todayStr);

  // When date changes
  datePicker.addEventListener('change', () => {
    const selectedDate = datePicker.value;
    if (selectedDate) {
      renderSchedule(selectedDate);
    }
  });

  // Previous day button
  prevDayBtn.addEventListener('click', () => {
    let currentDate = new Date(datePicker.value);
    currentDate.setDate(currentDate.getDate() - 1);
    const newDateStr = formatDate(currentDate);
    datePicker.value = newDateStr;
    renderSchedule(newDateStr);
  });

  // Next day button
  nextDayBtn.addEventListener('click', () => {
    let currentDate = new Date(datePicker.value);
    currentDate.setDate(currentDate.getDate() + 1);
    const newDateStr = formatDate(currentDate);
    datePicker.value = newDateStr;
    renderSchedule(newDateStr);
  });

  // Reset button
  resetBtn.addEventListener('click', () => {
    if (confirm('This will delete all bookings. Are you sure?')) {
      localStorage.removeItem('tennisBookings');
      renderSchedule(datePicker.value);
    }
  });
}

// Run initialization on DOM content loaded
document.addEventListener('DOMContentLoaded', init);