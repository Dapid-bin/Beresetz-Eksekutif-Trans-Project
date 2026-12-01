/**
 * BE TRANS (Beresetz Eksekutif Trans)
 * Konfigurasi Tarif Terpusat, Validasi Formulir, Perhitungan Biaya & Integrasi WhatsApp
 */

'use strict';

const BE_TRANS_CONFIG = {
  adminWhatsApp: '6281949388429',

  routePrices: {
    'Tasikmalaya-Jakarta': 250000,
    'Jakarta-Tasikmalaya': null,
    'Tasikmalaya-Bandung': 250000,
    'Bandung-Tasikmalaya': null,
    'Bandung-Jakarta': 250000,
    'Jakarta-Bandung': null,
    'Bandung-Tangerang': 300000,
    'Tangerang-Bandung': null,
    'Tasikmalaya-Tangerang': 350000,
    'Tangerang-Tasikmalaya': null
  },

  displayedRoutes: [
    { origin: 'Tasikmalaya', destination: 'Jakarta', category: 'primary' },
    { origin: 'Jakarta', destination: 'Tasikmalaya', category: 'primary' },
    { origin: 'Tasikmalaya', destination: 'Bandung', category: 'secondary' },
    { origin: 'Bandung', destination: 'Jakarta', category: 'secondary' },
    { origin: 'Bandung', destination: 'Tangerang', category: 'secondary' },
    { origin: 'Tasikmalaya', destination: 'Tangerang', category: 'secondary' }
  ]
};

function formatRupiah(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return null;
  }
  return 'Rp' + amount.toLocaleString('id-ID');
}

function getRouteUnitPrice(origin, destination, serviceType = 'Travel Reguler') {
  if (serviceType !== 'Travel Reguler') {
    return null;
  }

  if (!origin || !destination || origin === destination || origin === 'Lainnya' || destination === 'Lainnya') {
    return null;
  }

  const routeKey = `${origin}-${destination}`;
  if (Object.prototype.hasOwnProperty.call(BE_TRANS_CONFIG.routePrices, routeKey)) {
    return BE_TRANS_CONFIG.routePrices[routeKey];
  }

  return null;
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const departureDateInput = document.getElementById('departure-date');
  if (departureDateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    departureDateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  initMobileNavigation();
  renderRouteCards();
  initServiceButtons();
  initFooterRouteLinks();
  initBookingSystem();
});

function initMobileNavigation() {
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link, .nav-cta');

  if (!hamburger || !navMenu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

function renderRouteCards() {
  const primaryGrid = document.getElementById('primary-routes-grid');
  const secondaryGrid = document.getElementById('secondary-routes-grid');

  if (!primaryGrid || !secondaryGrid) return;

  primaryGrid.innerHTML = '';
  secondaryGrid.innerHTML = '';

  BE_TRANS_CONFIG.displayedRoutes.forEach((route) => {
    const unitPrice = getRouteUnitPrice(route.origin, route.destination, 'Travel Reguler');
    const hasPrice = typeof unitPrice === 'number' && unitPrice > 0;

    const card = document.createElement('article');
    card.className = 'route-card';

    card.innerHTML = `
      <div>
        <div class="route-cities">
          <div class="city-box">
            <span>Keberangkatan</span>
            <strong>${route.origin}</strong>
          </div>
          <div class="route-arrow" aria-hidden="true">&rarr;</div>
          <div class="city-box" style="text-align: right;">
            <span>Tujuan</span>
            <strong>${route.destination}</strong>
          </div>
        </div>
        <div class="route-price-box">
          <span class="route-price-label">Tarif Reguler</span>
          <span class="route-price-value ${hasPrice ? '' : 'unconfirmed'}">
            ${hasPrice ? `${formatRupiah(unitPrice)} / orang` : 'Konfirmasi ke Admin'}
          </span>
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-block btn-sm select-route-btn"
        data-origin="${route.origin}"
        data-destination="${route.destination}">
        Pesan Rute Ini
      </button>
    `;

    if (route.category === 'primary') {
      primaryGrid.appendChild(card);
    } else {
      secondaryGrid.appendChild(card);
    }
  });

  document.querySelectorAll('.select-route-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const origin = btn.getAttribute('data-origin');
      const destination = btn.getAttribute('data-destination');
      prefillBookingRoute(origin, destination, 'Travel Reguler');
    });
  });
}

function prefillBookingRoute(origin, destination, service = 'Travel Reguler') {
  const serviceSelect = document.getElementById('service-type');
  const originSelect = document.getElementById('origin-city');
  const destinationSelect = document.getElementById('destination-city');
  const bookingSection = document.getElementById('booking');

  if (serviceSelect) serviceSelect.value = service;
  if (originSelect) originSelect.value = origin;
  if (destinationSelect) destinationSelect.value = destination;

  updateBookingSummary();

  if (bookingSection) {
    bookingSection.scrollIntoView({ behavior: 'smooth' });
  }
}

function initServiceButtons() {
  const serviceButtons = document.querySelectorAll('.service-action');

  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceName = btn.getAttribute('data-service');
      const actionType = btn.getAttribute('data-type');

      if (actionType === 'book') {
        const serviceSelect = document.getElementById('service-type');
        if (serviceSelect) {
          serviceSelect.value = serviceName;
          updateBookingSummary();
        }
        const bookingSection = document.getElementById('booking');
        if (bookingSection) {
          bookingSection.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        const message = [
          'Halo Admin BE TRANS,',
          '',
          `Saya ingin konsultasi mengenai layanan: *${serviceName}*.`,
          'Mohon informasi ketersediaan dan detail tarifnya.',
          '',
          'Terima kasih.'
        ].join('\n');

        const waUrl = `https://wa.me/${BE_TRANS_CONFIG.adminWhatsApp}?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
    });
  });
}

function initFooterRouteLinks() {
  document.querySelectorAll('.footer-route-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const origin = link.getAttribute('data-origin');
      const dest = link.getAttribute('data-dest');
      prefillBookingRoute(origin, dest, 'Travel Reguler');
    });
  });
}

function initBookingSystem() {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const watchedInputs = [
    'service-type',
    'origin-city',
    'destination-city',
    'passenger-count',
    'departure-date',
    'departure-time'
  ];

  watchedInputs.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', updateBookingSummary);
      el.addEventListener('input', updateBookingSummary);
    }
  });

  updateBookingSummary();

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateBookingForm()) {
      const firstInvalid = form.querySelector('.invalid');
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    const formData = collectBookingData();
    const waMessage = buildWhatsAppMessage(formData);
    const waUrl = `https://wa.me/${BE_TRANS_CONFIG.adminWhatsApp}?text=${encodeURIComponent(waMessage)}`;

    const waNotice = document.getElementById('wa-redirect-notice');
    if (waNotice) {
      waNotice.classList.remove('hidden');
    }

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });
}

function updateBookingSummary() {
  const serviceType = document.getElementById('service-type')?.value || 'Travel Reguler';
  const origin = document.getElementById('origin-city')?.value || '';
  const destination = document.getElementById('destination-city')?.value || '';
  const passengerRaw = parseInt(document.getElementById('passenger-count')?.value, 10);
  const passengers = !isNaN(passengerRaw) && passengerRaw > 0 ? passengerRaw : 1;
  const dateVal = document.getElementById('departure-date')?.value || '';
  const timeVal = document.getElementById('departure-time')?.value || '';

  const summaryService = document.getElementById('summary-service');
  const summaryRoute = document.getElementById('summary-route');
  const summarySchedule = document.getElementById('summary-schedule');
  const summaryUnitPrice = document.getElementById('summary-unit-price');
  const summaryPassengers = document.getElementById('summary-passengers');
  const summaryTotalPrice = document.getElementById('summary-total-price');

  if (summaryService) summaryService.textContent = serviceType;

  if (summaryRoute) {
    if (origin && destination) {
      summaryRoute.textContent = `${origin} → ${destination}`;
    } else if (origin) {
      summaryRoute.textContent = `${origin} → ...`;
    } else {
      summaryRoute.textContent = 'Belum dipilih';
    }
  }

  if (summarySchedule) {
    if (dateVal && timeVal) {
      summarySchedule.textContent = `${formatDateIndo(dateVal)} (${timeVal})`;
    } else if (dateVal) {
      summarySchedule.textContent = formatDateIndo(dateVal);
    } else if (timeVal) {
      summarySchedule.textContent = timeVal;
    } else {
      summarySchedule.textContent = '-';
    }
  }

  if (summaryPassengers) {
    summaryPassengers.textContent = `${passengers} Orang`;
  }

  if (!origin || !destination) {
    if (summaryUnitPrice) summaryUnitPrice.textContent = 'Pilih rute terlebih dahulu';
    if (summaryTotalPrice) summaryTotalPrice.textContent = 'Pilih rute terlebih dahulu';
    return;
  }

  const unitPrice = getRouteUnitPrice(origin, destination, serviceType);

  if (typeof unitPrice === 'number' && unitPrice > 0) {
    const totalPrice = unitPrice * passengers;
    if (summaryUnitPrice) summaryUnitPrice.textContent = formatRupiah(unitPrice);
    if (summaryTotalPrice) summaryTotalPrice.textContent = formatRupiah(totalPrice);
  } else {
    if (summaryUnitPrice) summaryUnitPrice.textContent = 'Konfirmasi Harga ke Admin';
    if (summaryTotalPrice) summaryTotalPrice.textContent = 'Harga dikonfirmasi oleh admin';
  }
}

function validateBookingForm() {
  let isValid = true;

  const setError = (inputId, errorId, message) => {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) input.classList.add('invalid');
    if (errorEl) errorEl.textContent = message;
    isValid = false;
  };

  const clearError = (inputId, errorId) => {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) input.classList.remove('invalid');
    if (errorEl) errorEl.textContent = '';
  };

  const nameVal = document.getElementById('customer-name').value.trim();
  if (nameVal.length < 2) {
    setError('customer-name', 'error-customer-name', 'Nama lengkap wajib diisi (minimal 2 karakter).');
  } else {
    clearError('customer-name', 'error-customer-name');
  }

  const phoneVal = document.getElementById('customer-phone').value.trim();
  const cleanDigits = phoneVal.replace(/[^0-9]/g, '');
  if (!cleanDigits || cleanDigits.length < 9 || cleanDigits.length > 15) {
    setError('customer-phone', 'error-customer-phone', 'Masukkan nomor WhatsApp aktif yang valid (9–15 digit angka).');
  } else {
    clearError('customer-phone', 'error-customer-phone');
  }

  const passengerVal = parseInt(document.getElementById('passenger-count').value, 10);
  if (isNaN(passengerVal) || passengerVal < 1) {
    setError('passenger-count', 'error-passenger-count', 'Jumlah penumpang minimal 1 orang.');
  } else {
    clearError('passenger-count', 'error-passenger-count');
  }

  const originVal = document.getElementById('origin-city').value;
  const destVal = document.getElementById('destination-city').value;

  if (!originVal) {
    setError('origin-city', 'error-origin-city', 'Pilih kota keberangkatan.');
  } else {
    clearError('origin-city', 'error-origin-city');
  }

  if (!destVal) {
    setError('destination-city', 'error-destination-city', 'Pilih kota tujuan.');
  } else if (originVal && destVal === originVal && originVal !== 'Lainnya') {
    setError('destination-city', 'error-destination-city', 'Kota tujuan tidak boleh sama dengan kota keberangkatan.');
  } else {
    clearError('destination-city', 'error-destination-city');
  }

  const pickupVal = document.getElementById('pickup-address').value.trim();
  if (pickupVal.length < 5) {
    setError('pickup-address', 'error-pickup-address', 'Masukkan alamat penjemputan secara jelas.');
  } else {
    clearError('pickup-address', 'error-pickup-address');
  }

  const dropoffVal = document.getElementById('dropoff-address').value.trim();
  if (dropoffVal.length < 5) {
    setError('dropoff-address', 'error-dropoff-address', 'Masukkan alamat tujuan secara jelas.');
  } else {
    clearError('dropoff-address', 'error-dropoff-address');
  }

  const dateVal = document.getElementById('departure-date').value;
  if (!dateVal) {
    setError('departure-date', 'error-departure-date', 'Pilih tanggal keberangkatan.');
  } else {
    const selectedDate = new Date(dateVal + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      setError('departure-date', 'error-departure-date', 'Tanggal keberangkatan tidak boleh di masa lalu.');
    } else {
      clearError('departure-date', 'error-departure-date');
    }
  }

  const timeVal = document.getElementById('departure-time').value;
  if (!timeVal) {
    setError('departure-time', 'error-departure-time', 'Pilih jam keberangkatan.');
  } else {
    clearError('departure-time', 'error-departure-time');
  }

  return isValid;
}

function collectBookingData() {
  const name = document.getElementById('customer-name').value.trim();
  const phone = document.getElementById('customer-phone').value.trim();
  const service = document.getElementById('service-type').value;
  const origin = document.getElementById('origin-city').value;
  const destination = document.getElementById('destination-city').value;
  const pickup = document.getElementById('pickup-address').value.trim();
  const dropoff = document.getElementById('dropoff-address').value.trim();
  const rawDate = document.getElementById('departure-date').value;
  const time = document.getElementById('departure-time').value;
  const passengers = parseInt(document.getElementById('passenger-count').value, 10);
  const notes = document.getElementById('customer-notes').value.trim() || '-';
  const payment = document.getElementById('payment-method').value;

  const unitPrice = getRouteUnitPrice(origin, destination, service);
  const hasPrice = typeof unitPrice === 'number' && unitPrice > 0;

  return {
    name,
    phone,
    service,
    origin,
    destination,
    pickup,
    dropoff,
    dateFormatted: formatDateIndo(rawDate),
    time,
    passengers,
    notes,
    payment,
    unitPriceText: hasPrice ? formatRupiah(unitPrice) : 'Konfirmasi Harga ke Admin',
    totalPriceText: hasPrice ? formatRupiah(unitPrice * passengers) : 'Harga dikonfirmasi oleh admin'
  };
}

function buildWhatsAppMessage(data) {
  return [
    'FORM PEMESANAN BE TRANS',
    '',
    'INFORMASI PELANGGAN',
    `Nama: ${data.name}`,
    `Nomor WhatsApp: ${data.phone}`,
    '',
    'INFORMASI PERJALANAN',
    `Layanan: ${data.service}`,
    `Keberangkatan: ${data.origin}`,
    `Tujuan: ${data.destination}`,
    `Alamat Penjemputan: ${data.pickup}`,
    `Alamat Tujuan: ${data.dropoff}`,
    `Tanggal: ${data.dateFormatted}`,
    `Jam: ${data.time}`,
    `Jumlah Penumpang: ${data.passengers} Orang`,
    '',
    'INFORMASI BIAYA',
    `Harga per Penumpang: ${data.unitPriceText}`,
    `Total Estimasi: ${data.totalPriceText}`,
    `Rencana Pembayaran: ${data.payment}`,
    '',
    'CATATAN',
    `Catatan pelanggan: ${data.notes}`,
    '',
    'Mohon konfirmasi ketersediaan jadwal, kursi, dan detail pemesanan.',
    '',
    'Terima kasih.',
    'BE TRANS - Beresetz Eksekutif Trans.'
  ].join('\n');
}

function formatDateIndo(isoDateString) {
  if (!isoDateString) return '-';
  const parts = isoDateString.split('-');
  if (parts.length !== 3) return isoDateString;

  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const year = parts[0];
  const monthIndex = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  return `${day} ${months[monthIndex] || parts[1]} ${year}`;
}
