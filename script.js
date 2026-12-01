// =====================================================
// BE TRANS - SCRIPT.JS
// Booking form, kalkulasi tarif, validasi, dan WhatsApp
// =====================================================

const NOMOR_WA_ADMIN = "6281949388429";

// Tarif satu arah sesuai daftar tarif dari BE TRANS.
// Tarif arah sebaliknya belum diasumsikan sama.
const TARIF = {
  "Tasikmalaya - Bandung": 250000,
  "Bandung - Jakarta": 250000,
  "Bandung - Tangerang": 300000,
  "Tasikmalaya - Jakarta": 300000,
  "Tasikmalaya - Tangerang": 350000
};

const DESKRIPSI = {
  "Carter / Private Travel": "Perjalanan eksklusif untuk keluarga, rombongan, maupun perjalanan pribadi.",
  "Travel Reguler": "Layanan perjalanan dengan rute dan tarif yang tersedia.",
  "Paket Ekspres": "Pengiriman paket dan barang secara praktis.",
  "Tour Wisata": "Paket perjalanan wisata untuk keluarga, komunitas, dan rombongan.",
  "Antar-Jemput Anak Sekolah": "Layanan antar-jemput sekolah yang praktis dan terjadwal.",
  "Transportasi Event & Acara Khusus": "Solusi transportasi untuk acara keluarga, gathering, kunjungan kerja, dan kegiatan lainnya.",
  "Langganan Bulanan": "Layanan transportasi rutin dengan sistem berlangganan.",
  "Sewa Kendaraan Harian": "Pilihan kendaraan untuk kebutuhan perjalanan harian."
};

// Helper untuk mengambil elemen berdasarkan ID.
const $ = (id) => document.getElementById(id);

// Format angka menjadi Rupiah.
function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(angka);
}

// Tombol pada kartu layanan.
function pilihLayanan(namaLayanan) {
  const service = $("service");
  const booking = $("booking");

  if (!service || !booking) return;

  service.value = namaLayanan;
  updateForm();
  booking.scrollIntoView({ behavior: "smooth" });
}

// Menyesuaikan bagian form dengan layanan yang dipilih.
function updateForm() {
  const service = $("service");
  if (!service) return;

  const jenisLayanan = service.value;
  const isReguler = jenisLayanan === "Travel Reguler";
  const isPaket = jenisLayanan === "Paket Ekspres";

  const passengerField = $("passengerField");
  const paymentField = $("paymentField");
  const priceSummary = $("priceSummary");
  const extraFields = $("extra-fields");
  const passengerSelect = $("passengers");

  if (passengerField) passengerField.hidden = isPaket;
  if (paymentField) paymentField.hidden = isPaket;
  if (priceSummary) priceSummary.hidden = !isReguler;
  if (extraFields) extraFields.hidden = isReguler || isPaket;

  if (passengerSelect) {
    passengerSelect.required = !isPaket;
    if (isReguler && Number(passengerSelect.value) > 8) {
      passengerSelect.value = "1";
    }
  }

  const extraLabel = $("extraLabel");
  if (extraLabel) {
    const labelText = isPaket
      ? "Detail paket / barang"
      : "Detail kebutuhan " + jenisLayanan;
    const textNode = extraLabel.firstChild;
    if (textNode && textNode.nodeType === Node.TEXT_NODE) {
      textNode.textContent = labelText;
    }
  }

  updateHarga();
}

// Hitung harga otomatis untuk Travel Reguler.
function updateHarga() {
  const routeSelect = $("routeSelect");
  const passengerSelect = $("passengers");

  if (!routeSelect || !passengerSelect) return;

  const rute = routeSelect.value;
  const hargaSatuan = TARIF[rute];
  const jumlahPenumpang = Number(passengerSelect.value || 1);

  const unitPrice = $("unitPrice");
  const passengerCount = $("passengerCount");
  const totalPrice = $("totalPrice");
  const priceMessage = $("priceMessage");

  if (unitPrice) {
    unitPrice.textContent = hargaSatuan
      ? formatRupiah(hargaSatuan)
      : "Konfirmasi admin";
  }

  if (passengerCount) {
    passengerCount.textContent = jumlahPenumpang + " orang";
  }

  if (totalPrice) {
    totalPrice.textContent = hargaSatuan
      ? formatRupiah(hargaSatuan * jumlahPenumpang)
      : "Konfirmasi admin";
  }

  if (priceMessage) {
    priceMessage.textContent = hargaSatuan
      ? "Estimasi total tiket. Harga dan ketersediaan akan dikonfirmasi admin."
      : "Tarif rute ini belum tersedia. Silakan konfirmasi kepada admin BE TRANS.";
  }
}

// Format tanggal tanpa masalah pergeseran zona waktu.
function formatTanggal(tanggalISO) {
  if (!tanggalISO) return "-";

  const bagian = tanggalISO.split("-").map(Number);
  const tanggal = new Date(bagian[0], bagian[1] - 1, bagian[2]);

  return tanggal.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

// Membuat dan mengirim pesan pemesanan ke WhatsApp.
function sendWA(event) {
  if (event) event.preventDefault();

  const form = $("bookingForm");
  if (form && !form.reportValidity()) return;

  const nama = $("name")?.value.trim() || "";
  const nomor = $("phone")?.value.trim() || "";
  const layanan = $("service")?.value || "";
  const rute = $("routeSelect")?.value || "";
  const jemput = $("pickup")?.value.trim() || "";
  const tujuan = $("destination")?.value.trim() || "";
  const tanggal = $("date")?.value || "";
  const jam = $("time")?.value || "";
  const jumlah = Number($("passengers")?.value || 1);
  const pembayaran = $("payment")?.value || "Konfirmasi dengan admin";
  const catatan = $("notes")?.value.trim() || "";
  const detail = $("extraDetails")?.value.trim() || "";

  // Validasi nomor telepon.
  if (!/^[0-9+\-\s]{8,18}$/.test(nomor)) {
    alert("Periksa kembali nomor WhatsApp. Masukkan nomor yang aktif.");
    $("phone")?.focus();
    return;
  }

  const isReguler = layanan === "Travel Reguler";
  const isPaket = layanan === "Paket Ekspres";
  const harga = TARIF[rute];

  if (isPaket && !detail) {
    alert("Mohon isi detail paket atau barang yang akan dikirim.");
    $("extraDetails")?.focus();
    return;
  }

  if (isReguler && !harga) {
    alert("Tarif untuk rute ini belum tersedia. Silakan hubungi admin untuk konfirmasi harga.");
    return;
  }

  const pesan = [
    "HALO BE TRANS, SAYA INGIN MEMESAN:",
    "",
    "*Nama pemesan:* " + nama,
    "*Nomor WhatsApp:* " + nomor,
    "*Layanan:* " + layanan,
    "*Rute perjalanan:* " + rute,
    "*Alamat penjemputan:* " + jemput,
    "*Alamat tujuan:* " + tujuan,
    "*Tanggal perjalanan:* " + formatTanggal(tanggal),
    "*Jam keberangkatan:* " + jam + " WIB"
  ];

  if (isPaket) {
    pesan.push("*Detail paket / barang:* " + detail);
  } else {
    pesan.push("*Jumlah penumpang:* " + jumlah + " orang");
  }

  if (isReguler) {
    pesan.push(
      "*Harga per penumpang:* " + formatRupiah(harga),
      "*Estimasi total:* " + formatRupiah(harga * jumlah)
    );
  } else if (!isPaket) {
    pesan.push("*Detail kebutuhan:* " + (detail || "Akan dikonfirmasi admin"));
  }

  pesan.push("*Metode pembayaran:* " + pembayaran);

  if (catatan) {
    pesan.push("*Catatan tambahan:* " + catatan);
  }

  pesan.push(
    "",
    "Mohon konfirmasi ketersediaan dan detail pemesanan saya.",
    "Terima kasih."
  );

  const urlWhatsApp =
    "https://wa.me/" +
    NOMOR_WA_ADMIN +
    "?text=" +
    encodeURIComponent(pesan.join("\n"));

  window.open(urlWhatsApp, "_blank");
}

// Inisialisasi setelah seluruh HTML selesai dimuat.
document.addEventListener("DOMContentLoaded", function () {
  const dateInput = $("date");

  // Ambil tanggal lokal perangkat, bukan tanggal UTC.
  if (dateInput) {
    const sekarang = new Date();
    const tanggalLokal = new Date(
      sekarang.getTime() - sekarang.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);

    dateInput.min = tanggalLokal;
  }

  const year = $("year");
  if (year) year.textContent = new Date().getFullYear();

  $("service")?.addEventListener("change", updateForm);
  $("routeSelect")?.addEventListener("change", updateHarga);
  $("passengers")?.addEventListener("change", updateHarga);

  const bookingForm = $("bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", sendWA);
  }

  // Menu navigasi untuk HP.
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      const menuTerbuka = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(menuTerbuka));
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  updateForm();
});
