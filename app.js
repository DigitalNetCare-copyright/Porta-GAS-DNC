// DigitalNetCare@copyright
// ===== BLOK: DNC_CONFIG =====
const IS_PREVIEW = false; // Ubah menjadi false setelah menjalankan schema.sql & membuat akun Admin di Supabase

// KREDENSIAL SUPABASE DARI PROYEK PORTAL GAS DNC
const SUPABASE_URL = "https://czuasvtbkagfwlsizpdp.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6dWFzdnRia2FnZndsc2l6cGRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1NjEzOTcsImV4cCI6MjA5NTEzNzM5N30.Fwo29KrrNnKr4HKQBdo6Zs6FedGgp_SWb15EWNzgtQA";
const BUCKET_THUMBNAIL = "app-images";
const KATEGORI_MEDIA = ["Video", "PDF", "Slide", "Template Prompt", "Template Coding"];
const GAS_RESET_MAIL_URL = "https://script.google.com/macros/s/AKfycbyLkounQrNe-HLU-dSIiLC1Ngp0fqwfRsfi3PkhuwgJ-NACouy0ITumJERTaKlaTobd3g/exec";
// ===== AKHIR BLOK: DNC_CONFIG =====

// ===== BLOK: DNC_PWA =====
function inisialisasiPwa() {
  try {
    const manifest = {
      name: "Portal GAS DNC",
      short_name: "Portal DNC",
      description: "Sistem Manajemen Resource Terpadu DigitalNetCare",
      start_url: location.href,
      scope: "./",
      display: "standalone",
      background_color: "#0f172a",
      theme_color: "#0f172a",
      icons: [
        {
          src: "data:image/svg+xml," + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="36" fill="#0f172a"/><circle cx="96" cy="96" r="56" fill="#2563eb"/><text x="96" y="114" font-family="Arial,sans-serif" font-size="56" font-weight="bold" text-anchor="middle" fill="#ffffff">DNC</text></svg>'
          ),
          sizes: "192x192",
          type: "image/svg+xml"
        }
      ]
    };
    const link = document.createElement("link");
    link.rel = "manifest";
    link.href = "data:application/manifest+json;charset=utf-8," + encodeURIComponent(JSON.stringify(manifest));
    document.head.appendChild(link);

    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      const swKode = `self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));`;
      const blob = new Blob([swKode], { type: "application/javascript" });
      const swUrl = URL.createObjectURL(blob);
      navigator.serviceWorker.register(swUrl).catch(() => {});
    }
  } catch (_) {}
}
// ===== AKHIR BLOK: DNC_PWA =====

// ===== BLOK: DNC_CORE =====
const esc = v => String(v === null || v === undefined ? "" : v)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const teks = v => String(v === null || v === undefined ? "" : v).toLowerCase();

async function hashTeks(nilai) {
  const buf = new TextEncoder().encode(String(nilai || ""));
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function buatUuid() {
  if (crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

function formatTanggal(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("id-ID", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
}

function tampilkanOverlay(pesan = "MEMPROSES...") {
  const el = document.getElementById("dnc-overlay");
  const txt = document.getElementById("dnc-overlay-text");
  if (txt) txt.textContent = pesan;
  if (el) el.classList.remove("dnc-disembunyikan");
}

function sembunyikanOverlay() {
  const el = document.getElementById("dnc-overlay");
  if (el) el.classList.add("dnc-disembunyikan");
}

function tampilkanToast(pesan, tipe = "info") {
  const wrap = document.getElementById("dnc-toast-wrap");
  if (!wrap) return;
  const item = document.createElement("div");
  item.className = `dnc-toast ${tipe}`;
  item.textContent = pesan;
  wrap.appendChild(item);
  setTimeout(() => {
    item.style.opacity = "0";
    item.style.transition = "opacity 0.25s ease";
    setTimeout(() => item.remove(), 260);
  }, 3200);
}

async function denganLoading(btn, teksProses, kerja) {
  if (!btn) return await kerja();
  const asli = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = teksProses;
  try { return await kerja(); }
  catch (e) { tampilkanToast(terjemahkanError(e), "error"); return null; }
  finally { btn.disabled = false; btn.innerHTML = asli; }
}

function togglePassword(idInput, btn) {
  const inp = document.getElementById(idInput);
  if (!inp) return;
  const isPass = inp.type === "password";
  inp.type = isPass ? "text" : "password";
  const iconUse = btn ? btn.querySelector("use") : null;
  if (iconUse) iconUse.setAttribute("href", isPass ? "#icon-eye-off" : "#icon-eye");
}

function terjemahkanError(err) {
  if (!err) return "Terjadi kesalahan yang tidak diketahui.";
  const kode = err.code || "";
  const msg = String(err.message || err);
  if (kode === "23505" || msg.includes("duplicate key")) return "Data sudah terdaftar dan tidak boleh duplikat.";
  if (kode === "23503" || msg.includes("foreign key")) return "Data tidak dapat dihapus karena masih terhubung dengan data lain.";
  if (kode === "42501" || msg.toLowerCase().includes("row-level security")) return "Akses ditolak oleh kebijakan keamanan server.";
  if (msg.toLowerCase().includes("invalid login credentials")) return "Email atau kata sandi salah.";
  return msg;
}

async function salinKeClipboard(teksSalin) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(teksSalin);
    return;
  }
  const ta = document.createElement("textarea");
  ta.value = teksSalin;
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  const ok = document.execCommand("copy");
  ta.remove();
  if (!ok) throw new Error("Browser menolak penyalinan otomatis.");
}

const stateMemori = {
  userAktif: null,
  menuAktif: "m1",
  sudahDimuat: { m1: false, m2: false, m3: false, m4: false, m5: false },
  pengumuman: [],
  tools: [],
  kategoriTools: [],
  media: [],
  subKategoriMedia: [],
  progresMedia: new Set(),
  mediaLmsState: {
    mode: "daftar",
    kategoriTerbuka: null,
    kategoriAktif: null,
    subKategoriAktif: null,
    mediaIdAktif: null,
    subTerbuka: {}
  },
  apps: [],
  pengguna: [],
  emailRequests: []
};

function isAdminAktif() {
  return Boolean(stateMemori.userAktif && stateMemori.userAktif.role === "administrator");
}
// ===== AKHIR BLOK: DNC_CORE =====

// ===== BLOK: DNC_DATA_LAYER =====
let supabaseClient = null;
let memoriPreview = null;

async function siapkanMemoriPreview() {
  if (memoriPreview) return memoriPreview;
  const hashAdmin = await hashTeks("admin123");
  const hashMember = await hashTeks("member123");
  const sekarang = new Date().toISOString();
  const kemarin = new Date(Date.now() - 86400000).toISOString();

  memoriPreview = {
    pengguna: [
      {
        id: "00000000-0000-4000-8000-000000000001",
        dibuat_pada: kemarin,
        nama_lengkap: "Super Admin DNC",
        email: "admin@digitalnetcare.id",
        nomor_hp: "081200000001",
        nama_produk: "Administrator",
        role: "administrator",
        status_aktif: true,
        sandi_hash: hashAdmin
      },
      {
        id: "00000000-0000-4000-8000-000000000002",
        dibuat_pada: sekarang,
        nama_lengkap: "Budi Santoso",
        email: "budi.santoso@contoh.id",
        nomor_hp: "081345678901",
        nama_produk: "Web App GAS Builder",
        role: "member",
        status_aktif: true,
        sandi_hash: hashMember
      },
      {
        id: "00000000-0000-4000-8000-000000000003",
        dibuat_pada: kemarin,
        nama_lengkap: "Siti Rahmawati",
        email: "siti.rahma@contoh.id",
        nomor_hp: "085712345678",
        nama_produk: "SupaBlog Pro",
        role: "member",
        status_aktif: true,
        sandi_hash: hashMember
      }
    ],
    pengumuman: [
      {
        id: "10000000-0000-4000-8000-000000000001",
        dibuat_pada: sekarang,
        judul: "Peluncuran Tools Baru",
        isi: "Seluruh member kini dapat mengakses pembaruan Tools Gas Builder dan modul pembelajaran terbaru di Portal GAS DNC.",
        dibuat_oleh: "00000000-0000-4000-8000-000000000001"
      },
      {
        id: "10000000-0000-4000-8000-000000000002",
        dibuat_pada: kemarin,
        judul: "[UPDATE] Portal GAS DNC Makin Ngebut & Ada Modul Baru",
        isi: "Infrastruktur database telah dimigrasi penuh ke Supabase dengan keamanan RLS dan fitur salin email untuk Administrator.",
        dibuat_oleh: "00000000-0000-4000-8000-000000000001"
      }
    ],
    kategori_tools: [
      {
        id: "21000000-0000-4000-8000-000000000001",
        dibuat_pada: kemarin,
        nama: "WebApp Builder",
        urutan: 1
      },
      {
        id: "21000000-0000-4000-8000-000000000002",
        dibuat_pada: sekarang,
        nama: "Utilitas & Prompt",
        urutan: 2
      }
    ],
    tools: [
      {
        id: "20000000-0000-4000-8000-000000000001",
        dibuat_pada: sekarang,
        judul: "SupaBlog WebApp Builder Pro - DigitalNetCare@Copyright",
        tautan: "https://gemini.google.com/",
        kategori: "WebApp Builder",
        urutan: 1
      },
      {
        id: "20000000-0000-4000-8000-000000000002",
        dibuat_pada: kemarin,
        judul: "WebApp GAS Builder - DigitalNetCare@copyright",
        tautan: "https://supabase.com/dashboard",
        kategori: "WebApp Builder",
        urutan: 2
      }
    ],
    sub_kategori_media: [
      { id: "31000000-0000-4000-8000-000000000001", dibuat_pada: kemarin, kategori: "Video", nama: "Pendahuluan", urutan: 1 },
      { id: "31000000-0000-4000-8000-000000000002", dibuat_pada: sekarang, kategori: "Video", nama: "Install Skill", urutan: 2 },
      { id: "31000000-0000-4000-8000-000000000003", dibuat_pada: kemarin, kategori: "PDF", nama: "Panduan Setup", urutan: 1 }
    ],
    progres_media: [],
    media_pembelajaran: [
      {
        id: "30000000-0000-4000-8000-000000000001",
        dibuat_pada: sekarang,
        judul: "Cara Install Tools Skill DNC",
        kategori: "Video",
        sub_kategori: "Pendahuluan",
        urutan: 1,
        tautan: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      },
      {
        id: "30000000-0000-4000-8000-000000000002",
        dibuat_pada: kemarin,
        judul: "Panduan Setup & Deployment Supabase",
        kategori: "PDF",
        sub_kategori: "Panduan Setup",
        urutan: 1,
        tautan: "https://drive.google.com/file/d/1A2B3C4D5E6F/view"
      }
    ],
    galeri_aplikasi: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        dibuat_pada: sekarang,
        judul: "Aplikasi Kasir UMKM Digital",
        deskripsi: "Template WebApp kasir terstruktur dengan manajemen produk, transaksi harian, dan rekap penjualan.",
        url_thumbnail: "",
        tautan_pratinjau: "https://github.com/",
        tautan_source_code: "https://github.com/"
      },
      {
        id: "40000000-0000-4000-8000-000000000002",
        dibuat_pada: kemarin,
        judul: "Sistem Absensi Sekolah Terpadu",
        deskripsi: "Template WebApp presensi harian lengkap dengan laporan kehadiran otomatis dan manajemen kelas.",
        url_thumbnail: "",
        tautan_pratinjau: "https://github.com/",
        tautan_source_code: ""
      }
    ],
    pengajuan_ganti_email: [
      {
        id: "50000000-0000-4000-8000-000000000001",
        dibuat_pada: sekarang,
        pengguna_id: "00000000-0000-4000-8000-000000000002",
        nama_member: "Budi Santoso",
        email_lama: "budi.santoso@contoh.id",
        email_baru: "budi.baru@contoh.id",
        status: "menunggu"
      }
    ]
  };
  return memoriPreview;
}

async function ambilSupabase() {
  if (IS_PREVIEW) return null;
  if (supabaseClient) return supabaseClient;
  if (!SUPABASE_URL || SUPABASE_URL.includes("PROJECT_REF_ANDA") || !SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.includes("ANON_PUBLIC_KEY_ANDA")) {
    throw new Error("Kredensial SUPABASE_URL dan SUPABASE_ANON_KEY di app.js belum diisi.");
  }
  const mod = await import("https://esm.sh/@supabase/supabase-js@2");
  supabaseClient = mod.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return supabaseClient;
}

async function dbSelect(tabel, opsi = {}) {
  if (IS_PREVIEW) {
    const mem = await siapkanMemoriPreview();
    let rows = [...(mem[tabel] || [])];
    if (opsi.eq) {
      for (const [k, v] of Object.entries(opsi.eq)) rows = rows.filter(r => r[k] === v);
    }
    const orderCol = opsi.orderBy || "dibuat_pada";
    const asc = Boolean(opsi.ascending);
    rows.sort((a, b) => {
      const va = String(a[orderCol] || "");
      const vb = String(b[orderCol] || "");
      return asc ? va.localeCompare(vb) : vb.localeCompare(va);
    });
    return opsi.limit ? rows.slice(0, opsi.limit) : rows;
  }

  const sb = await ambilSupabase();
  let q = sb.from(tabel).select(opsi.columns || "*");
  if (opsi.eq) {
    for (const [k, v] of Object.entries(opsi.eq)) q = q.eq(k, v);
  }
  q = q.order(opsi.orderBy || "dibuat_pada", { ascending: Boolean(opsi.ascending) });
  if (opsi.limit !== null) q = q.limit(opsi.limit || 100);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

async function dbInsert(tabel, payload) {
  if (IS_PREVIEW) {
    const mem = await siapkanMemoriPreview();
    const baris = { id: buatUuid(), dibuat_pada: new Date().toISOString(), ...payload };
    if (tabel === "pengguna") {
      const duplikat = mem.pengguna.some(u => teks(u.email) === teks(baris.email));
      if (duplikat) throw { code: "23505", message: "Email sudah terdaftar." };
    }
    if (tabel === "kategori_tools") {
      const duplikat = (mem.kategori_tools || []).some(k => teks(k.nama) === teks(baris.nama));
      if (duplikat) throw { code: "23505", message: "Nama kategori sudah ada." };
    }
    if (!mem[tabel]) mem[tabel] = [];
    mem[tabel].unshift(baris);
    return baris;
  }

  const sb = await ambilSupabase();
  const { data, error } = await sb.from(tabel).insert([payload]).select().single();
  if (error) throw error;
  return data;
}

async function dbUpdate(tabel, id, payload) {
  if (IS_PREVIEW) {
    const mem = await siapkanMemoriPreview();
    const idx = mem[tabel].findIndex(r => r.id === id);
    if (idx === -1) throw new Error("Data tidak ditemukan.");
    if (tabel === "pengguna" && payload.email) {
      const duplikat = mem.pengguna.some(u => u.id !== id && teks(u.email) === teks(payload.email));
      if (duplikat) throw { code: "23505", message: "Email sudah digunakan akun lain." };
    }
    if (tabel === "kategori_tools" && payload.nama) {
      const duplikat = mem.kategori_tools.some(k => k.id !== id && teks(k.nama) === teks(payload.nama));
      if (duplikat) throw { code: "23505", message: "Nama kategori sudah digunakan." };
    }
    mem[tabel][idx] = { ...mem[tabel][idx], ...payload };
    return mem[tabel][idx];
  }

  const sb = await ambilSupabase();
  const { data, error } = await sb.from(tabel).update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

async function dbDelete(tabel, id) {
  if (IS_PREVIEW) {
    const mem = await siapkanMemoriPreview();
    if (tabel === "pengguna") {
      const adaRelasi = mem.pengajuan_ganti_email.some(r => r.pengguna_id === id);
      if (adaRelasi) throw { code: "23503", message: "Member masih memiliki riwayat pengajuan ganti email." };
    }
    mem[tabel] = mem[tabel].filter(r => r.id !== id);
    return true;
  }

  const sb = await ambilSupabase();
  const { error } = await sb.from(tabel).delete().eq("id", id);
  if (error) throw error;
  return true;
}

async function uploadThumbnailApp(file) {
  const tipeValid = ["image/jpeg", "image/png", "image/webp"];
  if (!tipeValid.includes(file.type)) {
    throw new Error("Format thumbnail wajib JPG, PNG, atau WEBP.");
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error("Ukuran file thumbnail maksimal 2 MB.");
  }
  if (IS_PREVIEW) {
    return await new Promise((resolve, reject) => {
      const rd = new FileReader();
      rd.onload = () => resolve(String(rd.result || ""));
      rd.onerror = () => reject(new Error("Gagal membaca file gambar."));
      rd.readAsDataURL(file);
    });
  }

  const sb = await ambilSupabase();
  const namaAman = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const pathFile = `${Date.now()}_${namaAman}`;
  const { error: errUpload } = await sb.storage.from(BUCKET_THUMBNAIL).upload(pathFile, file, { upsert: false });
  if (errUpload) throw errUpload;
  const { data: pub } = sb.storage.from(BUCKET_THUMBNAIL).getPublicUrl(pathFile);
  return pub.publicUrl;
}
// ===== AKHIR BLOK: DNC_DATA_LAYER =====

// ===== BLOK: DNC_AUTH =====
function renderUiPreviewJikaAktif() {
  const slotLogin = document.getElementById("dnc-preview-login-slot");
  const slotBanner = document.getElementById("dnc-preview-banner-slot");
  if (!IS_PREVIEW) {
    if (slotLogin) slotLogin.innerHTML = "";
    if (slotBanner) slotBanner.innerHTML = "";
    return;
  }
  if (slotLogin) {
    slotLogin.innerHTML = `
      <div class="dnc-preview-box">
        <strong>Mode Preview (Memori Lokal):</strong><br>
        &bull; Admin: <code>admin@digitalnetcare.id</code> / <code>admin123</code><br>
        &bull; Member: <code>budi.santoso@contoh.id</code> / <code>member123</code>
      </div>`;
  }
  if (slotBanner) {
    slotBanner.innerHTML = `
      <div class="dnc-preview-banner">
        <strong>MODE PREVIEW:</strong> Data berjalan sementara di memori browser. Ubah <code>IS_PREVIEW = false</code> di <code>app.js</code> untuk koneksi Supabase produksi.
      </div>`;
  }
}

async function prosesLogin(e) {
  e.preventDefault();
  const btn = document.getElementById("dnc-btn-login");
  const email = document.getElementById("dnc-login-email").value.trim().toLowerCase();
  const pass = document.getElementById("dnc-login-pass").value;
  if (!email || !pass) return tampilkanToast("Email dan kata sandi wajib diisi.", "warning");

  await denganLoading(btn, "VERIFIKASI KREDENSIAL...", async () => {
    const hashMasuk = await hashTeks(pass);

    if (IS_PREVIEW) {
      const mem = await siapkanMemoriPreview();
      const akun = mem.pengguna.find(u => teks(u.email) === email);
      if (!akun || akun.sandi_hash !== hashMasuk) {
        throw new Error("Email atau kata sandi salah.");
      }
      if (!akun.status_aktif) {
        throw new Error("Akses akun Anda telah dinonaktifkan oleh Administrator.");
      }
      masukKeAplikasi({ ...akun });
      tampilkanToast(akun.role === "administrator" ? "Login Admin berhasil." : "Login berhasil.", "success");
      return;
    }

    const sb = await ambilSupabase();

    // 1. Coba autentikasi resmi Supabase Auth terlebih dahulu (untuk Administrator)
    const { data: authRes, error: authErr } = await sb.auth.signInWithPassword({ email, password: pass });
    if (!authErr && authRes && authRes.user) {
      const user = authRes.user;
      const { data: profil } = await sb.from("pengguna").select("*").ilike("email", user.email).maybeSingle();
      if (profil && !profil.status_aktif) {
        await sb.auth.signOut();
        throw new Error("Akun Administrator ini sedang dinonaktifkan.");
      }
      const adminData = profil ? { ...profil, role: "administrator" } : {
        id: user.id,
        nama_lengkap: user.user_metadata?.nama_lengkap || "Super Admin DNC",
        email: user.email,
        nomor_hp: "-",
        nama_produk: "Administrator",
        role: "administrator",
        status_aktif: true
      };
      masukKeAplikasi(adminData);
      tampilkanToast("Login Admin berhasil.", "success");
      return;
    }

    // 2. Jika bukan akun Supabase Auth Admin, validasi Member di tabel pengguna (SHA-256)
    const { data: member, error: errM } = await sb.from("pengguna")
      .select("*")
      .ilike("email", email)
      .eq("role", "member")
      .maybeSingle();

    if (errM) throw errM;
    if (!member) throw new Error("Email tidak terdaftar atau kredensial salah.");
    if (member.sandi_hash !== hashMasuk) throw new Error("Kata sandi yang Anda masukkan salah.");
    if (!member.status_aktif) throw new Error("Akses akun Anda telah dicabut. Hubungi Administrator.");

    masukKeAplikasi(member);
    tampilkanToast("Login berhasil.", "success");
  });
}

function bukaModalLupaSandi() {
  bukaModal({
    judul: "Lupa Kata Sandi?",
    isiHtml: `
      <form id="dnc-form-reset-pass" class="dnc-form">
        <p class="dnc-muted">Masukkan email terdaftar Anda untuk memulihkan akses masuk ke Portal GAS DNC.</p>
        <div class="dnc-field">
          <label for="dnc-reset-email" class="dnc-label">Email Terdaftar</label>
          <input type="email" id="dnc-reset-email" class="dnc-input" placeholder="contoh@email.com" required>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Batal</button>
      <button type="submit" form="dnc-form-reset-pass" id="dnc-btn-kirim-reset" class="dnc-btn dnc-btn-primary">Kirim Permintaan</button>`,
    onMount: () => {
      document.getElementById("dnc-form-reset-pass").addEventListener("submit", async ev => {
        ev.preventDefault();
        const emailReset = document.getElementById("dnc-reset-email").value.trim().toLowerCase();
        const btn = document.getElementById("dnc-btn-kirim-reset");
        if (!emailReset) return;

        await denganLoading(btn, "Memvalidasi Email...", async () => {
          if (IS_PREVIEW) {
            tutupModal();
            tampilkanToast("Simulasi Preview: Sandi sementara dikirim ke " + emailReset, "success");
            return;
          }

          const sb = await ambilSupabase();
          const { data: userRow, error: errCari } = await sb
            .from("pengguna")
            .select("id, nama_lengkap, email, role, status_aktif")
            .ilike("email", emailReset)
            .maybeSingle();

          if (errCari) throw errCari;

          // Jalur 1: Akun Member -> buat sandi acak, simpan SHA-256 ke Supabase, kirim email via GAS
          if (userRow && userRow.role === "member") {
            if (!userRow.status_aktif) {
              throw new Error("Akses akun ini sedang dinonaktifkan. Hubungi Administrator.");
            }
            const sandiSementara = Math.random().toString(36).slice(-8);
            const hashSementara = await hashTeks(sandiSementara);

            const { error: errUpd } = await sb
              .from("pengguna")
              .update({ sandi_hash: hashSementara })
              .eq("id", userRow.id);
            if (errUpd) throw errUpd;

            const formData = new URLSearchParams();
            formData.append("email", userRow.email);
            formData.append("password", sandiSementara);
            formData.append("name", userRow.nama_lengkap);

            await fetch(GAS_RESET_MAIL_URL, { method: "POST", body: formData, mode: "no-cors" });
            tutupModal();
            tampilkanToast("Kata sandi sementara telah dikirim ke email Anda!", "success");
            return;
          }

          // Jalur 2: Akun Administrator -> kirim tautan pemulihan resmi Supabase Auth
          const { error: errAuth } = await sb.auth.resetPasswordForEmail(emailReset, {
            redirectTo: location.origin + location.pathname
          });
          if (errAuth) throw errAuth;

          tutupModal();
          tampilkanToast("Tautan pemulihan kata sandi Admin telah dikirim ke email Anda.", "success");
        });
      });
    }
  });
}

function masukKeAplikasi(userData) {
  stateMemori.userAktif = userData;
  stateMemori.sudahDimuat = { m1: false, m2: false, m3: false, m4: false, m5: false };

  document.getElementById("dnc-login-view").classList.add("dnc-disembunyikan");
  document.getElementById("dnc-app-shell").classList.remove("dnc-disembunyikan");

  sinkronkanUiPengguna();
  pindahMenu("m1");
}

function sinkronkanUiPengguna() {
  const u = stateMemori.userAktif;
  if (!u) return;
  const admin = isAdminAktif();
  document.getElementById("dnc-ui-nama").textContent = u.nama_lengkap || "-";
  document.getElementById("dnc-ui-role").textContent = u.nama_produk || (admin ? "Administrator" : "Member");
  document.getElementById("dnc-ui-nama-hp").textContent = u.nama_lengkap || "Profil";
  document.getElementById("dnc-hero-nama").textContent = u.nama_lengkap || "-";

  document.querySelectorAll(".dnc-admin-only").forEach(el => {
    el.classList.toggle("dnc-disembunyikan", !admin);
  });
}

async function prosesLogout() {
  const yakin = await bukaKonfirmasi({
    judul: "Akhiri Sesi?",
    pesan: "Anda akan keluar dari Portal GAS DNC.",
    teksOk: "Ya, Keluar"
  });
  if (!yakin) return;

  tampilkanOverlay("MENGAKHIRI SESI...");
  try {
    if (!IS_PREVIEW && isAdminAktif()) {
      const sb = await ambilSupabase();
      await sb.auth.signOut();
    }
  } catch (_) {}

  stateMemori.userAktif = null;
  stateMemori.pengumuman = [];
  stateMemori.tools = [];
  stateMemori.kategoriTools = [];
  stateMemori.media = [];
  stateMemori.subKategoriMedia = [];
  stateMemori.progresMedia = new Set();
  stateMemori.mediaLmsState = {
    mode: "daftar",
    kategoriTerbuka: null,
    kategoriAktif: null,
    subKategoriAktif: null,
    mediaIdAktif: null,
    subTerbuka: {}
  };
  stateMemori.apps = [];
  stateMemori.pengguna = [];
  stateMemori.emailRequests = [];
  tutupMediaViewer();
  tutupModal();
  tutupSheetLainnya();

  document.getElementById("dnc-app-shell").classList.add("dnc-disembunyikan");
  document.getElementById("dnc-login-view").classList.remove("dnc-disembunyikan");
  document.getElementById("dnc-login-form").reset();
  sembunyikanOverlay();
  tampilkanToast("Berhasil keluar sistem.", "success");
}

async function cekSesiAdminAwal() {
  if (IS_PREVIEW) return;
  try {
    const sb = await ambilSupabase();
    const { data } = await sb.auth.getSession();
    if (data && data.session && data.session.user) {
      const user = data.session.user;
      const { data: profil } = await sb.from("pengguna").select("*").ilike("email", user.email).maybeSingle();
      if (profil && !profil.status_aktif) {
        await sb.auth.signOut();
        return;
      }
      masukKeAplikasi(profil ? { ...profil, role: "administrator" } : {
        id: user.id,
        nama_lengkap: user.user_metadata?.nama_lengkap || "Super Admin DNC",
        email: user.email,
        nomor_hp: "-",
        nama_produk: "Administrator",
        role: "administrator",
        status_aktif: true
      });
    }
    sb.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setTimeout(() => bukaModalGantiSandi(), 400);
      } else if (event === "SIGNED_OUT" && isAdminAktif()) {
        stateMemori.userAktif = null;
        document.getElementById("dnc-app-shell").classList.add("dnc-disembunyikan");
        document.getElementById("dnc-login-view").classList.remove("dnc-disembunyikan");
      }
    });
  } catch (_) {}
}
// ===== AKHIR BLOK: DNC_AUTH =====

// ===== BLOK: DNC_MODAL_DINAMIS =====
function bukaModal({ judul, isiHtml, aksiHtml = "", onMount = null, ukuran = "" }) {
  const modal = document.getElementById("dnc-modal");
  const dialog = modal.querySelector(".dnc-modal-dialog");
  if (dialog) {
    dialog.classList.toggle("is-lg", ukuran === "lg");
    dialog.classList.toggle("is-sm", ukuran === "sm");
  }
  document.getElementById("dnc-modal-judul").textContent = judul;
  document.getElementById("dnc-modal-isi").innerHTML = isiHtml;
  const footer = document.getElementById("dnc-modal-aksi");
  footer.innerHTML = aksiHtml;
  footer.classList.toggle("dnc-disembunyikan", !aksiHtml);
  modal.classList.remove("dnc-disembunyikan");

  modal.querySelectorAll("[data-tutup-modal]").forEach(btn => {
    btn.addEventListener("click", tutupModal);
  });
  if (typeof onMount === "function") onMount();
}

function tutupModal() {
  const modal = document.getElementById("dnc-modal");
  const dialog = modal.querySelector(".dnc-modal-dialog");
  if (dialog) dialog.classList.remove("is-lg", "is-sm");
  modal.classList.add("dnc-disembunyikan");
  document.getElementById("dnc-modal-isi").innerHTML = "";
  document.getElementById("dnc-modal-aksi").innerHTML = "";
}

function bukaKonfirmasi({ judul = "Konfirmasi", pesan = "Lanjutkan tindakan ini?", teksOk = "Ya, Lanjutkan" }) {
  return new Promise(resolve => {
    const el = document.getElementById("dnc-konfirmasi");
    document.getElementById("dnc-konf-judul").textContent = judul;
    document.getElementById("dnc-konf-pesan").innerHTML = `<p class="dnc-muted" style="color:#e2e8f0;">${esc(pesan)}</p>`;
    const btnOk = document.getElementById("dnc-konf-ok");
    const btnBatal = document.getElementById("dnc-konf-batal");
    const btnTutup = document.getElementById("dnc-konf-tutup");
    btnOk.textContent = teksOk;
    el.classList.remove("dnc-disembunyikan");

    const selesai = hasil => {
      el.classList.add("dnc-disembunyikan");
      btnOk.onclick = null;
      btnBatal.onclick = null;
      btnTutup.onclick = null;
      resolve(hasil);
    };
    btnOk.onclick = () => selesai(true);
    btnBatal.onclick = () => selesai(false);
    btnTutup.onclick = () => selesai(false);
  });
}

function bukaSheetLainnya() {
  document.getElementById("dnc-sheet-lainnya").classList.remove("dnc-disembunyikan");
}

function tutupSheetLainnya() {
  document.getElementById("dnc-sheet-lainnya").classList.add("dnc-disembunyikan");
}
// ===== AKHIR BLOK: DNC_MODAL_DINAMIS =====

// ===== BLOK: DNC_M1_DASHBOARD =====
async function muatDashboard(paksa = false) {
  if (!paksa && stateMemori.sudahDimuat.m1) return;
  try {
    const [media, apps, anns] = await Promise.all([
      dbSelect("media_pembelajaran", { limit: 200 }),
      dbSelect("galeri_aplikasi", { limit: 200 }),
      dbSelect("pengumuman", { limit: 100 })
    ]);
    stateMemori.media = media;
    stateMemori.apps = apps;
    stateMemori.pengumuman = anns;
    stateMemori.sudahDimuat.m1 = true;
    renderDashboard();
  } catch (e) {
    tampilkanToast(terjemahkanError(e), "error");
  }
}

function renderDashboard() {
  document.getElementById("dnc-stat-media").textContent = String(stateMemori.media.length);
  document.getElementById("dnc-stat-apps").textContent = String(stateMemori.apps.length);
  document.getElementById("dnc-stat-pengumuman").textContent = String(stateMemori.pengumuman.length);

  const listEl = document.getElementById("dnc-list-pengumuman");
  if (!stateMemori.pengumuman.length) {
    listEl.innerHTML = `<div class="dnc-empty-state">Belum ada pengumuman.</div>`;
    return;
  }
  listEl.innerHTML = stateMemori.pengumuman.map(item => `
    <article class="dnc-ann-item">
      <div class="dnc-ann-head">
        <h4 class="dnc-ann-title">${esc(item.judul)}</h4>
        <span class="dnc-ann-date">${esc(formatTanggal(item.dibuat_pada))}</span>
      </div>
      <p class="dnc-ann-body">${esc(item.isi)}</p>
    </article>`).join("");
}
// ===== AKHIR BLOK: DNC_M1_DASHBOARD =====

// ===== BLOK: DNC_M2_TOOLS =====
function normalisasiKategoriTool(nama) {
  const hasil = String(nama || "").trim();
  return hasil || "Umum";
}

function urutkanKategoriTools(daftar) {
  return [...(daftar || [])].sort((a, b) => {
    const ua = Number(a.urutan) || 9999;
    const ub = Number(b.urutan) || 9999;
    if (ua !== ub) return ua - ub;
    return String(a.nama || "").localeCompare(String(b.nama || ""));
  });
}

function urutkanDaftarTools(daftar) {
  return [...(daftar || [])].sort((a, b) => {
    const ua = Number(a.urutan) || 9999;
    const ub = Number(b.urutan) || 9999;
    if (ua !== ub) return ua - ub;
    return String(a.dibuat_pada || "").localeCompare(String(b.dibuat_pada || ""));
  });
}

function ambilDaftarNamaKategoriTool() {
  const hasil = [];
  const sudah = new Set();
  urutkanKategoriTools(stateMemori.kategoriTools).forEach(k => {
    const nm = normalisasiKategoriTool(k.nama);
    if (!sudah.has(teks(nm))) {
      sudah.add(teks(nm));
      hasil.push(nm);
    }
  });
  stateMemori.tools.forEach(t => {
    const nm = normalisasiKategoriTool(t.kategori);
    if (!sudah.has(teks(nm))) {
      sudah.add(teks(nm));
      hasil.push(nm);
    }
  });
  if (!hasil.length) hasil.push("Umum");
  return hasil;
}

function hitungUrutanBerikutnyaTool(namaKategori) {
  const target = teks(normalisasiKategoriTool(namaKategori));
  const cocok = stateMemori.tools.filter(t => teks(normalisasiKategoriTool(t.kategori)) === target);
  if (!cocok.length) return 1;
  const maks = cocok.reduce((acc, item) => Math.max(acc, Number(item.urutan) || 0), 0);
  return Math.max(maks, cocok.length) + 1;
}

async function updateKategoriToolsMassal(namaLama, namaBaru) {
  const targetLama = teks(normalisasiKategoriTool(namaLama));
  if (IS_PREVIEW) {
    const mem = await siapkanMemoriPreview();
    mem.tools.forEach(t => {
      if (teks(normalisasiKategoriTool(t.kategori)) === targetLama) t.kategori = namaBaru;
    });
    return;
  }
  const sb = await ambilSupabase();
  const { error } = await sb.from("tools").update({ kategori: namaBaru }).eq("kategori", namaLama);
  if (error) throw error;
}

async function muatTools(paksa = false) {
  if (!paksa && stateMemori.sudahDimuat.m2) { renderTools(); return; }
  try {
    const [daftarTools, daftarKat] = await Promise.all([
      dbSelect("tools", { limit: 200 }),
      dbSelect("kategori_tools", { orderBy: "urutan", ascending: true, limit: 100 }).catch(() => [])
    ]);
    stateMemori.tools = daftarTools;
    stateMemori.kategoriTools = urutkanKategoriTools(daftarKat);
    stateMemori.sudahDimuat.m2 = true;
    renderTools();
  } catch (e) {
    tampilkanToast(terjemahkanError(e), "error");
  }
}

function renderTools() {
  const cont = document.getElementById("dnc-list-tools");
  const adm = isAdminAktif();
  const kategoriTerdaftar = urutkanKategoriTools(stateMemori.kategoriTools);

  if (!stateMemori.tools.length && (!adm || !kategoriTerdaftar.length)) {
    cont.innerHTML = `<div class="dnc-empty-state">Belum ada data tools.</div>`;
    return;
  }

  const petaGrup = new Map();
  kategoriTerdaftar.forEach(k => {
    const nm = normalisasiKategoriTool(k.nama);
    if (!petaGrup.has(teks(nm))) petaGrup.set(teks(nm), { nama: nm, items: [] });
  });

  stateMemori.tools.forEach(item => {
    const nm = normalisasiKategoriTool(item.kategori);
    const key = teks(nm);
    if (!petaGrup.has(key)) petaGrup.set(key, { nama: nm, items: [] });
    petaGrup.get(key).items.push(item);
  });

  let html = "";
  petaGrup.forEach(grup => {
    const items = urutkanDaftarTools(grup.items);
    if (!items.length && !adm) return;

    html += `
      <div>
        <h3 class="dnc-tools-group-title">
          <span class="dnc-tools-group-label">
            <svg class="dnc-svg"><use href="#icon-folder"></use></svg>
            ${esc(grup.nama)}
          </span>
          <span class="dnc-tools-group-count">${items.length} Tool</span>
        </h3>
        ${items.length ? `
          <div class="dnc-grid-3">
            ${items.map((item, idx) => `
              <div class="dnc-tool-card">
                <div class="dnc-tool-head">
                  <div class="dnc-tool-icon"><svg class="dnc-svg"><use href="#icon-wrench"></use></svg></div>
                  <span class="dnc-tool-num">#${idx + 1}</span>
                </div>
                <h3 class="dnc-tool-title">${esc(item.judul)}</h3>
                <div class="dnc-card-actions">
                  <a href="${esc(item.tautan)}" target="_blank" rel="noopener noreferrer" class="dnc-link-btn">
                    Buka Tool <svg class="dnc-svg"><use href="#icon-arrow-right"></use></svg>
                  </a>
                  ${adm ? `
                    <div class="dnc-action-group">
                      <button type="button" class="dnc-btn-edit-pill" data-edit-tool="${esc(item.id)}">
                        <svg class="dnc-svg"><use href="#icon-edit"></use></svg> Edit
                      </button>
                      <button type="button" class="dnc-btn-del-pill" data-hapus-tool="${esc(item.id)}" title="Hapus Tool" aria-label="Hapus Tool">
                        <svg class="dnc-svg"><use href="#icon-trash"></use></svg>
                      </button>
                    </div>` : ""}
                </div>
              </div>`).join("")}
          </div>` : `<div class="dnc-empty-state" style="padding:18px;">Belum ada tool di kategori ini.</div>`}
      </div>`;
  });

  cont.innerHTML = html || `<div class="dnc-empty-state">Belum ada data tools.</div>`;
}

function bukaModalTool(editItem = null) {
  const daftarKat = ambilDaftarNamaKategoriTool();
  const katAwal = editItem ? normalisasiKategoriTool(editItem.kategori) : daftarKat[0];
  if (!daftarKat.some(k => teks(k) === teks(katAwal))) daftarKat.push(katAwal);
  const urutanAwal = editItem ? (Number(editItem.urutan) || 1) : hitungUrutanBerikutnyaTool(katAwal);

  bukaModal({
    judul: editItem ? "Edit Tool" : "Tautkan Tool Baru",
    isiHtml: `
      <form id="dnc-form-tool" class="dnc-form">
        <div class="dnc-field">
          <label for="dnc-tool-kat" class="dnc-label">Kategori Tool</label>
          <select id="dnc-tool-kat" class="dnc-select" required>
            ${daftarKat.map(k => `<option value="${esc(k)}" ${teks(k) === teks(katAwal) ? "selected" : ""}>${esc(k)}</option>`).join("")}
            <option value="__BARU__">+ Buat Kategori Baru...</option>
          </select>
        </div>
        <div id="dnc-wrap-tool-kat-baru" class="dnc-field dnc-disembunyikan">
          <label for="dnc-tool-kat-baru" class="dnc-label">Nama Kategori Baru</label>
          <input type="text" id="dnc-tool-kat-baru" class="dnc-input" placeholder="Contoh: Builder AI / Utilitas">
        </div>
        <div class="dnc-field">
          <label for="dnc-tool-urutan" class="dnc-label">Nomor Urut dalam Kategori</label>
          <input type="number" id="dnc-tool-urutan" class="dnc-input" min="1" step="1" value="${urutanAwal}" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-tool-judul" class="dnc-label">Nama Tool</label>
          <input type="text" id="dnc-tool-judul" class="dnc-input" value="${esc(editItem?.judul || "")}" placeholder="Nama Tool" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-tool-tautan" class="dnc-label">Link URL</label>
          <input type="url" id="dnc-tool-tautan" class="dnc-input" value="${esc(editItem?.tautan || "")}" placeholder="https://..." required>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Batal</button>
      <button type="submit" form="dnc-form-tool" id="dnc-btn-simpan-tool" class="dnc-btn dnc-btn-primary">${editItem ? "Update" : "Simpan"}</button>`,
    onMount: () => {
      const selKat = document.getElementById("dnc-tool-kat");
      const wrapBaru = document.getElementById("dnc-wrap-tool-kat-baru");
      const inpBaru = document.getElementById("dnc-tool-kat-baru");
      const inpUrut = document.getElementById("dnc-tool-urutan");

      selKat.addEventListener("change", () => {
        const buatBaru = selKat.value === "__BARU__";
        wrapBaru.classList.toggle("dnc-disembunyikan", !buatBaru);
        inpBaru.required = buatBaru;
        if (buatBaru) {
          inpBaru.focus();
          if (!editItem) inpUrut.value = "1";
        } else if (!editItem) {
          inpUrut.value = String(hitungUrutanBerikutnyaTool(selKat.value));
        }
      });

      document.getElementById("dnc-form-tool").addEventListener("submit", async ev => {
        ev.preventDefault();
        const judul = document.getElementById("dnc-tool-judul").value.trim();
        const tautan = document.getElementById("dnc-tool-tautan").value.trim();
        const urutan = Math.max(1, parseInt(inpUrut.value, 10) || 1);
        const buatBaru = selKat.value === "__BARU__";
        const kategori = buatBaru ? inpBaru.value.trim() : normalisasiKategoriTool(selKat.value);

        if (!kategori) return tampilkanToast("Nama kategori wajib diisi.", "warning");
        const btn = document.getElementById("dnc-btn-simpan-tool");

        await denganLoading(btn, "Menyimpan...", async () => {
          if (buatBaru && !stateMemori.kategoriTools.some(k => teks(k.nama) === teks(kategori))) {
            const nextKatUrut = stateMemori.kategoriTools.reduce((acc, k) => Math.max(acc, Number(k.urutan) || 0), 0) + 1;
            await dbInsert("kategori_tools", { nama: kategori, urutan: nextKatUrut });
          }
          if (editItem) {
            await dbUpdate("tools", editItem.id, { judul, tautan, kategori, urutan });
            tampilkanToast("Data Tool diperbarui.", "success");
          } else {
            await dbInsert("tools", { judul, tautan, kategori, urutan });
            tampilkanToast("Tool berhasil ditambahkan.", "success");
          }
          tutupModal();
          await muatTools(true);
        });
      });
    }
  });
}

function bukaModalKelolaKategoriTool() {
  const daftarKat = urutkanKategoriTools(stateMemori.kategoriTools);
  const nextUrut = daftarKat.reduce((acc, k) => Math.max(acc, Number(k.urutan) || 0), 0) + 1;
  const hitungIsi = namaKat => stateMemori.tools.filter(t => teks(normalisasiKategoriTool(t.kategori)) === teks(namaKat)).length;

  bukaModal({
    judul: "Kelola Kategori Tools",
    isiHtml: `
      <form id="dnc-form-kat-tool" class="dnc-form" style="gap:12px;">
        <div class="dnc-field">
          <label for="dnc-kat-tool-nama" class="dnc-label">Tambah Kategori Baru</label>
          <input type="text" id="dnc-kat-tool-nama" class="dnc-input" placeholder="Contoh: GEMs Builder, Utilitas Script" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-kat-tool-urut" class="dnc-label">Urutan Tampil Kategori</label>
          <input type="number" id="dnc-kat-tool-urut" class="dnc-input" min="1" step="1" value="${nextUrut}" required>
        </div>
        <button type="submit" id="dnc-btn-simpan-kat-tool" class="dnc-btn dnc-btn-primary dnc-btn-block">
          <svg class="dnc-svg"><use href="#icon-plus"></use></svg> Tambah Kategori
        </button>
      </form>
      <hr class="dnc-profile-divider">
      <div>
        <p class="dnc-label" style="margin-bottom:8px;">Daftar Kategori (${daftarKat.length})</p>
        <div id="dnc-kat-tool-list" class="dnc-kat-list">
          ${daftarKat.length ? daftarKat.map((kat, idx) => `
            <div class="dnc-kat-row">
              <div class="dnc-kat-info">
                <span class="dnc-kat-badge">#${idx + 1}</span>
                <div style="min-width:0;">
                  <div class="dnc-kat-name dnc-truncate">${esc(kat.nama)}</div>
                  <div class="dnc-kat-sub">Urutan ${Number(kat.urutan) || idx + 1} &bull; ${hitungIsi(kat.nama)} tool</div>
                </div>
              </div>
              <div class="dnc-action-group">
                <button type="button" class="dnc-btn-edit-pill" data-edit-kat="${esc(kat.id)}">
                  <svg class="dnc-svg"><use href="#icon-edit"></use></svg> Edit
                </button>
                <button type="button" class="dnc-btn-del-pill" data-hapus-kat="${esc(kat.id)}" title="Hapus Kategori" aria-label="Hapus Kategori">
                  <svg class="dnc-svg"><use href="#icon-trash"></use></svg>
                </button>
              </div>
            </div>`).join("") : `<div class="dnc-empty-state" style="padding:14px;">Belum ada kategori tersimpan.</div>`}
        </div>
      </div>`,
    aksiHtml: `<button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Selesai</button>`,
    onMount: () => {
      document.getElementById("dnc-form-kat-tool").addEventListener("submit", async ev => {
        ev.preventDefault();
        const nama = document.getElementById("dnc-kat-tool-nama").value.trim();
        const urutan = Math.max(1, parseInt(document.getElementById("dnc-kat-tool-urut").value, 10) || 1);
        if (!nama) return;
        const btn = document.getElementById("dnc-btn-simpan-kat-tool");
        await denganLoading(btn, "Menyimpan...", async () => {
          await dbInsert("kategori_tools", { nama, urutan });
          await muatTools(true);
          tampilkanToast("Kategori tools ditambahkan.", "success");
          bukaModalKelolaKategoriTool();
        });
      });

      document.getElementById("dnc-kat-tool-list").addEventListener("click", async e => {
        const btnEd = e.target.closest("[data-edit-kat]");
        const btnDel = e.target.closest("[data-hapus-kat]");
        if (btnEd) {
          const kat = stateMemori.kategoriTools.find(k => k.id === btnEd.dataset.editKat);
          if (kat) bukaModalEditKategoriTool(kat);
        } else if (btnDel) {
          const kat = stateMemori.kategoriTools.find(k => k.id === btnDel.dataset.hapusKat);
          if (kat) await hapusKategoriTool(kat);
        }
      });
    }
  });
}

function bukaModalEditKategoriTool(kat) {
  bukaModal({
    judul: "Edit Kategori Tool",
    isiHtml: `
      <form id="dnc-form-edit-kat" class="dnc-form">
        <div class="dnc-field">
          <label for="dnc-edit-kat-nama" class="dnc-label">Nama Kategori</label>
          <input type="text" id="dnc-edit-kat-nama" class="dnc-input" value="${esc(kat.nama)}" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-edit-kat-urut" class="dnc-label">Urutan Tampil</label>
          <input type="number" id="dnc-edit-kat-urut" class="dnc-input" min="1" step="1" value="${Number(kat.urutan) || 1}" required>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" id="dnc-back-kat-list">Kembali</button>
      <button type="submit" form="dnc-form-edit-kat" id="dnc-btn-update-kat" class="dnc-btn dnc-btn-primary">Simpan Perubahan</button>`,
    onMount: () => {
      document.getElementById("dnc-back-kat-list").addEventListener("click", bukaModalKelolaKategoriTool);
      document.getElementById("dnc-form-edit-kat").addEventListener("submit", async ev => {
        ev.preventDefault();
        const namaBaru = document.getElementById("dnc-edit-kat-nama").value.trim();
        const urutanBaru = Math.max(1, parseInt(document.getElementById("dnc-edit-kat-urut").value, 10) || 1);
        if (!namaBaru) return;
        const btn = document.getElementById("dnc-btn-update-kat");
        await denganLoading(btn, "Memperbarui...", async () => {
          await dbUpdate("kategori_tools", kat.id, { nama: namaBaru, urutan: urutanBaru });
          if (namaBaru !== kat.nama) {
            await updateKategoriToolsMassal(kat.nama, namaBaru);
          }
          await muatTools(true);
          tampilkanToast("Kategori diperbarui.", "success");
          bukaModalKelolaKategoriTool();
        });
      });
    }
  });
}

async function hapusKategoriTool(kat) {
  const jumlah = stateMemori.tools.filter(t => teks(normalisasiKategoriTool(t.kategori)) === teks(kat.nama)).length;
  const pesan = jumlah > 0
    ? `Kategori "${kat.nama}" masih berisi ${jumlah} tool. Jika dihapus, tool tersebut akan dipindahkan ke kategori "Umum". Lanjutkan?`
    : `Hapus kategori "${kat.nama}" secara permanen?`;
  const yakin = await bukaKonfirmasi({ judul: "Hapus Kategori?", pesan, teksOk: "Ya, Hapus" });
  if (!yakin) return;
  try {
    tampilkanOverlay("MENGHAPUS KATEGORI...");
    if (jumlah > 0) await updateKategoriToolsMassal(kat.nama, "Umum");
    await dbDelete("kategori_tools", kat.id);
    await muatTools(true);
    tampilkanToast("Kategori berhasil dihapus.", "success");
    bukaModalKelolaKategoriTool();
  } catch (e) { tampilkanToast(terjemahkanError(e), "error"); }
  finally { sembunyikanOverlay(); }
}

async function hapusTool(id) {
  const yakin = await bukaKonfirmasi({ judul: "Hapus Tool?", pesan: "Tautan tool ini akan dihapus permanen.", teksOk: "Ya, Hapus" });
  if (!yakin) return;
  try {
    tampilkanOverlay("MENGHAPUS...");
    await dbDelete("tools", id);
    await muatTools(true);
    tampilkanToast("Tool berhasil dihapus.", "success");
  } catch (e) { tampilkanToast(terjemahkanError(e), "error"); }
  finally { sembunyikanOverlay(); }
}
// ===== AKHIR BLOK: DNC_M2_TOOLS =====

// ===== BLOK: DNC_M3_MEDIA =====
const LABEL_KATEGORI_MEDIA = {
  "Video": "Video Pembelajaran",
  "PDF": "Modul PDF",
  "Slide": "Slide Presentasi",
  "Template Prompt": "Template Prompt",
  "Template Coding": "Template Coding"
};

function normalisasiSubKategoriMedia(nama) {
  const hasil = String(nama || "").trim();
  return hasil || "Umum";
}

function urutkanSubKategoriMedia(daftar) {
  return [...(daftar || [])].sort((a, b) => {
    const ua = Number(a.urutan) || 9999;
    const ub = Number(b.urutan) || 9999;
    if (ua !== ub) return ua - ub;
    return String(a.nama || "").localeCompare(String(b.nama || ""));
  });
}

function urutkanDaftarMedia(daftar) {
  return [...(daftar || [])].sort((a, b) => {
    const ua = Number(a.urutan) || 9999;
    const ub = Number(b.urutan) || 9999;
    if (ua !== ub) return ua - ub;
    return String(a.dibuat_pada || "").localeCompare(String(b.dibuat_pada || ""));
  });
}

function ambilGrupSubKategoriMedia(kategori) {
  const adm = isAdminAktif();
  const peta = new Map();
  urutkanSubKategoriMedia(stateMemori.subKategoriMedia.filter(s => s.kategori === kategori)).forEach(s => {
    const nm = normalisasiSubKategoriMedia(s.nama);
    if (!peta.has(teks(nm))) peta.set(teks(nm), { nama: nm, items: [] });
  });
  stateMemori.media.filter(m => m.kategori === kategori).forEach(m => {
    const nm = normalisasiSubKategoriMedia(m.sub_kategori);
    const key = teks(nm);
    if (!peta.has(key)) peta.set(key, { nama: nm, items: [] });
    peta.get(key).items.push(m);
  });
  const hasil = [];
  peta.forEach(g => {
    const items = urutkanDaftarMedia(g.items);
    if (items.length || adm) hasil.push({ nama: g.nama, items });
  });
  return hasil;
}

function ambilNamaSubKategoriMedia(kategori) {
  const hasil = [];
  const sudah = new Set();
  ambilGrupSubKategoriMedia(kategori).forEach(g => {
    if (!sudah.has(teks(g.nama))) {
      sudah.add(teks(g.nama));
      hasil.push(g.nama);
    }
  });
  if (!hasil.length) hasil.push("Umum");
  return hasil;
}

function hitungUrutanBerikutnyaMedia(kategori, subKategori) {
  const targetSub = teks(normalisasiSubKategoriMedia(subKategori));
  const cocok = stateMemori.media.filter(m =>
    m.kategori === kategori && teks(normalisasiSubKategoriMedia(m.sub_kategori)) === targetSub
  );
  if (!cocok.length) return 1;
  const maks = cocok.reduce((acc, item) => Math.max(acc, Number(item.urutan) || 0), 0);
  return Math.max(maks, cocok.length) + 1;
}

async function updateSubKategoriMediaMassal(kategori, namaLama, namaBaru) {
  const targetLama = teks(normalisasiSubKategoriMedia(namaLama));
  if (IS_PREVIEW) {
    const mem = await siapkanMemoriPreview();
    mem.media_pembelajaran.forEach(m => {
      if (m.kategori === kategori && teks(normalisasiSubKategoriMedia(m.sub_kategori)) === targetLama) {
        m.sub_kategori = namaBaru;
      }
    });
    return;
  }
  const sb = await ambilSupabase();
  const { error } = await sb.from("media_pembelajaran")
    .update({ sub_kategori: namaBaru })
    .eq("kategori", kategori)
    .eq("sub_kategori", namaLama);
  if (error) throw error;
}

async function muatMedia(paksa = false) {
  if (!paksa && stateMemori.sudahDimuat.m3) { renderMedia(); return; }
  try {
    const uid = stateMemori.userAktif?.id;
    const [daftarMedia, daftarSub, daftarProg] = await Promise.all([
      dbSelect("media_pembelajaran", { limit: 300 }),
      dbSelect("sub_kategori_media", { orderBy: "urutan", ascending: true, limit: 200 }).catch(() => []),
      uid ? dbSelect("progres_media", { eq: { pengguna_id: uid }, limit: 500 }).catch(() => []) : Promise.resolve([])
    ]);
    stateMemori.media = daftarMedia;
    stateMemori.subKategoriMedia = urutkanSubKategoriMedia(daftarSub);
    stateMemori.progresMedia = new Set((daftarProg || []).map(p => p.media_id));
    stateMemori.sudahDimuat.m3 = true;
    renderMedia();
  } catch (e) {
    tampilkanToast(terjemahkanError(e), "error");
  }
}

function konversiUrlMedia(urlAsli) {
  let u = String(urlAsli || "").trim();
  try {
    if (u.includes("youtube.com/watch?v=")) {
      const id = new URL(u).searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
  } catch (_) {}
  if (u.includes("youtu.be/")) {
    const id = u.split("youtu.be/")[1].split(/[?&]/)[0];
    if (id) return `https://www.youtube.com/embed/${id}`;
  }
  if (u.includes("youtube.com/shorts/")) {
    const id = u.split("youtube.com/shorts/")[1].split(/[?&]/)[0];
    if (id) return `https://www.youtube.com/embed/${id}`;
  }
  if (u.includes("drive.google.com/file/d/")) {
    return u.replace(/\/view(\?.*)?$/, "/preview");
  }
  return u;
}

function bukaMediaViewer(url, judul) {
  const frame = document.getElementById("dnc-viewer-frame");
  const titleEl = document.getElementById("dnc-viewer-title");
  titleEl.textContent = judul || "Media Viewer";
  frame.src = konversiUrlMedia(url);
  document.getElementById("dnc-media-viewer").classList.remove("dnc-disembunyikan");
}

function tutupMediaViewer() {
  const viewer = document.getElementById("dnc-media-viewer");
  const frame = document.getElementById("dnc-viewer-frame");
  if (frame) frame.src = "";
  if (viewer) viewer.classList.add("dnc-disembunyikan");
}

function ikonKategoriMedia(kategori) {
  if (kategori === "Video") return "#icon-video";
  if (kategori === "PDF") return "#icon-file-pdf";
  if (kategori === "Slide") return "#icon-slide";
  if (kategori === "Template Prompt") return "#icon-prompt";
  return "#icon-code";
}

function bukaSubKategoriMedia(kategori, subKategori, mediaId = null) {
  const grupList = ambilGrupSubKategoriMedia(kategori);
  const grupTarget = grupList.find(g => teks(g.nama) === teks(subKategori)) || grupList[0];
  const itemPilih = (mediaId && stateMemori.media.find(m => m.id === mediaId))
    || (grupTarget && grupTarget.items[0])
    || null;

  if (!itemPilih) {
    tampilkanToast("Belum ada materi pada sub kategori ini.", "info");
    return;
  }

  const subAktif = normalisasiSubKategoriMedia(itemPilih.sub_kategori);
  stateMemori.mediaLmsState = {
    mode: "player",
    kategoriTerbuka: kategori,
    kategoriAktif: kategori,
    subKategoriAktif: subAktif,
    mediaIdAktif: itemPilih.id,
    subTerbuka: { [teks(subAktif)]: true }
  };
  renderMedia();
  document.getElementById("dnc-sec-m3")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function ambilPlaylistKategori(kategori) {
  const grupList = ambilGrupSubKategoriMedia(kategori).filter(g => g.items.length > 0);
  const semuaMateri = [];
  grupList.forEach(g => g.items.forEach(item => semuaMateri.push(item)));
  return { grupList, semuaMateri };
}

async function simpanStatusProgresMedia(mediaId, tandaiSelesai) {
  const uid = stateMemori.userAktif?.id;
  if (!uid) return;
  if (IS_PREVIEW) {
    const mem = await siapkanMemoriPreview();
    if (!mem.progres_media) mem.progres_media = [];
    if (tandaiSelesai) {
      if (!mem.progres_media.some(p => p.pengguna_id === uid && p.media_id === mediaId)) {
        mem.progres_media.push({ id: buatUuid(), pengguna_id: uid, media_id: mediaId, selesai_pada: new Date().toISOString() });
      }
      stateMemori.progresMedia.add(mediaId);
    } else {
      mem.progres_media = mem.progres_media.filter(p => !(p.pengguna_id === uid && p.media_id === mediaId));
      stateMemori.progresMedia.delete(mediaId);
    }
    return;
  }

  const sb = await ambilSupabase();
  if (tandaiSelesai) {
    const { error } = await sb.from("progres_media")
      .upsert([{ pengguna_id: uid, media_id: mediaId }], { onConflict: "pengguna_id,media_id" });
    if (error) throw error;
    stateMemori.progresMedia.add(mediaId);
  } else {
    const { error } = await sb.from("progres_media")
      .delete()
      .eq("pengguna_id", uid)
      .eq("media_id", mediaId);
    if (error) throw error;
    stateMemori.progresMedia.delete(mediaId);
  }
}

async function prosesTandaiSelesaiMedia(btn) {
  const lms = stateMemori.mediaLmsState;
  const mediaId = lms.mediaIdAktif;
  if (!mediaId) return;
  const sudah = stateMemori.progresMedia.has(mediaId);

  await denganLoading(btn, "Menyimpan...", async () => {
    await simpanStatusProgresMedia(mediaId, !sudah);
    if (!sudah) {
      const { semuaMateri } = ambilPlaylistKategori(lms.kategoriAktif);
      const idx = semuaMateri.findIndex(m => m.id === mediaId);
      if (idx !== -1 && idx + 1 < semuaMateri.length) {
        const nextItem = semuaMateri[idx + 1];
        const nextSub = normalisasiSubKategoriMedia(nextItem.sub_kategori);
        lms.mediaIdAktif = nextItem.id;
        lms.subKategoriAktif = nextSub;
        lms.subTerbuka[teks(nextSub)] = true;
        tampilkanToast("Materi selesai! Lanjut ke materi berikutnya.", "success");
      } else {
        tampilkanToast("Selamat! Materi ditandai sudah dipelajari.", "success");
      }
    } else {
      tampilkanToast("Tanda sudah dipelajari dibatalkan.", "info");
    }
    renderMedia();
  });
}

function navigasiLmsMedia(arah) {
  const lms = stateMemori.mediaLmsState;
  const { semuaMateri } = ambilPlaylistKategori(lms.kategoriAktif);
  const idx = semuaMateri.findIndex(m => m.id === lms.mediaIdAktif);
  const targetIdx = idx + arah;
  if (targetIdx < 0 || targetIdx >= semuaMateri.length) return;
  const target = semuaMateri[targetIdx];
  const sub = normalisasiSubKategoriMedia(target.sub_kategori);
  lms.mediaIdAktif = target.id;
  lms.subKategoriAktif = sub;
  lms.subTerbuka[teks(sub)] = true;
  renderMedia();
}

function renderMedia() {
  const cont = document.getElementById("dnc-list-media");
  const lms = stateMemori.mediaLmsState;
  if (lms.mode === "player" && lms.kategoriAktif) {
    renderMediaPlayer(cont);
    return;
  }
  renderMediaAccordion(cont);
}

function renderMediaAccordion(cont) {
  const lms = stateMemori.mediaLmsState;
  const htmlBagian = [];

  KATEGORI_MEDIA.forEach(kat => {
    const grupSub = ambilGrupSubKategoriMedia(kat);
    if (!grupSub.length) return;
    const semuaKat = grupSub.flatMap(g => g.items);
    const selesaiKat = semuaKat.filter(m => stateMemori.progresMedia.has(m.id)).length;
    const terbuka = lms.kategoriTerbuka === kat;
    const ikonId = ikonKategoriMedia(kat);
    const labelKat = LABEL_KATEGORI_MEDIA[kat] || kat;
    const semuaSelesai = semuaKat.length > 0 && selesaiKat === semuaKat.length;

    htmlBagian.push(`
      <div class="dnc-media-acc-card ${terbuka ? "open" : ""}">
        <button type="button" class="dnc-media-acc-head" data-toggle-kat-media="${esc(kat)}" aria-expanded="${terbuka ? "true" : "false"}">
          <div class="dnc-media-acc-left">
            <div class="dnc-media-acc-icon"><svg class="dnc-svg"><use href="${ikonId}"></use></svg></div>
            <div class="dnc-media-acc-info">
              <div class="dnc-media-acc-title">${esc(labelKat)}</div>
              <div class="dnc-media-acc-meta">${grupSub.length} Sub Kategori &bull; ${semuaKat.length} Materi</div>
            </div>
          </div>
          <div class="dnc-media-acc-right">
            ${semuaKat.length ? `<span class="dnc-media-progress-pill ${semuaSelesai ? "is-done" : ""}">${selesaiKat}/${semuaKat.length} Selesai</span>` : ""}
            <span class="dnc-media-acc-chevron"><svg class="dnc-svg"><use href="#icon-chevron-down"></use></svg></span>
          </div>
        </button>
        ${terbuka ? `
          <div class="dnc-media-acc-body">
            ${grupSub.map(sub => {
              const jml = sub.items.length;
              const jmlDone = sub.items.filter(m => stateMemori.progresMedia.has(m.id)).length;
              return `
                <button type="button" class="dnc-media-sub-card" data-buka-sub-kat="${esc(kat)}" data-buka-sub-nama="${esc(sub.nama)}">
                  <div class="dnc-media-sub-info">
                    <div class="dnc-media-sub-name dnc-truncate" title="${esc(sub.nama)}">${esc(sub.nama)}</div>
                    <div class="dnc-media-sub-meta">${jml} Materi${jml ? ` &bull; ${jmlDone}/${jml} Dipelajari` : ""}</div>
                  </div>
                  <span class="dnc-media-sub-go">
                    ${jml ? `Buka <svg class="dnc-svg"><use href="#icon-arrow-right"></use></svg>` : "Kosong"}
                  </span>
                </button>`;
            }).join("")}
          </div>` : ""}
      </div>`);
  });

  cont.innerHTML = htmlBagian.length
    ? `<div class="dnc-media-acc-list">${htmlBagian.join("")}</div>`
    : `<div class="dnc-empty-state">Belum ada media pembelajaran.</div>`;
}

function renderMediaPlayer(cont) {
  const adm = isAdminAktif();
  const lms = stateMemori.mediaLmsState;
  const { grupList, semuaMateri } = ambilPlaylistKategori(lms.kategoriAktif);

  if (!semuaMateri.length) {
    lms.mode = "daftar";
    renderMediaAccordion(cont);
    return;
  }

  let idxAktif = semuaMateri.findIndex(m => m.id === lms.mediaIdAktif);
  if (idxAktif === -1) {
    idxAktif = 0;
    lms.mediaIdAktif = semuaMateri[0].id;
    lms.subKategoriAktif = normalisasiSubKategoriMedia(semuaMateri[0].sub_kategori);
    lms.subTerbuka[teks(lms.subKategoriAktif)] = true;
  }

  const item = semuaMateri[idxAktif];
  const subAktif = normalisasiSubKategoriMedia(item.sub_kategori);
  const sudahSelesai = stateMemori.progresMedia.has(item.id);
  const totalSelesai = semuaMateri.filter(m => stateMemori.progresMedia.has(m.id)).length;
  const persen = Math.round((totalSelesai / semuaMateri.length) * 100);
  const labelKat = LABEL_KATEGORI_MEDIA[lms.kategoriAktif] || lms.kategoriAktif;
  const ikonId = ikonKategoriMedia(item.kategori);

  cont.innerHTML = `
    <div class="dnc-lms-topbar">
      <button type="button" class="dnc-btn dnc-btn-secondary dnc-btn-sm" data-lms-back>
        <svg class="dnc-svg"><use href="#icon-arrow-left"></use></svg>
        Kembali ke Daftar Kategori
      </button>
      <div class="dnc-lms-crumb">
        <span>${esc(labelKat)}</span>
        <span>/</span>
        <strong>${esc(subAktif)}</strong>
      </div>
    </div>

    <div class="dnc-lms-layout">
      <div class="dnc-lms-player-card">
        <div class="dnc-lms-frame-wrap">
          <iframe class="dnc-lms-frame" src="${esc(konversiUrlMedia(item.tautan))}" allowfullscreen allow="autoplay"></iframe>
        </div>
        <div class="dnc-lms-info">
          <div class="dnc-lms-badges">
            <span class="dnc-lms-badge-type">
              <svg class="dnc-svg"><use href="${ikonId}"></use></svg>
              ${esc(item.kategori)}
            </span>
            <span class="dnc-lms-badge-sub">${esc(subAktif)}</span>
            ${sudahSelesai ? `<span class="dnc-lms-badge-done"><svg class="dnc-svg"><use href="#icon-check"></use></svg> Sudah Dipelajari</span>` : ""}
          </div>
          <h3 class="dnc-lms-title">${esc(item.judul)}</h3>
          <div class="dnc-lms-info-actions">
            <div class="dnc-action-group">
              <button type="button" class="dnc-btn dnc-btn-secondary dnc-btn-sm" data-buka-media="${esc(item.id)}">
                <svg class="dnc-svg"><use href="#icon-play"></use></svg> Layar Penuh
              </button>
              <a href="${esc(item.tautan)}" target="_blank" rel="noopener noreferrer" class="dnc-link-btn" style="font-size:0.8rem;padding:0 6px;">
                Buka Tautan <svg class="dnc-svg"><use href="#icon-arrow-right"></use></svg>
              </a>
            </div>
            ${adm ? `
              <div class="dnc-action-group">
                <button type="button" class="dnc-btn-edit-pill" data-edit-media="${esc(item.id)}">
                  <svg class="dnc-svg"><use href="#icon-edit"></use></svg> Edit
                </button>
                <button type="button" class="dnc-btn-del-pill" data-hapus-media="${esc(item.id)}" title="Hapus Media" aria-label="Hapus Media">
                  <svg class="dnc-svg"><use href="#icon-trash"></use></svg>
                </button>
              </div>` : ""}
          </div>
        </div>
      </div>

      <aside class="dnc-lms-side">
        <div class="dnc-lms-action-card">
          <div class="dnc-lms-action-head">Selesaikan Materi Ini</div>
          <button type="button" id="dnc-btn-lms-done" class="dnc-lms-done-btn ${sudahSelesai ? "is-done" : ""}" data-lms-done>
            <svg class="dnc-svg"><use href="#icon-check"></use></svg>
            <span>${sudahSelesai ? "Sudah Dipelajari" : "Tandai Selesai & Lanjut"}</span>
          </button>
          <div class="dnc-lms-nav-row">
            <button type="button" class="dnc-btn dnc-btn-secondary dnc-btn-sm" data-lms-prev ${idxAktif <= 0 ? "disabled" : ""}>
              &lsaquo; Prev
            </button>
            <button type="button" class="dnc-btn dnc-btn-primary dnc-btn-sm" data-lms-next ${idxAktif >= semuaMateri.length - 1 ? "disabled" : ""}>
              Next &rsaquo;
            </button>
          </div>
          <div class="dnc-lms-prog-wrap">
            <div class="dnc-lms-prog-text">
              <span>Progres ${esc(item.kategori)}</span>
              <strong>${totalSelesai}/${semuaMateri.length} (${persen}%)</strong>
            </div>
            <div class="dnc-lms-prog-bar">
              <div class="dnc-lms-prog-fill" style="width:${persen}%;"></div>
            </div>
          </div>
        </div>

        <div class="dnc-lms-playlist">
          ${grupList.map(g => {
            const kSub = teks(g.nama);
            const openSub = Boolean(lms.subTerbuka[kSub]);
            const doneSub = g.items.filter(m => stateMemori.progresMedia.has(m.id)).length;
            return `
              <div class="dnc-lms-sub-group">
                <button type="button" class="dnc-lms-sub-toggle" data-lms-sub-toggle="${esc(kSub)}">
                  <div>
                    <div class="dnc-lms-sub-title">${esc(g.nama)}</div>
                    <div class="dnc-lms-sub-count">${g.items.length} Materi &bull; ${doneSub}/${g.items.length} Selesai</div>
                  </div>
                  <span class="dnc-lms-sub-plus">${openSub ? "&minus;" : "+"}</span>
                </button>
                ${openSub ? `
                  <div class="dnc-lms-lesson-list">
                    ${g.items.map((m, i) => {
                      const isDone = stateMemori.progresMedia.has(m.id);
                      const isAktif = m.id === item.id;
                      return `
                        <button type="button" class="dnc-lms-lesson-item ${isAktif ? "active" : ""} ${isDone ? "is-done" : ""}" data-lms-pilih="${esc(m.id)}">
                          <span class="dnc-lms-lesson-dot">${isDone ? "&#10003;" : (i + 1)}</span>
                          <span class="dnc-lms-lesson-name">${esc(m.judul)}</span>
                        </button>`;
                    }).join("")}
                  </div>` : ""}
              </div>`;
          }).join("")}
        </div>
      </aside>
    </div>`;
}

function bukaModalMedia(editItem = null) {
  const katAwal = editItem?.kategori || stateMemori.mediaLmsState.kategoriAktif || KATEGORI_MEDIA[0];
  const daftarSubAwal = ambilNamaSubKategoriMedia(katAwal);
  const subAwal = editItem ? normalisasiSubKategoriMedia(editItem.sub_kategori) : (stateMemori.mediaLmsState.subKategoriAktif || daftarSubAwal[0]);
  if (!daftarSubAwal.some(s => teks(s) === teks(subAwal))) daftarSubAwal.push(subAwal);
  const urutAwal = editItem ? (Number(editItem.urutan) || 1) : hitungUrutanBerikutnyaMedia(katAwal, subAwal);

  bukaModal({
    judul: editItem ? "Edit Media Pembelajaran" : "Upload Media Pembelajaran",
    isiHtml: `
      <form id="dnc-form-media" class="dnc-form">
        <div class="dnc-field">
          <label for="dnc-media-kat" class="dnc-label">Kategori</label>
          <select id="dnc-media-kat" class="dnc-select" required>
            ${KATEGORI_MEDIA.map(k => `<option value="${esc(k)}" ${katAwal === k ? "selected" : ""}>${esc(k)}</option>`).join("")}
          </select>
        </div>
        <div class="dnc-field">
          <label for="dnc-media-sub" class="dnc-label">Sub Kategori</label>
          <select id="dnc-media-sub" class="dnc-select" required></select>
        </div>
        <div id="dnc-wrap-media-sub-baru" class="dnc-field dnc-disembunyikan">
          <label for="dnc-media-sub-baru" class="dnc-label">Nama Sub Kategori Baru</label>
          <input type="text" id="dnc-media-sub-baru" class="dnc-input" placeholder="Contoh: Pendahuluan, Install Skill, Deploy">
        </div>
        <div class="dnc-field">
          <label for="dnc-media-urutan" class="dnc-label">Nomor Urut Materi</label>
          <input type="number" id="dnc-media-urutan" class="dnc-input" min="1" step="1" value="${urutAwal}" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-media-judul" class="dnc-label">Judul Media</label>
          <input type="text" id="dnc-media-judul" class="dnc-input" value="${esc(editItem?.judul || "")}" placeholder="Judul Media" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-media-tautan" class="dnc-label">Link Tautan (YouTube / Google Drive / URL)</label>
          <input type="url" id="dnc-media-tautan" class="dnc-input" value="${esc(editItem?.tautan || "")}" placeholder="https://..." required>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Batal</button>
      <button type="submit" form="dnc-form-media" id="dnc-btn-simpan-media" class="dnc-btn dnc-btn-primary">${editItem ? "Update" : "Simpan"}</button>`,
    onMount: () => {
      const selKat = document.getElementById("dnc-media-kat");
      const selSub = document.getElementById("dnc-media-sub");
      const wrapBaru = document.getElementById("dnc-wrap-media-sub-baru");
      const inpBaru = document.getElementById("dnc-media-sub-baru");
      const inpUrut = document.getElementById("dnc-media-urutan");

      const isiOpsiSub = (kat, pilihSub = null) => {
        const list = ambilNamaSubKategoriMedia(kat);
        if (pilihSub && !list.some(s => teks(s) === teks(pilihSub))) list.push(pilihSub);
        const target = pilihSub || list[0];
        selSub.innerHTML = list.map(s => `<option value="${esc(s)}" ${teks(s) === teks(target) ? "selected" : ""}>${esc(s)}</option>`).join("")
          + `<option value="__BARU__">+ Buat Sub Kategori Baru...</option>`;
        wrapBaru.classList.add("dnc-disembunyikan");
        inpBaru.required = false;
        if (!editItem) inpUrut.value = String(hitungUrutanBerikutnyaMedia(kat, selSub.value));
      };

      isiOpsiSub(katAwal, subAwal);

      selKat.addEventListener("change", () => isiOpsiSub(selKat.value));
      selSub.addEventListener("change", () => {
        const buatBaru = selSub.value === "__BARU__";
        wrapBaru.classList.toggle("dnc-disembunyikan", !buatBaru);
        inpBaru.required = buatBaru;
        if (buatBaru) {
          inpBaru.focus();
          if (!editItem) inpUrut.value = "1";
        } else if (!editItem) {
          inpUrut.value = String(hitungUrutanBerikutnyaMedia(selKat.value, selSub.value));
        }
      });

      document.getElementById("dnc-form-media").addEventListener("submit", async ev => {
        ev.preventDefault();
        const kategori = selKat.value;
        const buatBaru = selSub.value === "__BARU__";
        const subKategori = buatBaru ? inpBaru.value.trim() : normalisasiSubKategoriMedia(selSub.value);
        if (!subKategori) return tampilkanToast("Nama sub kategori wajib diisi.", "warning");

        const payload = {
          judul: document.getElementById("dnc-media-judul").value.trim(),
          kategori,
          sub_kategori: subKategori,
          urutan: Math.max(1, parseInt(inpUrut.value, 10) || 1),
          tautan: document.getElementById("dnc-media-tautan").value.trim()
        };
        const btn = document.getElementById("dnc-btn-simpan-media");
        await denganLoading(btn, "Menyimpan...", async () => {
          const sudahAda = stateMemori.subKategoriMedia.some(s => s.kategori === kategori && teks(s.nama) === teks(subKategori));
          if (buatBaru && !sudahAda) {
            const subKat = stateMemori.subKategoriMedia.filter(s => s.kategori === kategori);
            const nextSubUrut = subKat.reduce((acc, s) => Math.max(acc, Number(s.urutan) || 0), 0) + 1;
            await dbInsert("sub_kategori_media", { kategori, nama: subKategori, urutan: nextSubUrut });
          }
          if (editItem) {
            await dbUpdate("media_pembelajaran", editItem.id, payload);
            tampilkanToast("Data Media diperbarui.", "success");
          } else {
            await dbInsert("media_pembelajaran", payload);
            tampilkanToast("Media berhasil ditambahkan.", "success");
          }
          tutupModal();
          stateMemori.sudahDimuat.m1 = false;
          await muatMedia(true);
        });
      });
    }
  });
}

function bukaModalKelolaSubMedia(katTerpilih = null) {
  const katAktif = katTerpilih || stateMemori.mediaLmsState.kategoriAktif || KATEGORI_MEDIA[0];
  const daftarSub = urutkanSubKategoriMedia(stateMemori.subKategoriMedia.filter(s => s.kategori === katAktif));
  const nextUrut = daftarSub.reduce((acc, s) => Math.max(acc, Number(s.urutan) || 0), 0) + 1;
  const hitungIsi = namaSub => stateMemori.media.filter(m =>
    m.kategori === katAktif && teks(normalisasiSubKategoriMedia(m.sub_kategori)) === teks(namaSub)
  ).length;

  bukaModal({
    judul: "Kelola Sub Kategori Media",
    isiHtml: `
      <form id="dnc-form-sub-media" class="dnc-form" style="gap:12px;">
        <div class="dnc-field">
          <label for="dnc-sub-media-kat" class="dnc-label">Pilih Kategori Induk</label>
          <select id="dnc-sub-media-kat" class="dnc-select">
            ${KATEGORI_MEDIA.map(k => `<option value="${esc(k)}" ${katAktif === k ? "selected" : ""}>${esc(LABEL_KATEGORI_MEDIA[k] || k)}</option>`).join("")}
          </select>
        </div>
        <div class="dnc-field">
          <label for="dnc-sub-media-nama" class="dnc-label">Tambah Sub Kategori Baru</label>
          <input type="text" id="dnc-sub-media-nama" class="dnc-input" placeholder="Contoh: Pendahuluan, Install Skill, Deploy" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-sub-media-urut" class="dnc-label">Urutan Tampil Sub Kategori</label>
          <input type="number" id="dnc-sub-media-urut" class="dnc-input" min="1" step="1" value="${nextUrut}" required>
        </div>
        <button type="submit" id="dnc-btn-simpan-sub-media" class="dnc-btn dnc-btn-primary dnc-btn-block">
          <svg class="dnc-svg"><use href="#icon-plus"></use></svg> Tambah Sub Kategori
        </button>
      </form>
      <hr class="dnc-profile-divider">
      <div>
        <p class="dnc-label" style="margin-bottom:8px;">Daftar Sub Kategori — ${esc(katAktif)} (${daftarSub.length})</p>
        <div id="dnc-sub-media-list" class="dnc-kat-list">
          ${daftarSub.length ? daftarSub.map((sub, idx) => `
            <div class="dnc-kat-row">
              <div class="dnc-kat-info">
                <span class="dnc-kat-badge">#${idx + 1}</span>
                <div style="min-width:0;">
                  <div class="dnc-kat-name dnc-truncate">${esc(sub.nama)}</div>
                  <div class="dnc-kat-sub">Urutan ${Number(sub.urutan) || idx + 1} &bull; ${hitungIsi(sub.nama)} materi</div>
                </div>
              </div>
              <div class="dnc-action-group">
                <button type="button" class="dnc-btn-edit-pill" data-edit-sub-media="${esc(sub.id)}">
                  <svg class="dnc-svg"><use href="#icon-edit"></use></svg> Edit
                </button>
                <button type="button" class="dnc-btn-del-pill" data-hapus-sub-media="${esc(sub.id)}" title="Hapus Sub Kategori" aria-label="Hapus Sub Kategori">
                  <svg class="dnc-svg"><use href="#icon-trash"></use></svg>
                </button>
              </div>
            </div>`).join("") : `<div class="dnc-empty-state" style="padding:14px;">Belum ada sub kategori untuk ${esc(katAktif)}.</div>`}
        </div>
      </div>`,
    aksiHtml: `<button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Selesai</button>`,
    onMount: () => {
      document.getElementById("dnc-sub-media-kat").addEventListener("change", e => {
        bukaModalKelolaSubMedia(e.target.value);
      });

      document.getElementById("dnc-form-sub-media").addEventListener("submit", async ev => {
        ev.preventDefault();
        const nama = document.getElementById("dnc-sub-media-nama").value.trim();
        const urutan = Math.max(1, parseInt(document.getElementById("dnc-sub-media-urut").value, 10) || 1);
        if (!nama) return;
        const btn = document.getElementById("dnc-btn-simpan-sub-media");
        await denganLoading(btn, "Menyimpan...", async () => {
          await dbInsert("sub_kategori_media", { kategori: katAktif, nama, urutan });
          await muatMedia(true);
          tampilkanToast("Sub kategori media ditambahkan.", "success");
          bukaModalKelolaSubMedia(katAktif);
        });
      });

      document.getElementById("dnc-sub-media-list").addEventListener("click", async e => {
        const btnEd = e.target.closest("[data-edit-sub-media]");
        const btnDel = e.target.closest("[data-hapus-sub-media]");
        if (btnEd) {
          const sub = stateMemori.subKategoriMedia.find(s => s.id === btnEd.dataset.editSubMedia);
          if (sub) bukaModalEditSubMedia(sub);
        } else if (btnDel) {
          const sub = stateMemori.subKategoriMedia.find(s => s.id === btnDel.dataset.hapusSubMedia);
          if (sub) await hapusSubMedia(sub);
        }
      });
    }
  });
}

function bukaModalEditSubMedia(sub) {
  bukaModal({
    judul: "Edit Sub Kategori Media",
    isiHtml: `
      <form id="dnc-form-edit-sub-media" class="dnc-form">
        <div class="dnc-field">
          <label for="dnc-edit-sub-nama" class="dnc-label">Nama Sub Kategori (${esc(sub.kategori)})</label>
          <input type="text" id="dnc-edit-sub-nama" class="dnc-input" value="${esc(sub.nama)}" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-edit-sub-urut" class="dnc-label">Urutan Tampil</label>
          <input type="number" id="dnc-edit-sub-urut" class="dnc-input" min="1" step="1" value="${Number(sub.urutan) || 1}" required>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" id="dnc-back-sub-media">Kembali</button>
      <button type="submit" form="dnc-form-edit-sub-media" id="dnc-btn-upd-sub-media" class="dnc-btn dnc-btn-primary">Simpan Perubahan</button>`,
    onMount: () => {
      document.getElementById("dnc-back-sub-media").addEventListener("click", () => bukaModalKelolaSubMedia(sub.kategori));
      document.getElementById("dnc-form-edit-sub-media").addEventListener("submit", async ev => {
        ev.preventDefault();
        const namaBaru = document.getElementById("dnc-edit-sub-nama").value.trim();
        const urutanBaru = Math.max(1, parseInt(document.getElementById("dnc-edit-sub-urut").value, 10) || 1);
        if (!namaBaru) return;
        const btn = document.getElementById("dnc-btn-upd-sub-media");
        await denganLoading(btn, "Memperbarui...", async () => {
          await dbUpdate("sub_kategori_media", sub.id, { nama: namaBaru, urutan: urutanBaru });
          if (namaBaru !== sub.nama) {
            await updateSubKategoriMediaMassal(sub.kategori, sub.nama, namaBaru);
          }
          await muatMedia(true);
          tampilkanToast("Sub kategori diperbarui.", "success");
          bukaModalKelolaSubMedia(sub.kategori);
        });
      });
    }
  });
}

async function hapusSubMedia(sub) {
  const jumlah = stateMemori.media.filter(m =>
    m.kategori === sub.kategori && teks(normalisasiSubKategoriMedia(m.sub_kategori)) === teks(sub.nama)
  ).length;
  const pesan = jumlah > 0
    ? `Sub kategori "${sub.nama}" masih berisi ${jumlah} materi. Jika dihapus, materi dipindahkan ke sub kategori "Umum". Lanjutkan?`
    : `Hapus sub kategori "${sub.nama}" secara permanen?`;
  const yakin = await bukaKonfirmasi({ judul: "Hapus Sub Kategori?", pesan, teksOk: "Ya, Hapus" });
  if (!yakin) return;
  try {
    tampilkanOverlay("MENGHAPUS SUB KATEGORI...");
    if (jumlah > 0) await updateSubKategoriMediaMassal(sub.kategori, sub.nama, "Umum");
    await dbDelete("sub_kategori_media", sub.id);
    await muatMedia(true);
    tampilkanToast("Sub kategori dihapus.", "success");
    bukaModalKelolaSubMedia(sub.kategori);
  } catch (e) { tampilkanToast(terjemahkanError(e), "error"); }
  finally { sembunyikanOverlay(); }
}

async function hapusMedia(id) {
  const yakin = await bukaKonfirmasi({ judul: "Hapus Media?", pesan: "Materi pembelajaran ini akan dihapus permanen.", teksOk: "Ya, Hapus" });
  if (!yakin) return;
  try {
    tampilkanOverlay("MENGHAPUS...");
    await dbDelete("media_pembelajaran", id);
    stateMemori.progresMedia.delete(id);
    stateMemori.sudahDimuat.m1 = false;
    await muatMedia(true);
    tampilkanToast("Media berhasil dihapus.", "success");
  } catch (e) { tampilkanToast(terjemahkanError(e), "error"); }
  finally { sembunyikanOverlay(); }
}
// ===== AKHIR BLOK: DNC_M3_MEDIA =====

// ===== BLOK: DNC_M4_GALERI =====
async function muatGaleri(paksa = false) {
  if (!paksa && stateMemori.sudahDimuat.m4) { renderGaleri(); return; }
  try {
    stateMemori.apps = await dbSelect("galeri_aplikasi", { limit: 100 });
    stateMemori.sudahDimuat.m4 = true;
    renderGaleri();
  } catch (e) {
    tampilkanToast(terjemahkanError(e), "error");
  }
}

function renderGaleri() {
  const cont = document.getElementById("dnc-list-apps");
  if (!stateMemori.apps.length) {
    cont.innerHTML = `<div class="dnc-empty-state" style="grid-column:1/-1;">Belum ada aplikasi di Galeri Apps DNC.</div>`;
    return;
  }
  cont.innerHTML = stateMemori.apps.map(item => `
    <div class="dnc-app-card">
      <div class="dnc-app-thumb">
        ${item.url_thumbnail
          ? `<img src="${esc(item.url_thumbnail)}" alt="${esc(item.judul)}">`
          : `<svg class="dnc-svg"><use href="#icon-code"></use></svg>`}
      </div>
      <div class="dnc-app-body">
        <h3 class="dnc-app-title">${esc(item.judul)}</h3>
        <p class="dnc-app-desc dnc-line-clamp-3">${esc(item.deskripsi)}</p>
        <button type="button" class="dnc-btn dnc-btn-secondary dnc-btn-block" data-detail-app="${esc(item.id)}">
          Lihat Detail App
        </button>
      </div>
    </div>`).join("");
}

function bukaDetailApp(id) {
  const app = stateMemori.apps.find(a => a.id === id);
  if (!app) return;
  const adm = isAdminAktif();

  bukaModal({
    judul: app.judul,
    isiHtml: `
      ${app.url_thumbnail ? `<img src="${esc(app.url_thumbnail)}" alt="${esc(app.judul)}" class="dnc-app-detail-img">` : ""}
      <div class="dnc-app-detail-desc">${esc(app.deskripsi)}</div>
      <div class="dnc-detail-stack">
        <a href="${esc(app.tautan_pratinjau)}" target="_blank" rel="noopener noreferrer" class="dnc-btn dnc-btn-primary dnc-btn-block">
          Buka Pratinjau Aplikasi
        </a>
        ${app.tautan_source_code
          ? `<a href="${esc(app.tautan_source_code)}" target="_blank" rel="noopener noreferrer" class="dnc-btn dnc-btn-emerald dnc-btn-block">Download Source Code</a>`
          : `<button type="button" class="dnc-btn dnc-btn-secondary dnc-btn-block" disabled>Source Code Belum Tersedia</button>`}
        ${adm ? `
          <hr class="dnc-profile-divider" style="margin:6px 0;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" id="dnc-detail-edit-app" class="dnc-btn dnc-btn-yellow">Edit Data</button>
            <button type="button" id="dnc-detail-hapus-app" class="dnc-btn dnc-btn-danger-solid">Hapus App</button>
          </div>` : ""}
      </div>`,
    aksiHtml: "",
    onMount: () => {
      if (!adm) return;
      document.getElementById("dnc-detail-edit-app")?.addEventListener("click", () => {
        tutupModal();
        bukaModalApp(app);
      });
      document.getElementById("dnc-detail-hapus-app")?.addEventListener("click", async () => {
        tutupModal();
        await hapusApp(app.id);
      });
    }
  });
}

function bukaModalApp(editItem = null) {
  bukaModal({
    judul: editItem ? "Edit Template App" : "Upload Template App",
    isiHtml: `
      <form id="dnc-form-app" class="dnc-form">
        <div class="dnc-field">
          <label for="dnc-app-judul" class="dnc-label">Nama Aplikasi</label>
          <input type="text" id="dnc-app-judul" class="dnc-input" value="${esc(editItem?.judul || "")}" placeholder="Nama Aplikasi" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-app-desk" class="dnc-label">Deskripsi Singkat</label>
          <textarea id="dnc-app-desk" class="dnc-textarea" placeholder="Deskripsi Singkat" required>${esc(editItem?.deskripsi || "")}</textarea>
        </div>
        <div class="dnc-field">
          <label for="dnc-app-file" class="dnc-label">${editItem ? "Ganti Thumbnail (Biarkan kosong jika tetap)" : "Upload Thumbnail (JPG/PNG/WEBP maks 2MB)"}</label>
          <input type="file" id="dnc-app-file" class="dnc-file-input" accept="image/jpeg,image/png,image/webp">
        </div>
        <div class="dnc-field">
          <label for="dnc-app-link" class="dnc-label">Link / Pratinjau Aplikasi</label>
          <input type="url" id="dnc-app-link" class="dnc-input" value="${esc(editItem?.tautan_pratinjau || "")}" placeholder="https://..." required>
        </div>
        <div class="dnc-field">
          <label for="dnc-app-sc" class="dnc-label">Link Source Code (ZIP / Repo)</label>
          <input type="url" id="dnc-app-sc" class="dnc-input" value="${esc(editItem?.tautan_source_code || "")}" placeholder="https://...">
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Batal</button>
      <button type="submit" form="dnc-form-app" id="dnc-btn-simpan-app" class="dnc-btn dnc-btn-primary">${editItem ? "Update" : "Simpan"}</button>`,
    onMount: () => {
      document.getElementById("dnc-form-app").addEventListener("submit", async ev => {
        ev.preventDefault();
        const btn = document.getElementById("dnc-btn-simpan-app");
        const fileEl = document.getElementById("dnc-app-file");
        const file = fileEl.files && fileEl.files[0] ? fileEl.files[0] : null;
        const payload = {
          judul: document.getElementById("dnc-app-judul").value.trim(),
          deskripsi: document.getElementById("dnc-app-desk").value.trim(),
          tautan_pratinjau: document.getElementById("dnc-app-link").value.trim(),
          tautan_source_code: document.getElementById("dnc-app-sc").value.trim()
        };

        await denganLoading(btn, "Mengunggah...", async () => {
          if (file) {
            payload.url_thumbnail = await uploadThumbnailApp(file);
          } else if (!editItem) {
            payload.url_thumbnail = "";
          }
          if (editItem) {
            await dbUpdate("galeri_aplikasi", editItem.id, payload);
            tampilkanToast("Data Aplikasi diperbarui.", "success");
          } else {
            await dbInsert("galeri_aplikasi", payload);
            tampilkanToast("App & Thumbnail berhasil diunggah.", "success");
          }
          tutupModal();
          stateMemori.sudahDimuat.m1 = false;
          await muatGaleri(true);
        });
      });
    }
  });
}

async function hapusApp(id) {
  const yakin = await bukaKonfirmasi({ judul: "Hapus Aplikasi?", pesan: "Data aplikasi ini akan dihapus dari Galeri.", teksOk: "Ya, Hapus" });
  if (!yakin) return;
  try {
    tampilkanOverlay("MENGHAPUS...");
    await dbDelete("galeri_aplikasi", id);
    stateMemori.sudahDimuat.m1 = false;
    await muatGaleri(true);
    tampilkanToast("Aplikasi berhasil dihapus.", "success");
  } catch (e) { tampilkanToast(terjemahkanError(e), "error"); }
  finally { sembunyikanOverlay(); }
}
// ===== AKHIR BLOK: DNC_M4_GALERI =====

// ===== BLOK: DNC_M5_KELOLA_AKSES =====
async function muatKelolaAkses(paksa = false) {
  if (!isAdminAktif()) return;
  if (!paksa && stateMemori.sudahDimuat.m5) { renderKelolaAkses(); return; }
  try {
    const [reqs, anns, users] = await Promise.all([
      dbSelect("pengajuan_ganti_email", { eq: { status: "menunggu" }, limit: 100 }),
      dbSelect("pengumuman", { limit: 100 }),
      dbSelect("pengguna", { orderBy: "nama_lengkap", ascending: true, limit: 500 })
    ]);
    stateMemori.emailRequests = reqs;
    stateMemori.pengumuman = anns;
    stateMemori.pengguna = users;
    stateMemori.sudahDimuat.m5 = true;
    renderKelolaAkses();
  } catch (e) {
    tampilkanToast(terjemahkanError(e), "error");
  }
}

function renderKelolaAkses() {
  // 1. Kotak Masuk Pengajuan Ganti Email
  const tbReq = document.getElementById("dnc-tbody-email-req");
  if (!stateMemori.emailRequests.length) {
    tbReq.innerHTML = `<tr><td colspan="5" class="dnc-tabel-kosong">Tidak ada pengajuan ganti email baru.</td></tr>`;
  } else {
    tbReq.innerHTML = stateMemori.emailRequests.map(req => `
      <tr>
        <td data-label="Tanggal">${esc(formatTanggal(req.dibuat_pada))}</td>
        <td data-label="Nama Member"><strong style="color:#fff;">${esc(req.nama_member)}</strong></td>
        <td data-label="Email Lama"><span class="dnc-email-old">${esc(req.email_lama)}</span></td>
        <td data-label="Email Baru"><span class="dnc-email-new">${esc(req.email_baru)}</span></td>
        <td data-label="Aksi" class="dnc-text-right">
          <div class="dnc-table-actions">
            <button type="button" class="dnc-tbl-btn ok" data-terima-email="${esc(req.id)}">
              <svg class="dnc-svg"><use href="#icon-check"></use></svg> Terima
            </button>
            <button type="button" class="dnc-tbl-btn danger" data-tolak-email="${esc(req.id)}">
              <svg class="dnc-svg"><use href="#icon-x"></use></svg> Tolak
            </button>
          </div>
        </td>
      </tr>`).join("");
  }

  // 2. Kelola Pengumuman Dashboard
  const tbAnn = document.getElementById("dnc-tbody-admin-ann");
  if (!stateMemori.pengumuman.length) {
    tbAnn.innerHTML = `<tr><td colspan="3" class="dnc-tabel-kosong">Belum ada pengumuman yang diposting.</td></tr>`;
  } else {
    tbAnn.innerHTML = stateMemori.pengumuman.map(ann => `
      <tr>
        <td data-label="Tanggal">${esc(formatTanggal(ann.dibuat_pada))}</td>
        <td data-label="Judul Pengumuman"><strong style="color:#fff;">${esc(ann.judul)}</strong></td>
        <td data-label="Aksi" class="dnc-text-right">
          <div class="dnc-table-actions">
            <button type="button" class="dnc-tbl-btn blue" data-edit-ann="${esc(ann.id)}">
              <svg class="dnc-svg"><use href="#icon-edit"></use></svg> Edit
            </button>
            <button type="button" class="dnc-tbl-btn danger" data-hapus-ann="${esc(ann.id)}">
              <svg class="dnc-svg"><use href="#icon-trash"></use></svg> Hapus
            </button>
          </div>
        </td>
      </tr>`).join("");
  }

  // 3. Manajemen Member
  const tbMem = document.getElementById("dnc-tbody-members");
  if (!stateMemori.pengguna.length) {
    tbMem.innerHTML = `<tr><td colspan="7" class="dnc-tabel-kosong">Belum ada data member terdaftar.</td></tr>`;
  } else {
    tbMem.innerHTML = stateMemori.pengguna.map((m, idx) => `
      <tr>
        <td data-label="No.">${idx + 1}</td>
        <td data-label="Nama Lengkap"><strong style="color:#fff;">${esc(m.nama_lengkap)}</strong></td>
        <td data-label="Nama Produk"><span class="dnc-produk-text">${esc(m.nama_produk || "-")}</span></td>
        <td data-label="No. Telepon">${esc(m.nomor_hp || "-")}</td>
        <td data-label="Email Terdaftar" class="dnc-mono">${esc(m.email)}</td>
        <td data-label="Status">
          <span class="dnc-status-pill ${m.status_aktif ? "aktif" : "nonaktif"}">
            ${m.status_aktif ? "Aktif" : "Dicabut"}
          </span>
        </td>
        <td data-label="Aksi" class="dnc-text-right">
          <div class="dnc-table-actions">
            <button type="button" class="dnc-tbl-btn blue" data-edit-member="${esc(m.id)}">
              <svg class="dnc-svg"><use href="#icon-edit"></use></svg> Edit
            </button>
            <button type="button" class="dnc-tbl-btn warn" data-toggle-member="${esc(m.id)}">
              ${m.status_aktif ? "Cabut" : "Aktifkan"}
            </button>
            ${m.role !== "administrator" ? `
              <button type="button" class="dnc-tbl-btn danger" data-hapus-member="${esc(m.id)}">
                <svg class="dnc-svg"><use href="#icon-trash"></use></svg> Hapus
              </button>` : ""}
          </div>
        </td>
      </tr>`).join("");
  }
}

// FITUR COPY SELURUH EMAIL TERDAFTAR (ROLE ADMIN)
function bukaModalCopyEmail() {
  const produkUnik = [...new Set(
    stateMemori.pengguna.map(u => (u.nama_produk || "").trim()).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  const ambilDaftar = (produkFilter, hanyaAktif) => {
    const unik = new Set();
    const hasil = [];
    stateMemori.pengguna.forEach(u => {
      if (hanyaAktif && !u.status_aktif) return;
      if (produkFilter !== "Semua" && (u.nama_produk || "") !== produkFilter) return;
      const em = String(u.email || "").trim().toLowerCase();
      if (em && em.includes("@") && !unik.has(em)) {
        unik.add(em);
        hasil.push(em);
      }
    });
    return hasil;
  };

  bukaModal({
    judul: "Copy Seluruh Email Terdaftar",
    isiHtml: `
      <div class="dnc-form" style="gap:14px;">
        <div class="dnc-field">
          <label for="dnc-copy-produk" class="dnc-label">Filter Nama Produk</label>
          <select id="dnc-copy-produk" class="dnc-select">
            <option value="Semua">Semua Produk</option>
            ${produkUnik.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join("")}
          </select>
        </div>
        <div class="dnc-field">
          <label for="dnc-copy-status" class="dnc-label">Filter Status Akun</label>
          <select id="dnc-copy-status" class="dnc-select">
            <option value="semua">Semua Akun Terdaftar</option>
            <option value="aktif">Hanya Akun Aktif</option>
          </select>
        </div>
        <div class="dnc-field">
          <label for="dnc-copy-sep" class="dnc-label">Format Pemisah</label>
          <select id="dnc-copy-sep" class="dnc-select">
            <option value="newline">Baris Baru (1 email per baris)</option>
            <option value="comma">Koma (, )</option>
          </select>
        </div>
        <div class="dnc-field">
          <label for="dnc-copy-preview" class="dnc-label">Pratinjau (<span id="dnc-copy-count">0</span> email unik)</label>
          <textarea id="dnc-copy-preview" class="dnc-textarea dnc-mono" rows="6" readonly></textarea>
        </div>
      </div>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Tutup</button>
      <button type="button" id="dnc-btn-eksekusi-copy" class="dnc-btn dnc-btn-indigo">
        <svg class="dnc-svg"><use href="#icon-copy"></use></svg> Salin Sekarang
      </button>`,
    onMount: () => {
      const selProd = document.getElementById("dnc-copy-produk");
      const selStat = document.getElementById("dnc-copy-status");
      const selSep = document.getElementById("dnc-copy-sep");
      const taPrev = document.getElementById("dnc-copy-preview");
      const countEl = document.getElementById("dnc-copy-count");

      const perbaruiPratinjau = () => {
        const list = ambilDaftar(selProd.value, selStat.value === "aktif");
        countEl.textContent = String(list.length);
        taPrev.value = list.join(selSep.value === "comma" ? ", " : "\n");
      };

      selProd.addEventListener("change", perbaruiPratinjau);
      selStat.addEventListener("change", perbaruiPratinjau);
      selSep.addEventListener("change", perbaruiPratinjau);
      perbaruiPratinjau();

      document.getElementById("dnc-btn-eksekusi-copy").addEventListener("click", async () => {
        const isi = taPrev.value.trim();
        const jml = Number(countEl.textContent || 0);
        if (!isi || jml === 0) return tampilkanToast("Tidak ada email yang dapat disalin.", "warning");
        try {
          await salinKeClipboard(isi);
          tampilkanToast(`Berhasil menyalin ${jml} email terdaftar!`, "success");
          tutupModal();
        } catch (e) {
          tampilkanToast(terjemahkanError(e), "error");
        }
      });
    }
  });
}

// FITUR SEARCH & FIND EMAIL MASSAL (AUDIT PENYUSUP VS DATABASE PENJUALAN)
function ekstrakEmailMassal(teksMentah) {
  const cocok = String(teksMentah || "").match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  const unik = new Set();
  const daftar = [];
  cocok.forEach(item => {
    const bersih = item.trim().toLowerCase();
    if (bersih && !unik.has(bersih)) {
      unik.add(bersih);
      daftar.push(bersih);
    }
  });
  return {
    daftar,
    totalMentah: cocok.length,
    jumlahDuplikat: Math.max(0, cocok.length - daftar.length)
  };
}

function bukaModalCekEmailMassal() {
  const produkUnik = [...new Set(
    stateMemori.pengguna.map(u => (u.nama_produk || "").trim()).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  let tabAktif = "penyusup";
  let hasilAudit = null;

  bukaModal({
    judul: "Search & Find Email Massal (Audit Member)",
    ukuran: "lg",
    isiHtml: `
      <form id="dnc-form-audit-email" class="dnc-form" style="gap:14px;">
        <div class="dnc-field">
          <label for="dnc-audit-input" class="dnc-label">Tempel Daftar Email Database Penjualan</label>
          <textarea id="dnc-audit-input" class="dnc-textarea dnc-mono" rows="5" placeholder="Paste daftar email dari Excel, Google Sheets, atau teks (pisah baris baru, koma, atau spasi)..."></textarea>
          <span class="dnc-muted" style="font-size:0.75rem;">Sistem otomatis menyaring alamat email valid dan mengabaikan duplikat maupun huruf besar/kecil.</span>
        </div>
        <div class="dnc-audit-filters">
          <div class="dnc-field">
            <label for="dnc-audit-produk" class="dnc-label">Bandingkan dengan Produk Member</label>
            <select id="dnc-audit-produk" class="dnc-select">
              <option value="Semua">Semua Produk di Portal</option>
              ${produkUnik.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join("")}
            </select>
          </div>
          <label class="dnc-audit-check">
            <input type="checkbox" id="dnc-audit-abaikan-admin" checked>
            <span>Abaikan akun Admin</span>
          </label>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="submit" id="dnc-btn-audit-cek" class="dnc-btn dnc-btn-primary" style="flex:1;">
            <svg class="dnc-svg"><use href="#icon-search"></use></svg> Cek &amp; Deteksi Sekarang
          </button>
          <button type="button" id="dnc-btn-audit-reset" class="dnc-btn dnc-btn-secondary">Bersihkan</button>
        </div>
      </form>
      <div id="dnc-audit-hasil" class="dnc-disembunyikan"></div>`,
    aksiHtml: `<button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Tutup</button>`,
    onMount: () => {
      const form = document.getElementById("dnc-form-audit-email");
      const inpTeks = document.getElementById("dnc-audit-input");
      const selProd = document.getElementById("dnc-audit-produk");
      const chkAdmin = document.getElementById("dnc-audit-abaikan-admin");
      const boxHasil = document.getElementById("dnc-audit-hasil");

      const hitungAudit = () => {
        const ekstrak = ekstrakEmailMassal(inpTeks.value);
        if (!ekstrak.daftar.length) return null;

        const produkFilter = selProd.value;
        const abaikanAdmin = chkAdmin.checked;
        const setPaste = new Set(ekstrak.daftar);

        const memberTarget = stateMemori.pengguna.filter(u => {
          if (abaikanAdmin && u.role === "administrator") return false;
          if (produkFilter !== "Semua" && (u.nama_produk || "") !== produkFilter) return false;
          return true;
        });

        const petaMember = new Map();
        memberTarget.forEach(m => {
          const em = String(m.email || "").trim().toLowerCase();
          if (em) petaMember.set(em, m);
        });

        const penyusup = memberTarget.filter(m => {
          const em = String(m.email || "").trim().toLowerCase();
          return em && !setPaste.has(em);
        });

        const cocok = [];
        const belum = [];
        ekstrak.daftar.forEach(em => {
          if (petaMember.has(em)) cocok.push({ email: em, member: petaMember.get(em) });
          else belum.push(em);
        });

        return { ekstrak, penyusup, cocok, belum, totalMemberDicek: memberTarget.length };
      };

      const renderHasilAudit = () => {
        if (!hasilAudit) {
          boxHasil.classList.add("dnc-disembunyikan");
          boxHasil.innerHTML = "";
          return;
        }
        const { ekstrak, penyusup, cocok, belum, totalMemberDicek } = hasilAudit;
        const infoTab = {
          penyusup: `Member ada di Portal (${totalMemberDicek} dicek), namun TIDAK ditemukan di database penjualan yang Anda paste.`,
          cocok: `Email dari paste penjualan yang sudah terdaftar resmi pada daftar Member Portal.`,
          belum: `Email ada di database penjualan yang Anda paste, namun BELUM terdaftar di daftar Member Portal.`
        };

        let listHtml = "";
        if (tabAktif === "penyusup") {
          listHtml = penyusup.length ? penyusup.map(m => `
            <div class="dnc-audit-row is-danger">
              <div class="dnc-audit-meta">
                <div class="dnc-audit-email dnc-mono">${esc(m.email)}</div>
                <div class="dnc-audit-sub">
                  <span>${esc(m.nama_lengkap || "-")}</span>
                  <span>&bull;</span>
                  <span class="dnc-produk-text">${esc(m.nama_produk || "-")}</span>
                  <span class="dnc-status-pill ${m.status_aktif ? "aktif" : "nonaktif"}">${m.status_aktif ? "Aktif" : "Dicabut"}</span>
                </div>
              </div>
              <div class="dnc-action-group">
                <button type="button" class="dnc-btn-edit-pill" data-audit-toggle="${esc(m.id)}">${m.status_aktif ? "Cabut" : "Aktifkan"}</button>
                ${m.role !== "administrator" ? `<button type="button" class="dnc-btn-del-pill" data-audit-hapus="${esc(m.id)}" title="Hapus Member" aria-label="Hapus Member"><svg class="dnc-svg"><use href="#icon-trash"></use></svg></button>` : ""}
              </div>
            </div>`).join("") : `<div class="dnc-empty-state" style="padding:16px;">Aman! Tidak ditemukan member penyusup pada cakupan ini.</div>`;
        } else if (tabAktif === "cocok") {
          listHtml = cocok.length ? cocok.map(({ email, member }) => `
            <div class="dnc-audit-row is-ok">
              <div class="dnc-audit-meta">
                <div class="dnc-audit-email dnc-mono">${esc(email)}</div>
                <div class="dnc-audit-sub">
                  <span>${esc(member.nama_lengkap || "-")}</span>
                  <span>&bull;</span>
                  <span class="dnc-produk-text">${esc(member.nama_produk || "-")}</span>
                  <span class="dnc-status-pill ${member.status_aktif ? "aktif" : "nonaktif"}">${member.status_aktif ? "Aktif" : "Dicabut"}</span>
                </div>
              </div>
            </div>`).join("") : `<div class="dnc-empty-state" style="padding:16px;">Tidak ada email paste yang cocok dengan daftar member.</div>`;
        } else {
          listHtml = belum.length ? belum.map(em => `
            <div class="dnc-audit-row is-warn">
              <div class="dnc-audit-meta">
                <div class="dnc-audit-email dnc-mono">${esc(em)}</div>
                <div class="dnc-audit-sub"><span>Belum terdaftar di daftar Member Portal</span></div>
              </div>
            </div>`).join("") : `<div class="dnc-empty-state" style="padding:16px;">Seluruh email yang Anda paste sudah terdaftar di Portal.</div>`;
        }

        boxHasil.classList.remove("dnc-disembunyikan");
        boxHasil.innerHTML = `
          <hr class="dnc-profile-divider">
          <div class="dnc-muted" style="font-size:0.78rem;">
            Terdeteksi <strong style="color:#fff;">${ekstrak.daftar.length}</strong> email unik dari paste${ekstrak.jumlahDuplikat ? ` (${ekstrak.jumlahDuplikat} duplikat diabaikan)` : ""} &bull; dibandingkan dengan <strong style="color:#fff;">${totalMemberDicek}</strong> akun Portal.
          </div>
          <div class="dnc-audit-summary">
            <div class="dnc-audit-stat is-danger">
              <div class="dnc-audit-stat-val">${penyusup.length}</div>
              <div class="dnc-audit-stat-lbl">Potensi Penyusup</div>
            </div>
            <div class="dnc-audit-stat is-ok">
              <div class="dnc-audit-stat-val">${cocok.length}</div>
              <div class="dnc-audit-stat-lbl">Terdaftar / Cocok</div>
            </div>
            <div class="dnc-audit-stat is-warn">
              <div class="dnc-audit-stat-val">${belum.length}</div>
              <div class="dnc-audit-stat-lbl">Belum Terdaftar</div>
            </div>
          </div>
          <div class="dnc-audit-tabs">
            <button type="button" class="dnc-audit-tab is-danger ${tabAktif === "penyusup" ? "active" : ""}" data-audit-tab="penyusup">Potensi Penyusup (${penyusup.length})</button>
            <button type="button" class="dnc-audit-tab is-ok ${tabAktif === "cocok" ? "active" : ""}" data-audit-tab="cocok">Terdaftar (${cocok.length})</button>
            <button type="button" class="dnc-audit-tab is-warn ${tabAktif === "belum" ? "active" : ""}" data-audit-tab="belum">Belum Terdaftar (${belum.length})</button>
          </div>
          <div class="dnc-audit-bar">
            <span class="dnc-muted" style="font-size:0.75rem;flex:1;">${esc(infoTab[tabAktif])}</span>
            <button type="button" id="dnc-btn-audit-copy" class="dnc-btn dnc-btn-indigo dnc-btn-sm">
              <svg class="dnc-svg"><use href="#icon-copy"></use></svg> Copy Email Tab Ini
            </button>
          </div>
          <div id="dnc-audit-list" class="dnc-audit-list">${listHtml}</div>`;
      };

      const jalankanCek = (autoPilihTab = false) => {
        hasilAudit = hitungAudit();
        if (!hasilAudit) {
          tampilkanToast("Tidak ditemukan alamat email valid pada teks yang Anda paste.", "warning");
          renderHasilAudit();
          return;
        }
        if (autoPilihTab) {
          if (hasilAudit.penyusup.length > 0) tabAktif = "penyusup";
          else if (hasilAudit.belum.length > 0) tabAktif = "belum";
          else tabAktif = "cocok";
        }
        renderHasilAudit();
      };

      form.addEventListener("submit", ev => {
        ev.preventDefault();
        jalankanCek(true);
      });

      selProd.addEventListener("change", () => { if (hasilAudit) jalankanCek(false); });
      chkAdmin.addEventListener("change", () => { if (hasilAudit) jalankanCek(false); });

      document.getElementById("dnc-btn-audit-reset").addEventListener("click", () => {
        inpTeks.value = "";
        hasilAudit = null;
        renderHasilAudit();
        inpTeks.focus();
      });

      boxHasil.addEventListener("click", async e => {
        const btnTab = e.target.closest("[data-audit-tab]");
        if (btnTab) {
          tabAktif = btnTab.dataset.auditTab;
          renderHasilAudit();
          return;
        }

        if (e.target.closest("#dnc-btn-audit-copy") && hasilAudit) {
          const listEmail = tabAktif === "penyusup"
            ? hasilAudit.penyusup.map(m => String(m.email || "").trim().toLowerCase())
            : (tabAktif === "cocok" ? hasilAudit.cocok.map(c => c.email) : hasilAudit.belum);
          if (!listEmail.length) return tampilkanToast("Tidak ada email pada tab ini untuk disalin.", "warning");
          try {
            await salinKeClipboard(listEmail.join("\n"));
            tampilkanToast(`Berhasil menyalin ${listEmail.length} email!`, "success");
          } catch (err) {
            tampilkanToast(terjemahkanError(err), "error");
          }
          return;
        }

        const btnToggle = e.target.closest("[data-audit-toggle]");
        if (btnToggle) {
          await toggleStatusMember(btnToggle.dataset.auditToggle);
          hasilAudit = hitungAudit();
          renderHasilAudit();
          return;
        }

        const btnHapus = e.target.closest("[data-audit-hapus]");
        if (btnHapus) {
          await hapusMember(btnHapus.dataset.auditHapus);
          hasilAudit = hitungAudit();
          renderHasilAudit();
        }
      });
    }
  });
}

async function prosesPengajuanEmail(id, setujui) {
  const req = stateMemori.emailRequests.find(r => r.id === id);
  if (!req) return;
  const yakin = await bukaKonfirmasi({
    judul: setujui ? "Terima Pengajuan Email?" : "Tolak Pengajuan?",
    pesan: setujui
      ? `Email ${req.nama_member} akan diperbarui menjadi ${req.email_baru}.`
      : `Pengajuan ganti email oleh ${req.nama_member} akan ditolak.`,
    teksOk: setujui ? "Ya, Terima" : "Ya, Tolak"
  });
  if (!yakin) return;

  tampilkanOverlay("MEMPROSES...");
  try {
    if (setujui) {
      await dbUpdate("pengguna", req.pengguna_id, { email: req.email_baru.trim().toLowerCase() });
      await dbUpdate("pengajuan_ganti_email", req.id, { status: "disetujui" });
      tampilkanToast("Email member berhasil diperbarui.", "success");
    } else {
      await dbUpdate("pengajuan_ganti_email", req.id, { status: "ditolak" });
      tampilkanToast("Pengajuan ditolak.", "info");
    }
    await muatKelolaAkses(true);
  } catch (e) { tampilkanToast(terjemahkanError(e), "error"); }
  finally { sembunyikanOverlay(); }
}

function bukaModalPengumuman(editItem = null) {
  bukaModal({
    judul: editItem ? "Edit Pengumuman" : "Buat Pengumuman",
    isiHtml: `
      <form id="dnc-form-ann" class="dnc-form">
        <div class="dnc-field">
          <label for="dnc-ann-judul" class="dnc-label">Judul Pengumuman</label>
          <input type="text" id="dnc-ann-judul" class="dnc-input" value="${esc(editItem?.judul || "")}" placeholder="Judul Pengumuman..." required>
        </div>
        <div class="dnc-field">
          <label for="dnc-ann-isi" class="dnc-label">Isi Pengumuman</label>
          <textarea id="dnc-ann-isi" class="dnc-textarea" rows="4" placeholder="Isi detail pengumuman di sini..." required>${esc(editItem?.isi || "")}</textarea>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Batal</button>
      <button type="submit" form="dnc-form-ann" id="dnc-btn-simpan-ann" class="dnc-btn dnc-btn-teal">${editItem ? "Update" : "Posting"}</button>`,
    onMount: () => {
      document.getElementById("dnc-form-ann").addEventListener("submit", async ev => {
        ev.preventDefault();
        const btn = document.getElementById("dnc-btn-simpan-ann");
        const payload = {
          judul: document.getElementById("dnc-ann-judul").value.trim(),
          isi: document.getElementById("dnc-ann-isi").value.trim()
        };
        await denganLoading(btn, "Memposting...", async () => {
          if (editItem) {
            await dbUpdate("pengumuman", editItem.id, payload);
            tampilkanToast("Pengumuman diperbarui.", "success");
          } else {
            await dbInsert("pengumuman", { ...payload, dibuat_oleh: stateMemori.userAktif?.id || null });
            tampilkanToast("Pengumuman diposting.", "success");
          }
          tutupModal();
          stateMemori.sudahDimuat.m1 = false;
          await muatKelolaAkses(true);
        });
      });
    }
  });
}

async function hapusPengumuman(id) {
  const yakin = await bukaKonfirmasi({ judul: "Hapus Pengumuman?", pesan: "Tindakan ini tidak dapat dibatalkan.", teksOk: "Ya, Hapus" });
  if (!yakin) return;
  try {
    tampilkanOverlay("MENGHAPUS...");
    await dbDelete("pengumuman", id);
    stateMemori.sudahDimuat.m1 = false;
    await muatKelolaAkses(true);
    tampilkanToast("Pengumuman dihapus.", "success");
  } catch (e) { tampilkanToast(terjemahkanError(e), "error"); }
  finally { sembunyikanOverlay(); }
}

function bukaModalMember(editItem = null) {
  bukaModal({
    judul: editItem ? "Edit Data Member" : "Tambah Member Baru",
    isiHtml: `
      <form id="dnc-form-member" class="dnc-form">
        <div class="dnc-field">
          <label for="dnc-mem-nama" class="dnc-label">Nama Lengkap</label>
          <input type="text" id="dnc-mem-nama" class="dnc-input" value="${esc(editItem?.nama_lengkap || "")}" placeholder="Nama Lengkap" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-mem-hp" class="dnc-label">Nomor Telepon / WA</label>
          <input type="text" id="dnc-mem-hp" class="dnc-input" value="${esc(editItem?.nomor_hp || "")}" placeholder="08xxxxxxxxxx">
        </div>
        <div class="dnc-field">
          <label for="dnc-mem-email" class="dnc-label">Alamat Email</label>
          <input type="email" id="dnc-mem-email" class="dnc-input" value="${esc(editItem?.email || "")}" placeholder="Alamat Email" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-mem-produk" class="dnc-label">Nama Produk</label>
          <input type="text" id="dnc-mem-produk" class="dnc-input" value="${esc(editItem?.nama_produk || "")}" placeholder="cth: Web App GAS Builder" required>
        </div>
        <div class="dnc-field">
          <label for="dnc-mem-sandi" class="dnc-label">${editItem ? "Reset Sandi (Kosongkan jika tidak diganti)" : "Kata Sandi Awal (Default: digitalnetcare)"}</label>
          <div class="dnc-input-wrap">
            <input type="password" id="dnc-mem-sandi" class="dnc-input has-toggle" placeholder="${editItem ? "Sandi baru..." : "digitalnetcare"}">
            <button type="button" id="dnc-toggle-mem-sandi" class="dnc-pass-toggle" aria-label="Intip sandi">
              <svg class="dnc-svg"><use href="#icon-eye"></use></svg>
            </button>
          </div>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" data-tutup-modal>Batal</button>
      <button type="submit" form="dnc-form-member" id="dnc-btn-simpan-member" class="dnc-btn dnc-btn-yellow">${editItem ? "Update" : "Simpan"}</button>`,
    onMount: () => {
      document.getElementById("dnc-toggle-mem-sandi").addEventListener("click", function () {
        togglePassword("dnc-mem-sandi", this);
      });
      document.getElementById("dnc-form-member").addEventListener("submit", async ev => {
        ev.preventDefault();
        const btn = document.getElementById("dnc-btn-simpan-member");
        const sandiBaru = document.getElementById("dnc-mem-sandi").value.trim();
        const payload = {
          nama_lengkap: document.getElementById("dnc-mem-nama").value.trim(),
          nomor_hp: document.getElementById("dnc-mem-hp").value.trim(),
          email: document.getElementById("dnc-mem-email").value.trim().toLowerCase(),
          nama_produk: document.getElementById("dnc-mem-produk").value.trim()
        };
        await denganLoading(btn, "Menyimpan...", async () => {
          if (editItem) {
            if (sandiBaru) payload.sandi_hash = await hashTeks(sandiBaru);
            await dbUpdate("pengguna", editItem.id, payload);
            tampilkanToast("Data & Akses berhasil diperbarui.", "success");
          } else {
            payload.id = buatUuid();
            payload.role = "member";
            payload.status_aktif = true;
            payload.sandi_hash = await hashTeks(sandiBaru || "digitalnetcare");
            await dbInsert("pengguna", payload);
            tampilkanToast("Member berhasil didaftarkan.", "success");
          }
          tutupModal();
          await muatKelolaAkses(true);
        });
      });
    }
  });
}

async function toggleStatusMember(id) {
  const m = stateMemori.pengguna.find(u => u.id === id);
  if (!m) return;
  const targetAktif = !m.status_aktif;
  const yakin = await bukaKonfirmasi({
    judul: targetAktif ? "Aktifkan Akses?" : "Cabut Akses?",
    pesan: targetAktif ? `${m.nama_lengkap} dapat masuk kembali ke Portal.` : "Member ini tidak akan bisa masuk lagi.",
    teksOk: targetAktif ? "Ya, Aktifkan" : "Ya, Cabut"
  });
  if (!yakin) return;
  try {
    tampilkanOverlay("MEMPROSES...");
    await dbUpdate("pengguna", m.id, { status_aktif: targetAktif });
    await muatKelolaAkses(true);
    tampilkanToast(targetAktif ? "Akses diaktifkan." : "Akses dicabut.", "success");
  } catch (e) { tampilkanToast(terjemahkanError(e), "error"); }
  finally { sembunyikanOverlay(); }
}

async function hapusMember(id) {
  const m = stateMemori.pengguna.find(u => u.id === id);
  if (!m) return;
  const yakin = await bukaKonfirmasi({
    judul: "Hapus Member Permanen?",
    pesan: `Data ${m.nama_lengkap} (${m.email}) akan dihapus.`,
    teksOk: "Ya, Hapus"
  });
  if (!yakin) return;
  try {
    tampilkanOverlay("MENGHAPUS...");
    await dbDelete("pengguna", id);
    await muatKelolaAkses(true);
    tampilkanToast("Member berhasil dihapus.", "success");
  } catch (e) { tampilkanToast(terjemahkanError(e), "error"); }
  finally { sembunyikanOverlay(); }
}
// ===== AKHIR BLOK: DNC_M5_KELOLA_AKSES =====

// ===== BLOK: DNC_M6_PROFIL =====
async function bukaModalProfil() {
  const u = stateMemori.userAktif;
  if (!u) return;
  tutupSheetLainnya();

  const isMember = !isAdminAktif();
  let adaPending = null;
  try {
    const cek = await dbSelect("pengajuan_ganti_email", {
      eq: { pengguna_id: u.id, status: "menunggu" },
      limit: 1
    });
    if (cek.length) adaPending = cek[0];
  } catch (_) {}

  bukaModal({
    judul: "Profil Saya",
    isiHtml: `
      <div class="dnc-profile-row">
        <div>
          <p class="dnc-profile-label">Nama Lengkap</p>
          <p class="dnc-profile-val">${esc(u.nama_lengkap || "-")}</p>
        </div>
        ${isMember ? `<button type="button" id="dnc-prof-edit-nama" class="dnc-tbl-btn blue" title="Edit Nama"><svg class="dnc-svg"><use href="#icon-edit"></use></svg></button>` : ""}
      </div>

      <div class="dnc-profile-row">
        <div>
          <p class="dnc-profile-label">No. Handphone</p>
          <p class="dnc-profile-val">${esc(u.nomor_hp || "-")}</p>
        </div>
        ${isMember ? `<button type="button" id="dnc-prof-edit-hp" class="dnc-tbl-btn blue" title="Edit No HP"><svg class="dnc-svg"><use href="#icon-edit"></use></svg></button>` : ""}
      </div>

      <div class="dnc-profile-row">
        <div>
          <p class="dnc-profile-label">Email Terdaftar</p>
          <p class="dnc-profile-val">${esc(u.email || "-")}</p>
        </div>
      </div>

      <button type="button" id="dnc-prof-ganti-sandi" class="dnc-btn dnc-btn-secondary dnc-btn-block" style="margin-top:6px;">
        <svg class="dnc-svg"><use href="#icon-lock"></use></svg> Ganti Kata Sandi
      </button>

      <hr class="dnc-profile-divider">

      <div>
        <h4 style="font-size:0.9rem;font-weight:600;color:#60a5fa;margin-bottom:10px;">Ajukan Ganti Email</h4>
        ${adaPending ? `
          <div class="dnc-preview-box" style="margin-top:0;">
            Pengajuan ke <strong>${esc(adaPending.email_baru)}</strong> sedang menunggu persetujuan admin.
          </div>` : `
          <form id="dnc-form-req-email" class="dnc-form" style="gap:10px;">
            <input type="email" id="dnc-req-email-baru" class="dnc-input" placeholder="Ketik email baru..." required>
            <p class="dnc-muted" style="font-size:0.72rem;font-style:italic;">Mohon tunggu 1 x 24 jam, jika belum bisa silahkan hubungi admin.</p>
            <button type="submit" id="dnc-btn-req-email" class="dnc-btn dnc-btn-primary dnc-btn-block">Kirim Pengajuan</button>
          </form>`}
      </div>`,
    aksiHtml: "",
    onMount: () => {
      document.getElementById("dnc-prof-edit-nama")?.addEventListener("click", () => {
        bukaModalEditFieldProfil("nama_lengkap", "Nama Lengkap", u.nama_lengkap || "");
      });
      document.getElementById("dnc-prof-edit-hp")?.addEventListener("click", () => {
        bukaModalEditFieldProfil("nomor_hp", "Nomor Handphone", u.nomor_hp || "");
      });
      document.getElementById("dnc-prof-ganti-sandi")?.addEventListener("click", bukaModalGantiSandi);
      document.getElementById("dnc-form-req-email")?.addEventListener("submit", kirimPengajuanEmail);
    }
  });
}

function bukaModalEditFieldProfil(kolom, label, nilaiAwal) {
  bukaModal({
    judul: `Ganti ${label}`,
    isiHtml: `
      <form id="dnc-form-prof-field" class="dnc-form">
        <div class="dnc-field">
          <label for="dnc-prof-inp" class="dnc-label">${esc(label)}</label>
          <input type="text" id="dnc-prof-inp" class="dnc-input" value="${esc(nilaiAwal)}" required>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" id="dnc-back-profil">Batal</button>
      <button type="submit" form="dnc-form-prof-field" id="dnc-btn-simpan-prof" class="dnc-btn dnc-btn-primary">Simpan</button>`,
    onMount: () => {
      document.getElementById("dnc-back-profil").addEventListener("click", bukaModalProfil);
      document.getElementById("dnc-form-prof-field").addEventListener("submit", async ev => {
        ev.preventDefault();
        const nilai = document.getElementById("dnc-prof-inp").value.trim();
        if (!nilai) return;
        const btn = document.getElementById("dnc-btn-simpan-prof");
        await denganLoading(btn, "Menyimpan...", async () => {
          await dbUpdate("pengguna", stateMemori.userAktif.id, { [kolom]: nilai });
          stateMemori.userAktif[kolom] = nilai;
          sinkronkanUiPengguna();
          tampilkanToast("Profil berhasil diperbarui.", "success");
          await bukaModalProfil();
        });
      });
    }
  });
}

function bukaModalGantiSandi() {
  const adm = isAdminAktif();
  bukaModal({
    judul: "Ganti Kata Sandi",
    isiHtml: `
      <form id="dnc-form-ganti-sandi" class="dnc-form">
        ${!adm ? `
          <div class="dnc-field">
            <label for="dnc-sandi-lama" class="dnc-label">Kata Sandi Lama</label>
            <div class="dnc-input-wrap">
              <input type="password" id="dnc-sandi-lama" class="dnc-input has-toggle" required>
              <button type="button" class="dnc-pass-toggle" data-toggle-pass="dnc-sandi-lama">
                <svg class="dnc-svg"><use href="#icon-eye"></use></svg>
              </button>
            </div>
          </div>` : ""}
        <div class="dnc-field">
          <label for="dnc-sandi-baru" class="dnc-label">Kata Sandi Baru (Min. 6 karakter)</label>
          <div class="dnc-input-wrap">
            <input type="password" id="dnc-sandi-baru" class="dnc-input has-toggle" minlength="6" required>
            <button type="button" class="dnc-pass-toggle" data-toggle-pass="dnc-sandi-baru">
              <svg class="dnc-svg"><use href="#icon-eye"></use></svg>
            </button>
          </div>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-secondary" id="dnc-back-profil-sandi">Batal</button>
      <button type="submit" form="dnc-form-ganti-sandi" id="dnc-btn-simpan-sandi" class="dnc-btn dnc-btn-primary">Update</button>`,
    onMount: () => {
      document.getElementById("dnc-back-profil-sandi").addEventListener("click", bukaModalProfil);
      document.querySelectorAll("[data-toggle-pass]").forEach(b => {
        b.addEventListener("click", () => togglePassword(b.dataset.togglePass, b));
      });
      document.getElementById("dnc-form-ganti-sandi").addEventListener("submit", async ev => {
        ev.preventDefault();
        const baru = document.getElementById("dnc-sandi-baru").value;
        const lama = document.getElementById("dnc-sandi-lama")?.value || "";
        const btn = document.getElementById("dnc-btn-simpan-sandi");

        await denganLoading(btn, "Memperbarui...", async () => {
          const hashBaru = await hashTeks(baru);
          if (IS_PREVIEW) {
            if (!adm) {
              const hashLama = await hashTeks(lama);
              if (stateMemori.userAktif.sandi_hash !== hashLama) throw new Error("Kata sandi lama salah.");
            }
            await dbUpdate("pengguna", stateMemori.userAktif.id, { sandi_hash: hashBaru });
            stateMemori.userAktif.sandi_hash = hashBaru;
          } else if (adm) {
            const sb = await ambilSupabase();
            const { error } = await sb.auth.updateUser({ password: baru });
            if (error) throw error;
          } else {
            const hashLama = await hashTeks(lama);
            const rows = await dbSelect("pengguna", { eq: { id: stateMemori.userAktif.id }, limit: 1 });
            if (!rows.length || rows[0].sandi_hash !== hashLama) throw new Error("Kata sandi lama salah.");
            await dbUpdate("pengguna", stateMemori.userAktif.id, { sandi_hash: hashBaru });
            stateMemori.userAktif.sandi_hash = hashBaru;
          }
          tutupModal();
          tampilkanToast("Kata sandi berhasil diubah.", "success");
        });
      });
    }
  });
}

async function kirimPengajuanEmail(e) {
  e.preventDefault();
  const u = stateMemori.userAktif;
  const emailBaru = document.getElementById("dnc-req-email-baru").value.trim().toLowerCase();
  const btn = document.getElementById("dnc-btn-req-email");
  if (!emailBaru || emailBaru === teks(u.email)) {
    return tampilkanToast("Masukkan email baru yang berbeda dari email saat ini.", "warning");
  }

  await denganLoading(btn, "Mengirim...", async () => {
    const cekPending = await dbSelect("pengajuan_ganti_email", {
      eq: { pengguna_id: u.id, status: "menunggu" },
      limit: 1
    });
    if (cekPending.length > 0) throw new Error("Anda masih memiliki pengajuan yang menunggu persetujuan.");
    const cekTerpakai = await dbSelect("pengguna", { eq: { email: emailBaru }, limit: 1 });
    if (cekTerpakai.length > 0) throw new Error("Email baru tersebut sudah terdaftar pada akun lain.");

    await dbInsert("pengajuan_ganti_email", {
      pengguna_id: u.id,
      nama_member: u.nama_lengkap,
      email_lama: u.email,
      email_baru: emailBaru,
      status: "menunggu"
    });
    tutupModal();
    tampilkanToast("Pengajuan ganti email dikirim.", "success");
  });
}
// ===== AKHIR BLOK: DNC_M6_PROFIL =====

// ===== BLOK: DNC_BOOT =====
function pindahMenu(kodeMenu) {
  if (kodeMenu === "m5" && !isAdminAktif()) {
    tampilkanToast("Menu ini khusus Administrator.", "warning");
    return;
  }
  stateMemori.menuAktif = kodeMenu;
  tutupSheetLainnya();

  document.querySelectorAll(".dnc-section").forEach(sec => {
    sec.classList.toggle("active", sec.id === `dnc-sec-${kodeMenu}`);
  });
  document.querySelectorAll("[data-menu]").forEach(el => {
    el.classList.toggle("active", el.dataset.menu === kodeMenu);
  });

  if (kodeMenu !== "m3") {
    const fLms = document.querySelector("#dnc-list-media .dnc-lms-frame");
    if (fLms) fLms.src = "";
  }
  if (kodeMenu === "m1") muatDashboard();
  else if (kodeMenu === "m2") muatTools();
  else if (kodeMenu === "m3") muatMedia();
  else if (kodeMenu === "m4") muatGaleri();
  else if (kodeMenu === "m5") muatKelolaAkses();
}

function pasangEventListener() {
  // Login & Auth
  document.getElementById("dnc-login-form").addEventListener("submit", prosesLogin);
  document.getElementById("dnc-toggle-login-pass").addEventListener("click", function () {
    togglePassword("dnc-login-pass", this);
  });
  document.getElementById("dnc-btn-lupa-sandi").addEventListener("click", bukaModalLupaSandi);

  // Navigasi, Bell, Profil & Logout
  document.getElementById("dnc-brand-home").addEventListener("click", () => pindahMenu("m1"));
  document.getElementById("dnc-btn-bell").addEventListener("click", () => {
    pindahMenu("m1");
    document.getElementById("dnc-list-pengumuman")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.querySelectorAll("[data-menu]").forEach(btn => {
    btn.addEventListener("click", () => pindahMenu(btn.dataset.menu));
  });
  document.getElementById("dnc-nav-profil").addEventListener("click", bukaModalProfil);
  document.getElementById("dnc-hp-profil-btn").addEventListener("click", bukaModalProfil);
  document.getElementById("dnc-sheet-profil").addEventListener("click", bukaModalProfil);

  document.getElementById("dnc-btn-logout-desktop").addEventListener("click", prosesLogout);
  document.getElementById("dnc-btn-logout-hp").addEventListener("click", prosesLogout);
  document.getElementById("dnc-sheet-logout").addEventListener("click", prosesLogout);

  document.getElementById("dnc-tab-lainnya").addEventListener("click", bukaSheetLainnya);
  document.getElementById("dnc-sheet-tutup").addEventListener("click", tutupSheetLainnya);
  document.getElementById("dnc-sheet-lainnya").addEventListener("click", e => {
    if (e.target.id === "dnc-sheet-lainnya") tutupSheetLainnya();
  });

  // Modal & Media Viewer
  document.getElementById("dnc-modal-tutup").addEventListener("click", tutupModal);
  document.getElementById("dnc-modal").addEventListener("click", e => {
    if (e.target.id === "dnc-modal") tutupModal();
  });
  document.getElementById("dnc-btn-close-viewer").addEventListener("click", tutupMediaViewer);

  // M1 Dashboard
  document.getElementById("dnc-btn-refresh-m1").addEventListener("click", () => muatDashboard(true));

  // M2 Tools
  document.getElementById("dnc-btn-kelola-kat-tool").addEventListener("click", bukaModalKelolaKategoriTool);
  document.getElementById("dnc-btn-add-tool").addEventListener("click", () => bukaModalTool());
  document.getElementById("dnc-list-tools").addEventListener("click", e => {
    const btnEdit = e.target.closest("[data-edit-tool]");
    const btnHapus = e.target.closest("[data-hapus-tool]");
    if (btnEdit) {
      const item = stateMemori.tools.find(t => t.id === btnEdit.dataset.editTool);
      if (item) bukaModalTool(item);
    } else if (btnHapus) {
      hapusTool(btnHapus.dataset.hapusTool);
    }
  });

  // M3 Media Pembelajaran
  document.getElementById("dnc-btn-kelola-sub-media").addEventListener("click", () => bukaModalKelolaSubMedia());
  document.getElementById("dnc-btn-add-media").addEventListener("click", () => bukaModalMedia());
  document.getElementById("dnc-list-media").addEventListener("click", e => {
    const btnKat = e.target.closest("[data-toggle-kat-media]");
    if (btnKat) {
      const kat = btnKat.dataset.toggleKatMedia;
      const lms = stateMemori.mediaLmsState;
      lms.kategoriTerbuka = lms.kategoriTerbuka === kat ? null : kat;
      renderMedia();
      return;
    }
    const btnSub = e.target.closest("[data-buka-sub-kat]");
    if (btnSub) {
      bukaSubKategoriMedia(btnSub.dataset.bukaSubKat, btnSub.dataset.bukaSubNama);
      return;
    }
    if (e.target.closest("[data-lms-back]")) {
      stateMemori.mediaLmsState.mode = "daftar";
      renderMedia();
      return;
    }
    const btnDone = e.target.closest("[data-lms-done]");
    if (btnDone) { prosesTandaiSelesaiMedia(btnDone); return; }
    if (e.target.closest("[data-lms-prev]")) { navigasiLmsMedia(-1); return; }
    if (e.target.closest("[data-lms-next]")) { navigasiLmsMedia(1); return; }

    const btnSubToggle = e.target.closest("[data-lms-sub-toggle]");
    if (btnSubToggle) {
      const key = btnSubToggle.dataset.lmsSubToggle;
      const st = stateMemori.mediaLmsState.subTerbuka;
      st[key] = !st[key];
      renderMedia();
      return;
    }
    const btnPilih = e.target.closest("[data-lms-pilih]");
    if (btnPilih) {
      const item = stateMemori.media.find(m => m.id === btnPilih.dataset.lmsPilih);
      if (item) {
        const sub = normalisasiSubKategoriMedia(item.sub_kategori);
        stateMemori.mediaLmsState.mediaIdAktif = item.id;
        stateMemori.mediaLmsState.subKategoriAktif = sub;
        stateMemori.mediaLmsState.subTerbuka[teks(sub)] = true;
        renderMedia();
      }
      return;
    }

    const btnBuka = e.target.closest("[data-buka-media]");
    const btnEdit = e.target.closest("[data-edit-media]");
    const btnHapus = e.target.closest("[data-hapus-media]");
    if (btnBuka) {
      const item = stateMemori.media.find(m => m.id === btnBuka.dataset.bukaMedia);
      if (item) bukaMediaViewer(item.tautan, item.judul);
    } else if (btnEdit) {
      const item = stateMemori.media.find(m => m.id === btnEdit.dataset.editMedia);
      if (item) bukaModalMedia(item);
    } else if (btnHapus) {
      hapusMedia(btnHapus.dataset.hapusMedia);
    }
  });

  // M4 Galeri Apps
  document.getElementById("dnc-btn-add-app").addEventListener("click", () => bukaModalApp());
  document.getElementById("dnc-list-apps").addEventListener("click", e => {
    const btn = e.target.closest("[data-detail-app]");
    if (btn) bukaDetailApp(btn.dataset.detailApp);
  });

  // M5 Kelola Akses
  document.getElementById("dnc-btn-add-ann").addEventListener("click", () => bukaModalPengumuman());
  document.getElementById("dnc-btn-add-member").addEventListener("click", () => bukaModalMember());
  document.getElementById("dnc-btn-copy-emails").addEventListener("click", bukaModalCopyEmail);
  document.getElementById("dnc-btn-cek-email-massal").addEventListener("click", bukaModalCekEmailMassal);

  document.getElementById("dnc-tbody-email-req").addEventListener("click", e => {
    const ok = e.target.closest("[data-terima-email]");
    const no = e.target.closest("[data-tolak-email]");
    if (ok) prosesPengajuanEmail(ok.dataset.terimaEmail, true);
    else if (no) prosesPengajuanEmail(no.dataset.tolakEmail, false);
  });
  document.getElementById("dnc-tbody-admin-ann").addEventListener("click", e => {
    const ed = e.target.closest("[data-edit-ann]");
    const del = e.target.closest("[data-hapus-ann]");
    if (ed) {
      const item = stateMemori.pengumuman.find(a => a.id === ed.dataset.editAnn);
      if (item) bukaModalPengumuman(item);
    } else if (del) {
      hapusPengumuman(del.dataset.hapusAnn);
    }
  });
  document.getElementById("dnc-tbody-members").addEventListener("click", e => {
    const ed = e.target.closest("[data-edit-member]");
    const tg = e.target.closest("[data-toggle-member]");
    const del = e.target.closest("[data-hapus-member]");
    if (ed) {
      const m = stateMemori.pengguna.find(u => u.id === ed.dataset.editMember);
      if (m) bukaModalMember(m);
    } else if (tg) {
      toggleStatusMember(tg.dataset.toggleMember);
    } else if (del) {
      hapusMember(del.dataset.hapusMember);
    }
  });
}

async function bootAplikasi() {
  inisialisasiPwa();
  renderUiPreviewJikaAktif();
  pasangEventListener();
  await cekSesiAdminAwal();
}

document.addEventListener("DOMContentLoaded", bootAplikasi);
// ===== AKHIR BLOK: DNC_BOOT =====
