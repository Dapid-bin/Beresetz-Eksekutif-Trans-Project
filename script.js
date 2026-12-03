// Initialize Lucide Icons
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();

  // Set default date to today
  const dateInput = document.getElementById('depart-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    dateInput.min = today;
  }
});

// Master Data Rute & Tarif (dua arah)
const routePrices = {
  // Tasikmalaya
  'Tasikmalaya|Garut': 'Rp 150.000 / 100.000',
  'Garut|Tasikmalaya': 'Rp 150.000 / 100.000',

  'Tasikmalaya|Bandung': 'Rp 250.000 / 200.000',
  'Bandung|Tasikmalaya': 'Rp 250.000 / 200.000',

  'Tasikmalaya|Jakarta': 'Rp 300.000 / 250.000',
  'Jakarta|Tasikmalaya': 'Rp 300.000 / 250.000',

  'Tasikmalaya|Bogor': 'Rp 300.000 / 250.000',
  'Bogor|Tasikmalaya': 'Rp 300.000 / 250.000',

  'Tasikmalaya|Depok': 'Rp 300.000 / 250.000',
  'Depok|Tasikmalaya': 'Rp 300.000 / 250.000',

  'Tasikmalaya|Tangerang': 'Rp 350.000 / 300.000',
  'Tangerang|Tasikmalaya': 'Rp 350.000 / 300.000',

  'Tasikmalaya|Bekasi': 'Rp 300.000 / 250.000',
  'Bekasi|Tasikmalaya': 'Rp 300.000 / 250.000',

  // Garut
  'Garut|Jakarta': 'Rp 250.000 / 230.000',
  'Jakarta|Garut': 'Rp 250.000 / 230.000',

  'Garut|Bogor': 'Rp 250.000 / 230.000',
  'Bogor|Garut': 'Rp 250.000 / 230.000',

  'Garut|Depok': 'Rp 250.000 / 230.000',
  'Depok|Garut': 'Rp 250.000 / 230.000',

  'Garut|Tangerang': 'Rp 300.000 / 280.000',
  'Tangerang|Garut': 'Rp 300.000 / 280.000',

  'Garut|Bekasi': 'Rp 250.000 / 230.000',
  'Bekasi|Garut': 'Rp 250.000 / 230.000',

  // Bandung
  'Bandung|Garut': 'Rp 150.000 / 100.000',
  'Garut|Bandung': 'Rp 150.000 / 100.000',

  'Bandung|Jakarta': 'Rp 250.000 / 200.000',
  'Jakarta|Bandung': 'Rp 250.000 / 200.000',

  'Bandung|Bogor': 'Rp 250.000 / 200.000',
  'Bogor|Bandung': 'Rp 250.000 / 200.000',

  'Bandung|Depok': 'Rp 250.000 / 200.000',
  'Depok|Bandung': 'Rp 250.000 / 200.000',

  'Bandung|Tangerang': 'Rp 300.000 / 250.000',
  'Tangerang|Bandung': 'Rp 300.000 / 250.000',

  'Bandung|Bekasi': 'Rp 250.000 / 200.000',
  'Bekasi|Bandung': 'Rp 250.000 / 200.000'
};

function getRouteTariff(origin, dest) {
  return routePrices[`${origin}|${dest}`] || 'Hubungi Admin';
}

// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
    });
  });
}

// Hero Carousel Slides Data
const heroSlides = [
  {
    ribbon: 'Beresetz Eksekutif Tour And Travel',
    tagline: 'Perjalanan nyaman, aman,<br/>dan tepat waktu bersama <span class="text-brand-yellow">BE TRANS</span>'
  },
  {
    ribbon: 'Layanan Antar-Jemput Door-to-Door',
    tagline: 'Jemput langsung depan rumah,<br/>antar sampai tujuan tanpa ribet!'
  },
  {
    ribbon: 'Carter Private, Wisata & Paket Kilat',
    tagline: 'Armada terawat, AC dingin & driver<br/>berpengalaman siap melayani 24 jam'
  }
];

let currentSlide = 0;

function setHeroSlide(index) {
  currentSlide = (index + heroSlides.length) % heroSlides.length;
  const ribbonEl = document.getElementById('hero-ribbon');
  const taglineEl = document.getElementById('hero-tagline');
  const dots = document.querySelectorAll('.hero-dot');

  if (ribbonEl && taglineEl) {
    ribbonEl.textContent = heroSlides[currentSlide].ribbon;
    taglineEl.innerHTML = heroSlides[currentSlide].tagline;
  }

  dots.forEach((dot, idx) => {
    if (idx === currentSlide) {
      dot.classList.remove('bg-white/50');
      dot.classList.add('bg-brand-yellow', 'w-5');
    } else {
      dot.classList.remove('bg-brand-yellow', 'w-5');
      dot.classList.add('bg-white/50');
    }
  });
}

document.getElementById('hero-prev')?.addEventListener('click', () => setHeroSlide(currentSlide - 1));
document.getElementById('hero-next')?.addEventListener('click', () => setHeroSlide(currentSlide + 1));

// Auto rotate hero slides every 6 seconds
setInterval(() => setHeroSlide(currentSlide + 1), 6000);

// Preset Route into Booking Form
function presetRoute(origin, dest) {
  const originEl = document.getElementById('origin-city');
  const destEl = document.getElementById('dest-city');
  const widgetEl = document.getElementById('booking-widget');

  if (originEl) originEl.value = origin;
  if (destEl) destEl.value = dest;

  if (widgetEl) {
    widgetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// Toggle "Lihat Semua Rute"
let allRoutesShown = false;
function toggleAllRoutes() {
  allRoutesShown = !allRoutesShown;
  const extras = document.querySelectorAll('.extra-route');
  const label = document.getElementById('toggle-routes-label');

  extras.forEach(card => {
    if (allRoutesShown) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });

  if (label) {
    label.textContent = allRoutesShown ? 'Sembunyikan Sebagian' : 'Lihat Semua Rute';
  }
}

// Ticket Search Form Handler -> Opens Interactive WhatsApp Booking Confirmation Modal
const bookingForm = document.getElementById('ticket-search-form');
if (bookingForm) {
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const origin = document.getElementById('origin-city').value;
    const dest = document.getElementById('dest-city').value;
    const date = document.getElementById('depart-date').value;
    const passengers = document.getElementById('passenger-count').value;

    if (origin === dest) {
      alert('Kota asal dan kota tujuan tidak boleh sama.');
      return;
    }

    const tariff = getRouteTariff(origin, dest);

    const waText = encodeURIComponent(
      `Halo Admin BE TRANS, saya ingin pesan tiket travel:\n` +
      `• Dari: ${origin}\n` +
      `• Tujuan: ${dest}\n` +
      `• Tarif: ${tariff}\n` +
      `• Tanggal: ${date}\n` +
      `• Penumpang: ${passengers}\n` +
      `Mohon info jadwal & ketersediaan kursi.`
    );
    const waUrl = `https://wa.me/6281234567890?text=${waText}`;

    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    modalTitle.textContent = 'Jadwal Tersedia — BE TRANS';
    modalBody.innerHTML = `
      <div class="bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-2">
        <div class="flex justify-between">
          <span class="text-zinc-500">Rute Perjalanan:</span>
          <span class="font-extrabold text-zinc-900">${origin} → ${dest}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-zinc-500">Tarif Rute:</span>
          <span class="font-extrabold text-zinc-950">${tariff}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-zinc-500">Tanggal Berangkat:</span>
          <span class="font-bold text-zinc-900">${date}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-zinc-500">Jumlah Penumpang:</span>
          <span class="font-bold text-zinc-900">${passengers}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-zinc-500">Fasilitas:</span>
          <span class="font-bold text-emerald-700">Door-to-Door • Full AC • Tol</span>
        </div>
      </div>
      <p class="text-xs text-zinc-500">
        Klik tombol di bawah untuk langsung terhubung dengan admin reservasi WhatsApp kami dan tentukan jam keberangkatan serta titik jemput Anda.
      </p>
      <div class="flex gap-3 pt-2">
        <button type="button" onclick="closeModal()" class="w-1/3 py-2.5 rounded-xl border border-zinc-300 font-bold text-zinc-700 hover:bg-zinc-100">
          Ubah
        </button>
        <a href="${waUrl}" target="_blank" rel="noopener"
           class="w-2/3 py-2.5 rounded-xl bg-brand-yellow hover:bg-brand-gold text-zinc-950 font-extrabold text-center shadow-md">
          Lanjut ke WhatsApp →
        </a>
      </div>
    `;

    openModal();
  });
}

// Service Detail Modal
function openServiceModal(title, desc, priceInfo) {
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const waUrl = `https://wa.me/6281234567890?text=${encodeURIComponent('Halo Admin BE TRANS, saya tertarik dengan layanan ' + title + '. Mohon informasi lebih lanjut.')}`;

  modalTitle.textContent = title;
  modalBody.innerHTML = `
    <p class="text-zinc-700 leading-relaxed">${desc}</p>
    <div class="bg-yellow-50 border border-yellow-200 rounded-xl p-3.5 flex items-center justify-between">
      <span class="text-xs font-bold text-zinc-600">Estimasi Tarif:</span>
      <span class="text-sm font-black text-zinc-950">${priceInfo}</span>
    </div>
    <div class="flex gap-3 pt-2">
      <button type="button" onclick="closeModal()" class="w-1/3 py-2.5 rounded-xl border border-zinc-300 font-bold text-zinc-700 hover:bg-zinc-100">
        Tutup
      </button>
      <a href="${waUrl}" target="_blank" rel="noopener"
         class="w-2/3 py-2.5 rounded-xl bg-brand-yellow hover:bg-brand-gold text-zinc-950 font-extrabold text-center shadow-md">
        Tanya Admin via WA
      </a>
    </div>
  `;
  openModal();
}

function selectServiceFilter(serviceName) {
  openServiceModal(
    serviceName,
    `Layanan ${serviceName} dari BE TRANS siap melayani kebutuhan perjalanan Anda dengan armada bersih, terawat, dan pengemudi profesional.`,
    'Hubungi Admin untuk Penawaran Terbaik'
  );
}

function openModal() {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeModal() {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}