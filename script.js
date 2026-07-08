/* =========================================================
   SUARAMAHASISWA — SIMULASI DATA & LOGIKA (VANILLA JS)
   Catatan: Semua data (user & laporan) disimpan di variabel/array
   JavaScript (in-memory), belum terhubung ke database/PHP.
   Artinya data akan reset setiap kali halaman di-refresh.
   ========================================================= */

/* =========================================================
   BAGIAN A — AUTENTIKASI (LOGIN, DAFTAR, LUPA SANDI)
   ========================================================= */

// ---------- A.1 Data akun dummy ----------
// Setiap akun memiliki "role": "mahasiswa" atau "admin".
// Role inilah yang menentukan tampilan & hak akses di dashboard.
let daftarUser = [
  { nama: "Mahasiswa Demo", email: "demo@uir.ac.id", password: "demo123", role: "mahasiswa" },
  { nama: "Rani Oktavia", email: "rani@uir.ac.id", password: "rani123", role: "mahasiswa" },
  { nama: "Admin Sarpras", email: "admin@uir.ac.id", password: "admin123", role: "admin" }
];

let userAktif = null;      // menyimpan data user yang sedang login
let kodeResetAktif = null; // menyimpan kode verifikasi lupa sandi (simulasi)
let emailUntukReset = null;

// ---------- A.2 Navigasi antar panel auth ----------
const panelLogin = document.getElementById("panel-login");
const panelDaftar = document.getElementById("panel-daftar");
const panelLupa = document.getElementById("panel-lupa");
const lupaTahap1 = document.getElementById("lupa-tahap-1");
const lupaTahap2 = document.getElementById("lupa-tahap-2");

function tampilkanPanel(panel) {
  [panelLogin, panelDaftar, panelLupa].forEach(p => p.classList.add("hidden"));
  panel.classList.remove("hidden");
  panel.classList.remove("animate-slide-up");
  void panel.offsetWidth; // trigger reflow supaya animasi bisa diulang
  panel.classList.add("animate-slide-up");
}

document.getElementById("link-ke-daftar").addEventListener("click", () => tampilkanPanel(panelDaftar));
document.getElementById("link-ke-login-dari-daftar").addEventListener("click", () => tampilkanPanel(panelLogin));
document.getElementById("link-lupa-sandi").addEventListener("click", () => {
  lupaTahap1.classList.remove("hidden");
  lupaTahap2.classList.add("hidden");
  tampilkanPanel(panelLupa);
});
document.getElementById("link-ke-login-dari-lupa").addEventListener("click", () => tampilkanPanel(panelLogin));

// ---------- A.3 Toggle lihat/sembunyikan kata sandi ----------
document.querySelectorAll(".toggle-password").forEach(btn => {
  btn.addEventListener("click", () => {
    const targetInput = document.getElementById(btn.dataset.toggleFor);
    const isPassword = targetInput.type === "password";
    targetInput.type = isPassword ? "text" : "password";
    btn.innerHTML = isPassword
      ? '<i data-lucide="eye-off" class="w-4 h-4"></i>'
      : '<i data-lucide="eye" class="w-4 h-4"></i>';
    lucide.createIcons();
  });
});

// ---------- A.4 Helper tampilkan pesan error di form auth ----------
function tampilkanErrorAuth(elId, pesan) {
  const el = document.getElementById(elId);
  el.querySelector("span").textContent = pesan;
  el.classList.remove("hidden");
}
function sembunyikanErrorAuth(elId) {
  document.getElementById(elId).classList.add("hidden");
}

// ---------- A.5 PROSES LOGIN ----------
const formLogin = document.getElementById("form-login");
const btnLogin = document.getElementById("btn-login");
const btnLoginText = document.getElementById("btn-login-text");

formLogin.addEventListener("submit", (e) => {
  e.preventDefault();
  sembunyikanErrorAuth("login-error");

  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;

  btnLogin.classList.add("is-loading");
  btnLoginText.innerHTML = `<span class="spinner"></span> Memeriksa...`;

  setTimeout(() => {
    const user = daftarUser.find(u => u.email.toLowerCase() === email);

    if (!user) {
      tampilkanErrorAuth("login-error", "Email belum terdaftar. Silakan daftar akun terlebih dahulu.");
    } else if (user.password !== password) {
      tampilkanErrorAuth("login-error", "Kata sandi yang kamu masukkan salah.");
    } else {
      // Login berhasil
      userAktif = user;
      masukKeDashboard();
    }

    btnLogin.classList.remove("is-loading");
    btnLoginText.innerHTML = `<i data-lucide="log-in" class="w-4 h-4"></i> Masuk`;
    lucide.createIcons();
  }, 700);
});

// ---------- A.6 PROSES DAFTAR AKUN ----------
const formDaftar = document.getElementById("form-daftar");
const btnDaftar = document.getElementById("btn-daftar");
const btnDaftarText = document.getElementById("btn-daftar-text");

formDaftar.addEventListener("submit", (e) => {
  e.preventDefault();
  sembunyikanErrorAuth("daftar-error");

  const nama = document.getElementById("daftar-nama").value.trim();
  const email = document.getElementById("daftar-email").value.trim().toLowerCase();
  const password = document.getElementById("daftar-password").value;
  const konfirmasi = document.getElementById("daftar-konfirmasi").value;

  // Validasi
  if (daftarUser.some(u => u.email.toLowerCase() === email)) {
    tampilkanErrorAuth("daftar-error", "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.");
    return;
  }
  if (password.length < 6) {
    tampilkanErrorAuth("daftar-error", "Kata sandi minimal harus 6 karakter.");
    return;
  }
  if (password !== konfirmasi) {
    tampilkanErrorAuth("daftar-error", "Konfirmasi kata sandi tidak cocok.");
    return;
  }

  btnDaftar.classList.add("is-loading");
  btnDaftarText.innerHTML = `<span class="spinner"></span> Mendaftarkan...`;

  setTimeout(() => {
    // Tambahkan user baru ke array — akun yang mendaftar lewat form publik
    // selalu berperan "mahasiswa". Akun admin hanya dibuat manual oleh pengelola sistem.
    const userBaru = { nama, email, password, role: "mahasiswa" };
    daftarUser.push(userBaru);

    btnDaftar.classList.remove("is-loading");
    btnDaftarText.innerHTML = `<i data-lucide="user-plus" class="w-4 h-4"></i> Daftar`;
    lucide.createIcons();

    formDaftar.reset();
    showToast("Akun berhasil dibuat!", "Silakan masuk menggunakan email dan kata sandi barumu.", "success");
    tampilkanPanel(panelLogin);

    // Prefill email login biar memudahkan
    document.getElementById("login-email").value = email;
  }, 800);
});

// ---------- A.7 PROSES LUPA SANDI — Tahap 1: kirim kode ----------
const formLupaEmail = document.getElementById("form-lupa-email");
const btnLupaEmail = document.getElementById("btn-lupa-email");
const btnLupaEmailText = document.getElementById("btn-lupa-email-text");

formLupaEmail.addEventListener("submit", (e) => {
  e.preventDefault();
  sembunyikanErrorAuth("lupa-error");

  const email = document.getElementById("lupa-email").value.trim().toLowerCase();
  const user = daftarUser.find(u => u.email.toLowerCase() === email);

  if (!user) {
    tampilkanErrorAuth("lupa-error", "Email ini tidak ditemukan di sistem kami.");
    return;
  }

  btnLupaEmail.classList.add("is-loading");
  btnLupaEmailText.innerHTML = `<span class="spinner"></span> Mengirim kode...`;

  setTimeout(() => {
    // Simulasi generate kode verifikasi 6 digit
    kodeResetAktif = Math.floor(100000 + Math.random() * 900000).toString();
    emailUntukReset = email;

    document.getElementById("kode-simulasi").textContent = kodeResetAktif;
    lupaTahap1.classList.add("hidden");
    lupaTahap2.classList.remove("hidden");

    btnLupaEmail.classList.remove("is-loading");
    btnLupaEmailText.innerHTML = `<i data-lucide="send" class="w-4 h-4"></i> Kirim Kode Verifikasi`;
    lucide.createIcons();

    showToast("Kode verifikasi terkirim", "Karena ini simulasi, kode langsung ditampilkan di layar.", "info");
  }, 800);
});

// ---------- A.8 PROSES LUPA SANDI — Tahap 2: reset password ----------
const formResetPassword = document.getElementById("form-reset-password");

formResetPassword.addEventListener("submit", (e) => {
  e.preventDefault();
  sembunyikanErrorAuth("reset-error");

  const kodeInput = document.getElementById("reset-kode").value.trim();
  const passwordBaru = document.getElementById("reset-password-baru").value;

  if (kodeInput !== kodeResetAktif) {
    tampilkanErrorAuth("reset-error", "Kode verifikasi salah. Periksa kembali kode yang ditampilkan.");
    return;
  }
  if (passwordBaru.length < 6) {
    tampilkanErrorAuth("reset-error", "Kata sandi baru minimal harus 6 karakter.");
    return;
  }

  // Update password user di array
  const user = daftarUser.find(u => u.email.toLowerCase() === emailUntukReset);
  user.password = passwordBaru;

  // Reset state form
  formResetPassword.reset();
  document.getElementById("form-lupa-email").reset();
  kodeResetAktif = null;
  emailUntukReset = null;

  showToast("Kata sandi berhasil diubah!", "Silakan masuk dengan kata sandi barumu.", "success");
  tampilkanPanel(panelLogin);
});

// ---------- A.9 MASUK KE DASHBOARD SETELAH LOGIN ----------
function masukKeDashboard() {
  document.getElementById("auth-wrapper").classList.add("hidden");
  document.getElementById("app-wrapper").classList.remove("hidden");
  document.getElementById("navbar-nama-user").textContent = userAktif.nama;

  terapkanTampilanPeran();

  const sapaan = userAktif.role === "admin" ? "Panel admin siap digunakan." : "Kamu berhasil masuk ke SuaraMahasiswa.";
  showToast(`Selamat datang, ${userAktif.nama.split(" ")[0]}!`, sapaan, "success");

  // Inisialisasi dashboard hanya sekali
  if (!dashboardSudahDiinisialisasi) {
    initDashboard();
    dashboardSudahDiinisialisasi = true;
  } else {
    // Render ulang supaya kontrol edit/hapus/status menyesuaikan role akun yang baru login
    renderLaporan();
    if (userAktif.role === "admin") renderTabelPengguna();
  }
  lucide.createIcons();
}

// ---------- A.9.1 TERAPKAN TAMPILAN SESUAI ROLE (mahasiswa / admin) ----------
// Elemen dengan class "only-admin" hanya tampil untuk admin,
// elemen dengan class "only-mahasiswa" hanya tampil untuk mahasiswa.
function terapkanTampilanPeran() {
  const isAdmin = userAktif.role === "admin";

  document.querySelectorAll(".only-admin").forEach(el => el.classList.toggle("hidden", !isAdmin));
  document.querySelectorAll(".only-mahasiswa").forEach(el => el.classList.toggle("hidden", isAdmin));

  const badge = document.getElementById("navbar-role-badge");
  badge.textContent = isAdmin ? "Admin Sarpras" : "Mahasiswa";
  badge.className = "text-[10px] font-semibold uppercase tracking-wide " + (isAdmin ? "text-emerald" : "text-royal-light");

  if (isAdmin) renderTabelPengguna();
}

// ---------- A.10 LOGOUT ----------
document.getElementById("btn-logout").addEventListener("click", () => {
  userAktif = null;
  document.getElementById("app-wrapper").classList.add("hidden");
  document.getElementById("auth-wrapper").classList.remove("hidden");
  formLogin.reset();
  tampilkanPanel(panelLogin);
  window.scrollTo({ top: 0, behavior: "instant" });
  showToast("Berhasil keluar", "Sampai jumpa lagi di SuaraMahasiswa!", "info");
});


/* =========================================================
   BAGIAN B — DASHBOARD PENGADUAN (fitur inti aplikasi)
   ========================================================= */

let dashboardSudahDiinisialisasi = false;

// ---------- B.1 Data dummy laporan awal ----------
let laporanList = [
  {
    id: 1,
    kategori: "Akses Wi-Fi",
    lokasi: "Perpustakaan Pusat Lt. 2",
    deskripsi: "Koneksi Wi-Fi sering RTO dan sangat lambat saat jam sibuk (10.00 - 14.00), menyulitkan pengerjaan tugas online.",
    status: "Diproses",
    tanggal: "2026-06-28",
    foto: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&q=80",
    pelaporNama: "Rani Oktavia",
    pelaporEmail: "rani@uir.ac.id",
    komentar: [
      { nama: "Admin Sarpras (Admin)", teks: "Laporan diterima, tim jaringan sedang mengecek access point di lantai 2.", waktu: "28 Jun 2026, 14.10" }
    ]
  },
  {
    id: 2,
    kategori: "Lab Komputer",
    lokasi: "Lab Komputer A1",
    deskripsi: "AC lab mati total sejak pagi, ruangan sangat panas sehingga mengganggu konsentrasi praktikum.",
    status: "Diterima",
    tanggal: "2026-07-02",
    foto: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80",
    pelaporNama: "Mahasiswa Demo",
    pelaporEmail: "demo@uir.ac.id",
    komentar: []
  },
  {
    id: 3,
    kategori: "Fasilitas Kelas",
    lokasi: "Ruang Kelas 204",
    deskripsi: "Proyektor buram dan warnanya pudar, presentasi jadi sulit dibaca dari bangku belakang.",
    status: "Selesai",
    tanggal: "2026-06-15",
    foto: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
    pelaporNama: "Rani Oktavia",
    pelaporEmail: "rani@uir.ac.id",
    komentar: [
      { nama: "Admin Sarpras (Admin)", teks: "Proyektor sudah diganti dengan unit baru.", waktu: "18 Jun 2026, 09.30" },
      { nama: "Rani Oktavia", teks: "Terima kasih, sekarang sudah jelas terlihat!", waktu: "18 Jun 2026, 11.05" }
    ]
  }
];

let nextId = 4;
let filterAktif = "Semua";
let fotoTerpilih = null;

const placeholderFoto = {
  "Fasilitas Kelas": "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80",
  "Lab Komputer": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
  "Akses Wi-Fi": "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&q=80",
  "Kamar Mandi": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80",
  "Lainnya": "https://images.unsplash.com/photo-1541746972996-4e0b0f43e02a?w=800&q=80"
};

const kategoriStyle = {
  "Fasilitas Kelas": "bg-royal/15 text-royal-light",
  "Lab Komputer": "bg-purple-500/15 text-purple-300",
  "Akses Wi-Fi": "bg-cyan-500/15 text-cyan-300",
  "Kamar Mandi": "bg-pink-500/15 text-pink-300",
  "Lainnya": "bg-slate-500/15 text-slate-300"
};
const statusStyle = {
  "Diterima": "bg-royal/20 text-royal-light",
  "Diproses": "bg-amber/20 text-amber",
  "Selesai": "bg-emerald/20 text-emerald"
};

// ---------- B.2 Render grid laporan ----------
function renderLaporan() {
  const grid = document.getElementById("grid-laporan");
  grid.innerHTML = "";

  const dataFiltered = filterAktif === "Semua"
    ? laporanList
    : laporanList.filter(l => l.status === filterAktif);

  if (dataFiltered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full text-center py-16 text-slate-500">
        <i data-lucide="inbox" class="w-10 h-10 mx-auto mb-3 opacity-50"></i>
        <p class="text-sm">Belum ada laporan dengan status ini.</p>
      </div>`;
    lucide.createIcons();
    return;
  }

  [...dataFiltered].reverse().forEach((laporan, idx) => {
    const card = document.createElement("div");
    card.className = "glass rounded-2xl overflow-hidden card-hover animate-fade-in";
    card.style.animationDelay = (idx * 0.05) + "s";

    const milikSendiri = userAktif && laporan.pelaporEmail === userAktif.email;

    card.innerHTML = `
      <div class="relative h-44 overflow-hidden">
        <img src="${laporan.foto}" alt="${laporan.kategori}" class="w-full h-full object-cover">
        <span class="absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${kategoriStyle[laporan.kategori] || kategoriStyle['Lainnya']}">
          ${laporan.kategori}
        </span>
        <span class="absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyle[laporan.status]}">
          ${laporan.status}
        </span>
      </div>
      <div class="p-5">
        <div class="flex items-center gap-1.5 text-xs text-slate-500 mb-2 flex-wrap">
          <i data-lucide="map-pin" class="w-3.5 h-3.5"></i>
          <span class="font-medium text-slate-300">${laporan.lokasi}</span>
          <span class="mx-1">&bull;</span>
          <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
          <span>${formatTanggal(laporan.tanggal)}</span>
          ${milikSendiri ? '<span class="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald/15 text-emerald">Laporan Kamu</span>' : ''}
        </div>
        <p class="text-xs text-slate-500 mb-2">Pelapor: <span class="text-slate-400 font-medium">${laporan.pelaporNama || 'Anonim'}</span></p>
        <p class="text-sm text-slate-400 leading-relaxed mb-4 line-clamp-2">${laporan.deskripsi}</p>
        <button data-id="${laporan.id}" class="btn-detail w-full flex items-center justify-center gap-2 text-sm font-semibold text-royal-light bg-royal/10 hover:bg-royal/20 border border-royal/25 rounded-xl py-2.5 transition">
          <i data-lucide="message-circle-more" class="w-4 h-4"></i>
          Lihat Detail & Diskusi
        </button>
      </div>
    `;
    grid.appendChild(card);
  });

  lucide.createIcons();
  attachDetailButtonEvents();
}

function formatTanggal(tgl) {
  const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const d = new Date(tgl);
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}

// ---------- B.3 Update stats counter ----------
function updateStats() {
  const total = laporanList.length;
  const diproses = laporanList.filter(l => l.status === "Diproses").length;
  const selesai = laporanList.filter(l => l.status === "Selesai").length;

  animateCounter("stat-total", total);
  animateCounter("stat-proses", diproses);
  animateCounter("stat-selesai", selesai);
}

function animateCounter(id, target) {
  const el = document.getElementById(id);
  const start = parseInt(el.textContent) || 0;
  if (start === target) return;
  const duration = 400;
  const stepTime = Math.max(Math.abs(Math.floor(duration / (target - start || 1))), 20);
  let current = start;
  const timer = setInterval(() => {
    current += (target > start) ? 1 : -1;
    el.textContent = current;
    if (current === target) clearInterval(timer);
  }, stepTime);
}

// ---------- B.4 Filter chip ----------
function initFilterChips() {
  document.getElementById("filter-chips").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-chip");
    if (!btn) return;
    document.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
    filterAktif = btn.dataset.filter;
    renderLaporan();
  });
}

// ---------- B.5 Dropzone upload foto ----------
function initDropzone() {
  const dropzone = document.getElementById("dropzone");
  const inputFoto = document.getElementById("input-foto");
  const dropzoneEmpty = document.getElementById("dropzone-empty");
  const dropzonePreview = document.getElementById("dropzone-preview");
  const previewImg = document.getElementById("preview-img");
  const previewName = document.getElementById("preview-name");

  dropzone.addEventListener("click", () => inputFoto.click());
  dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("drag-over"); });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("drag-over");
    if (e.dataTransfer.files.length) handleFotoFile(e.dataTransfer.files[0]);
  });
  inputFoto.addEventListener("change", () => {
    if (inputFoto.files.length) handleFotoFile(inputFoto.files[0]);
  });

  function handleFotoFile(file) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      fotoTerpilih = e.target.result;
      previewImg.src = fotoTerpilih;
      previewName.textContent = file.name;
      dropzoneEmpty.classList.add("hidden");
      dropzonePreview.classList.remove("hidden");
      dropzonePreview.classList.add("flex");
    };
    reader.readAsDataURL(file);
  }
}

// ---------- B.6 Submit form pengaduan ----------
function initFormLaporan() {
  const formLaporan = document.getElementById("form-laporan");
  const btnSubmit = document.getElementById("btn-submit");
  const btnSubmitText = document.getElementById("btn-submit-text");
  const dropzoneEmpty = document.getElementById("dropzone-empty");
  const dropzonePreview = document.getElementById("dropzone-preview");

  formLaporan.addEventListener("submit", (e) => {
    e.preventDefault(); // cegah reload halaman default

    const kategori = document.getElementById("input-kategori").value;
    const lokasi = document.getElementById("input-lokasi").value.trim();
    const deskripsi = document.getElementById("input-deskripsi").value.trim();

    if (!kategori || !lokasi || !deskripsi) return;

    btnSubmit.classList.add("is-loading");
    btnSubmitText.innerHTML = `<span class="spinner"></span> Mengirim...`;

    setTimeout(() => {
      const laporanBaru = {
        id: nextId++,
        kategori,
        lokasi,
        deskripsi,
        status: "Diterima",
        tanggal: new Date().toISOString().split("T")[0],
        foto: fotoTerpilih || placeholderFoto[kategori] || placeholderFoto["Lainnya"],
        pelaporNama: userAktif ? userAktif.nama : "Anonim",
        pelaporEmail: userAktif ? userAktif.email : null,
        komentar: []
      };
      laporanList.push(laporanBaru);

      renderLaporan();
      updateStats();

      formLaporan.reset();
      fotoTerpilih = null;
      dropzoneEmpty.classList.remove("hidden");
      dropzonePreview.classList.add("hidden");
      dropzonePreview.classList.remove("flex");

      btnSubmit.classList.remove("is-loading");
      btnSubmitText.innerHTML = `<i data-lucide="send" class="w-4 h-4"></i> Kirim Laporan`;
      lucide.createIcons();

      showToast("Laporan berhasil dikirim!", "Tim sarana prasarana akan segera menindaklanjuti.", "success");

      document.getElementById("daftar-laporan").scrollIntoView({ behavior: "smooth", block: "start" });
    }, 900);
  });
}

// ---------- B.7 Toast notifikasi (dipakai auth & dashboard) ----------
function showToast(judul, pesan, tipe = "success") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  const iconMap = { success: "circle-check-big", info: "info" };
  const colorMap = { success: "text-emerald border-emerald/30 bg-emerald/10", info: "text-royal-light border-royal/30 bg-royal/10" };

  toast.className = `glass-strong ${colorMap[tipe]} border rounded-2xl p-4 pr-5 flex items-start gap-3 w-80 animate-toast-in shadow-2xl`;
  toast.innerHTML = `
    <i data-lucide="${iconMap[tipe]}" class="w-5 h-5 shrink-0 mt-0.5"></i>
    <div>
      <p class="text-sm font-semibold text-white">${judul}</p>
      <p class="text-xs text-slate-400 mt-0.5">${pesan}</p>
    </div>
  `;
  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.style.transition = "all 0.4s ease";
    toast.style.opacity = "0";
    toast.style.transform = "translateX(120%)";
    setTimeout(() => toast.remove(), 400);
  }, 3800);
}

// ---------- B.8 Modal detail laporan ----------
let laporanAktifId = null;
let modalBackdrop = null;

function attachDetailButtonEvents() {
  document.querySelectorAll(".btn-detail").forEach(btn => {
    btn.addEventListener("click", () => bukaModal(parseInt(btn.dataset.id)));
  });
}

function bukaModal(id) {
  const laporan = laporanList.find(l => l.id === id);
  if (!laporan) return;
  laporanAktifId = id;

  document.getElementById("modal-img").src = laporan.foto;
  document.getElementById("modal-lokasi").textContent = laporan.lokasi;
  document.getElementById("modal-deskripsi").textContent = laporan.deskripsi;
  document.getElementById("modal-tanggal").innerHTML = `<i data-lucide="calendar" class="w-3.5 h-3.5 inline"></i> Dilaporkan pada ${formatTanggal(laporan.tanggal)}`;

  const badgeKategori = document.getElementById("modal-badge-kategori");
  badgeKategori.textContent = laporan.kategori;
  badgeKategori.className = `absolute top-4 left-4 text-xs font-semibold px-3 py-1.5 rounded-full ${kategoriStyle[laporan.kategori] || kategoriStyle['Lainnya']}`;

  const isAdmin = userAktif.role === "admin";
  const isOwner = laporan.pelaporEmail === userAktif.email;
  const bisaDiubahPemilik = isOwner && laporan.status === "Diterima";

  // ---------- Status: admin bisa mengubah lewat dropdown, mahasiswa hanya melihat badge ----------
  const selectStatus = document.getElementById("modal-select-status");
  const statusReadonly = document.getElementById("modal-status-readonly");
  selectStatus.value = laporan.status;
  selectStatus.className = `only-admin text-xs font-semibold pl-3 pr-7 py-1.5 rounded-full shrink-0 border-0 cursor-pointer ${statusStyle[laporan.status]} ${isAdmin ? "" : "hidden"}`;
  statusReadonly.textContent = laporan.status;
  statusReadonly.className = `text-xs font-semibold px-3 py-1.5 rounded-full shrink-0 ${statusStyle[laporan.status]} ${isAdmin ? "hidden" : ""}`;

  // ---------- Tombol Edit: hanya untuk mahasiswa pemilik, selama status masih "Diterima" ----------
  const btnEdit = document.getElementById("btn-edit-laporan");
  btnEdit.classList.toggle("hidden", !(!isAdmin && bisaDiubahPemilik));

  // ---------- Tombol Hapus: admin bisa hapus laporan siapa saja, mahasiswa hanya laporan sendiri yang belum diproses ----------
  const btnHapus = document.getElementById("btn-hapus-laporan");
  btnHapus.classList.toggle("hidden", !(isAdmin || bisaDiubahPemilik));

  // ---------- Info tambahan saat mahasiswa tidak bisa mengubah/menghapus ----------
  const infoAksi = document.getElementById("modal-aksi-info");
  if (!isAdmin) {
    if (!isOwner) {
      infoAksi.textContent = "Ini laporan mahasiswa lain — kamu hanya dapat mengikuti diskusinya.";
      infoAksi.classList.remove("hidden");
    } else if (!bisaDiubahPemilik) {
      infoAksi.textContent = "Laporan ini sudah mulai ditangani admin, sehingga tidak dapat diedit atau dihapus lagi.";
      infoAksi.classList.remove("hidden");
    } else {
      infoAksi.classList.add("hidden");
    }
  } else {
    infoAksi.classList.add("hidden");
  }

  renderKomentar(laporan);

  modalBackdrop.classList.remove("hidden");
  modalBackdrop.classList.add("flex");
  document.body.style.overflow = "hidden";
  lucide.createIcons();
}

function tutupModal() {
  modalBackdrop.classList.add("hidden");
  modalBackdrop.classList.remove("flex");
  document.body.style.overflow = "";
  laporanAktifId = null;
}

function initModal() {
  modalBackdrop = document.getElementById("modal-backdrop");

  document.getElementById("btn-close-modal").addEventListener("click", tutupModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) tutupModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalBackdrop.classList.contains("hidden")) tutupModal();
  });

  // ---------- UPDATE: ubah status laporan langsung dari dropdown ----------
  document.getElementById("modal-select-status").addEventListener("change", (e) => {
    if (userAktif.role !== "admin") return; // hanya admin yang berhak mengubah status
    const laporan = laporanList.find(l => l.id === laporanAktifId);
    if (!laporan) return;

    laporan.status = e.target.value;
    e.target.className = `text-xs font-semibold pl-3 pr-7 py-1.5 rounded-full shrink-0 border-0 cursor-pointer ${statusStyle[laporan.status]}`;

    renderLaporan();
    updateStats();
    showToast("Status diperbarui", `Status laporan diubah menjadi "${laporan.status}".`, "success");
  });

  // ---------- UPDATE: buka form edit laporan ----------
  document.getElementById("btn-edit-laporan").addEventListener("click", () => {
    const laporan = laporanList.find(l => l.id === laporanAktifId);
    if (!laporan) return;
    if (userAktif.role === "admin" || laporan.pelaporEmail !== userAktif.email) return; // hanya pemilik yang boleh mengedit
    bukaModalEdit(laporan);
  });

  // ---------- DELETE: buka konfirmasi hapus ----------
  document.getElementById("btn-hapus-laporan").addEventListener("click", () => {
    if (laporanAktifId === null) return;
    const laporan = laporanList.find(l => l.id === laporanAktifId);
    if (!laporan) return;
    const bolehHapus = userAktif.role === "admin" || (laporan.pelaporEmail === userAktif.email && laporan.status === "Diterima");
    if (!bolehHapus) return; // hanya admin, atau pemilik selama laporan belum diproses
    document.getElementById("modal-hapus-backdrop").classList.remove("hidden");
    document.getElementById("modal-hapus-backdrop").classList.add("flex");
  });
}

/* =========================================================
   B.11 — UPDATE: EDIT DATA LAPORAN
   ========================================================= */
let modalEditBackdrop = null;

function bukaModalEdit(laporan) {
  modalEditBackdrop = document.getElementById("modal-edit-backdrop");

  document.getElementById("edit-id").value = laporan.id;
  document.getElementById("edit-kategori").value = laporan.kategori;
  document.getElementById("edit-lokasi").value = laporan.lokasi;
  document.getElementById("edit-deskripsi").value = laporan.deskripsi;

  modalEditBackdrop.classList.remove("hidden");
  modalEditBackdrop.classList.add("flex");
  lucide.createIcons();
}

function tutupModalEdit() {
  modalEditBackdrop.classList.add("hidden");
  modalEditBackdrop.classList.remove("flex");
}

function initFormEditLaporan() {
  const formEdit = document.getElementById("form-edit-laporan");
  const btnSimpanEdit = document.getElementById("btn-simpan-edit");
  const btnSimpanEditText = document.getElementById("btn-simpan-edit-text");

  document.getElementById("btn-close-edit-modal").addEventListener("click", tutupModalEdit);
  document.getElementById("btn-batal-edit").addEventListener("click", tutupModalEdit);
  document.getElementById("modal-edit-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "modal-edit-backdrop") tutupModalEdit();
  });

  formEdit.addEventListener("submit", (e) => {
    e.preventDefault();

    const id = parseInt(document.getElementById("edit-id").value);
    const laporan = laporanList.find(l => l.id === id);
    if (!laporan) return;

    btnSimpanEdit.classList.add("is-loading");
    btnSimpanEditText.innerHTML = `<span class="spinner"></span> Menyimpan...`;

    setTimeout(() => {
      // Manipulasi array: perbarui data laporan yang sudah ada
      laporan.kategori = document.getElementById("edit-kategori").value;
      laporan.lokasi = document.getElementById("edit-lokasi").value.trim();
      laporan.deskripsi = document.getElementById("edit-deskripsi").value.trim();

      renderLaporan();
      updateStats();

      btnSimpanEdit.classList.remove("is-loading");
      btnSimpanEditText.innerHTML = `<i data-lucide="check" class="w-4 h-4"></i> Simpan Perubahan`;
      lucide.createIcons();

      tutupModalEdit();
      tutupModal();
      showToast("Laporan berhasil diperbarui!", "Perubahan data laporan telah disimpan.", "success");
    }, 700);
  });
}

/* =========================================================
   B.12 — DELETE: HAPUS LAPORAN
   ========================================================= */
function initHapusLaporan() {
  const modalHapusBackdrop = document.getElementById("modal-hapus-backdrop");
  const btnBatalHapus = document.getElementById("btn-batal-hapus");
  const btnKonfirmasiHapus = document.getElementById("btn-konfirmasi-hapus");

  function tutupModalHapus() {
    modalHapusBackdrop.classList.add("hidden");
    modalHapusBackdrop.classList.remove("flex");
  }

  btnBatalHapus.addEventListener("click", tutupModalHapus);
  modalHapusBackdrop.addEventListener("click", (e) => {
    if (e.target === modalHapusBackdrop) tutupModalHapus();
  });

  btnKonfirmasiHapus.addEventListener("click", () => {
    if (laporanAktifId === null) return;

    // Manipulasi array: hapus laporan berdasarkan id
    laporanList = laporanList.filter(l => l.id !== laporanAktifId);

    renderLaporan();
    updateStats();

    tutupModalHapus();
    tutupModal();
    showToast("Laporan dihapus", "Laporan beserta komentarnya telah dihapus permanen.", "success");
  });
}

// ---------- B.9 Kolom komentar (di dalam modal) ----------
function renderKomentar(laporan) {
  const list = document.getElementById("modal-komentar-list");
  list.innerHTML = "";

  if (laporan.komentar.length === 0) {
    list.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">Belum ada komentar. Jadilah yang pertama menanggapi!</p>`;
    return;
  }

  laporan.komentar.forEach(k => {
    const item = document.createElement("div");
    item.className = "bg-slate-800/50 border border-slate-700/50 rounded-xl p-3.5 animate-fade-in";
    item.innerHTML = `
      <div class="flex items-center justify-between mb-1">
        <span class="text-xs font-semibold text-royal-light">${k.nama}</span>
        <span class="text-[11px] text-slate-500">${k.waktu}</span>
      </div>
      <p class="text-sm text-slate-300">${k.teks}</p>
    `;
    list.appendChild(item);
  });

  list.scrollTop = list.scrollHeight;
}

function initFormKomentar() {
  document.getElementById("form-komentar").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("input-komentar");
    const teks = input.value.trim();
    if (!teks || laporanAktifId === null) return;

    const laporan = laporanList.find(l => l.id === laporanAktifId);
    if (!laporan) return;

    const waktuSekarang = new Date().toLocaleString("id-ID", {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
    });

    // Manipulasi array: tambahkan komentar baru.
    // Komentar dari admin diberi label khusus agar mahasiswa tahu itu tanggapan resmi.
    const namaKomentar = userAktif
      ? (userAktif.role === "admin" ? `${userAktif.nama} (Admin)` : userAktif.nama)
      : "Mahasiswa";

    laporan.komentar.push({
      nama: namaKomentar,
      teks: teks,
      waktu: waktuSekarang
    });

    input.value = "";
    renderKomentar(laporan);
  });
}

/* =========================================================
   B.13 — ADMIN: MANAJEMEN PENGGUNA (Panel Admin)
   ========================================================= */

// Render tabel akun mahasiswa beserta jumlah laporan yang sudah mereka ajukan.
// Hanya dipanggil ketika akun yang login berperan "admin".
function renderTabelPengguna() {
  const tbody = document.getElementById("tabel-pengguna");
  if (!tbody) return;
  tbody.innerHTML = "";

  const daftarMahasiswa = daftarUser.filter(u => u.role === "mahasiswa");

  if (daftarMahasiswa.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="py-8 text-center text-slate-500 text-sm">Belum ada akun mahasiswa terdaftar.</td></tr>`;
    return;
  }

  daftarMahasiswa.forEach(u => {
    const totalLaporan = laporanList.filter(l => l.pelaporEmail === u.email).length;
    const tr = document.createElement("tr");
    tr.className = "hover:bg-slate-800/40 transition";
    tr.innerHTML = `
      <td class="py-3 pr-4 text-slate-200 font-medium">${u.nama}</td>
      <td class="py-3 pr-4 text-slate-400">${u.email}</td>
      <td class="py-3 pr-4 text-slate-300">${totalLaporan}</td>
      <td class="py-3 pr-4 text-right">
        <button data-email="${u.email}" class="btn-hapus-user text-xs font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 rounded-lg px-3 py-1.5 transition">
          Hapus Akun
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Event delegation: tombol hapus akun ada di tabel yang dirender ulang setiap kali,
// sehingga listener dipasang sekali di elemen induk (tbody) yang selalu ada di DOM.
function initManajemenPengguna() {
  const tbody = document.getElementById("tabel-pengguna");
  if (!tbody) return;

  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-hapus-user");
    if (!btn) return;

    const email = btn.dataset.email;
    // Manipulasi array: hapus akun mahasiswa berdasarkan email
    daftarUser = daftarUser.filter(u => u.email !== email);

    renderTabelPengguna();
    showToast("Akun dihapus", "Akun mahasiswa telah dihapus dari sistem. Laporan yang pernah dibuat tetap tersimpan sebagai riwayat.", "success");
  });
}

// ---------- B.10 Inisialisasi dashboard (dipanggil sekali setelah login) ----------
function initDashboard() {
  initFilterChips();
  initDropzone();
  initFormLaporan();
  initModal();
  initFormKomentar();
  initFormEditLaporan();
  initHapusLaporan();
  initManajemenPengguna();

  renderLaporan();
  updateStats();
}

/* =========================================================
   BAGIAN C — INISIALISASI HALAMAN
   ========================================================= */
function init() {
  lucide.createIcons();
}

init();