/* =====================================================================
   GALAKSI CINTA 3D
   ---------------------------------------------------------------------
   Bagian yang PALING SERING kamu ubah ada di "1. PENGATURAN" di bawah.
   Bagian lain boleh dibiarkan kalau kamu masih pemula.
   ===================================================================== */


/* =====================================================================
   1. PENGATURAN  (ubah teks, foto, dan pesan di sini)
   ===================================================================== */
const PENGATURAN = {
  // Teks di layar pembuka
  judulIntro: "A little love for you, Abayn Danadyaksya",
  subjudulIntro: "big love from Arunala",
  tombolIntro: "You Ready?",

  // Kalimat yang berputar mengelilingi galaksi
  kata: [
    "I LOVE YOU",
    "MY FAVORITE PERSON",
    "MY FAVORITE MAN",
    "MI AMOR",
    "SAYANGKU",
    "HABIBI",
    "MY DARLING",
    "MY LOVE",
    "MY HOME",
  ],

  // Foto kenangan yang melayang. Klik fotonya → muncul kartu pesan.
  // Simpan foto di folder "foto". Menulis "byan.jpg" saja sudah cukup,
  // script otomatis mencarinya di folder "foto/" (dan juga ekstensi lain
  // seperti .jpeg / .png / .JPG kalau .jpg tidak ketemu).
  // Kalau fotonya tetap tidak ketemu, akan muncul gambar hati sebagai pengganti
  // dan alasannya tertulis di Console browser (tekan F12).
  kenangan: [
    {
      foto: "byan.jpg",
      judul: "My first love",
      pesan: "Aku bahagia banget bisa di pertemukan sama kamu kak, ngga pernah sekalipun aku nyesel karena kamunjadi bagian dari cerita hidupku. aku bersyukur semesta memilih mempertemukan aku sama orang sebaik kamu kak. kalau bisa mengulang semuanya, aku ga akan pernah merasa keberatan untuk mengenal dan jatuh cinta sama kamu sekali lagi.",
    },
    {
      foto: "keonhyeon.jpg",
      judul: "Meet you",
      pesan: "Aku selalu bersyukur bisa dipertemukan dengan kamu.",
    },
    {
      foto: "foto/anhkeonho.jpg",
      judul: "Sayangku",
      pesan: "Aku mau terus jatuh cinta dengan orang yang sama, dan orang itu kamu.",
    },
    {
      foto: "keonhyeon2.jpg",
      judul: "Kita",
      pesan: "Aku gaperlu dunia yang sempurna, selama kamu ada didalamnya.",
    },
    {
      foto: "konyon.jpg",
      judul: "Aku selalu sayang kamu kak",
      pesan: "Aku emang gak pandai dalam bermain kata, tapi yang pasti aku selalu merasa jatuh cinta setiap sama kamu. Kamu adalah rumah tempat hatiku pulang.",
    },
  ],

  // Warna (format kode warna hex)
  warnaTengah: "#ff6ec7",   // warna galaksi di dekat pusat
  warnaLuar: "#6a1b7a",     // warna galaksi di pinggir
  warnaTeks: "#ff8fd0",     // warna tulisan yang berputar
  warnaHati3D: "#ff2d6f",   // warna hati-hati kecil 3D
};


/* =====================================================================
   2. PERSIAPAN SCENE (panggung 3D), KAMERA, RENDERER
   ===================================================================== */
const wadah = document.getElementById("kanvas");
const layarHP = window.innerWidth < window.innerHeight;   // true kalau layar tegak (HP)

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.012);

const kamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
kamera.position.set(0, 4, 80);   // posisi awal: jauh, nanti bergerak mendekat

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
wadah.appendChild(renderer.domElement);

// Kontrol supaya galaksi bisa diputar dengan mouse / jari
const kontrol = new THREE.OrbitControls(kamera, renderer.domElement);
kontrol.enableDamping = true;
kontrol.dampingFactor = 0.06;
kontrol.enablePan = false;
kontrol.minDistance = 8;
kontrol.maxDistance = 60;
kontrol.target.set(0, 2.5, 0);
kontrol.autoRotate = true;
kontrol.autoRotateSpeed = 0.4;
kontrol.enabled = false;   // dimatikan dulu sampai animasi pembuka selesai

// Lampu (dibutuhkan oleh hati-hati 3D)
scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const lampuPink = new THREE.PointLight(0xff4f9a, 2.2, 60);
lampuPink.position.set(0, 6, 0);
scene.add(lampuPink);


/* =====================================================================
   3. FUNGSI BANTUAN
   ===================================================================== */

// Membuat gambar titik bulat yang bercahaya (dipakai semua partikel)
function buatTeksturTitik() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.85)");
  g.addColorStop(0.6, "rgba(255,255,255,0.2)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const teksturTitik = buatTeksturTitik();

// Material untuk partikel
function materialPartikel(ukuran) {
  return new THREE.PointsMaterial({
    size: ukuran,
    map: teksturTitik,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

// Animasi "ledakan": partikel mulai dari posisi acak lalu terbang ke posisi akhirnya
const daftarPembentukan = [];   // semua kumpulan partikel yang sedang terbentuk

function daftarkanPembentukan(geometri, posisiAkhir, jarakAwal, tunda, durasi) {
  const jumlah = posisiAkhir.length / 3;
  const posisiAwal = new Float32Array(posisiAkhir.length);
  for (let i = 0; i < jumlah; i++) {
    // arah acak di permukaan bola
    const u = Math.random() * 2 - 1;
    const t = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = jarakAwal * (0.4 + Math.random() * 0.6);
    posisiAwal[i * 3] = s * Math.cos(t) * r;
    posisiAwal[i * 3 + 1] = u * r;
    posisiAwal[i * 3 + 2] = s * Math.sin(t) * r;
  }
  geometri.setAttribute("position", new THREE.BufferAttribute(posisiAwal.slice(), 3));
  daftarPembentukan.push({ geometri, posisiAwal, posisiAkhir, tunda, durasi, selesai: false });
}

function perbaruiPembentukan(detik) {
  daftarPembentukan.forEach((p) => {
    if (p.selesai) return;
    let t = (detik - p.tunda) / p.durasi;
    t = Math.min(Math.max(t, 0), 1);
    const e = 1 - Math.pow(1 - t, 3);   // gerakan melambat di akhir (easeOutCubic)
    const arr = p.geometri.attributes.position.array;
    for (let i = 0; i < arr.length; i++) {
      arr[i] = p.posisiAwal[i] + (p.posisiAkhir[i] - p.posisiAwal[i]) * e;
    }
    p.geometri.attributes.position.needsUpdate = true;
    if (t >= 1) p.selesai = true;
  });
}


/* =====================================================================
   4. BINTANG LATAR BELAKANG
   ===================================================================== */
(function buatBintang() {
  const jumlah = 3000;
  const pos = new Float32Array(jumlah * 3);
  const warna = new Float32Array(jumlah * 3);
  const c = new THREE.Color();
  for (let i = 0; i < jumlah; i++) {
    const r = 120 + Math.random() * 200;
    const u = Math.random() * 2 - 1;
    const t = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    pos[i * 3] = s * Math.cos(t) * r;
    pos[i * 3 + 1] = u * r;
    pos[i * 3 + 2] = s * Math.sin(t) * r;
    c.setHSL(0.9 + Math.random() * 0.1, 0.6, 0.6 + Math.random() * 0.4);
    warna.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(warna, 3));
  const mat = materialPartikel(1.2);
  mat.fog = false;
  scene.add(new THREE.Points(geo, mat));
})();


/* =====================================================================
   5. GALAKSI SPIRAL
   ===================================================================== */
const galaksi = (function buatGalaksi() {
  const jumlah = layarHP ? 22000 : 32000;
  const jumlahLengan = 3;
  const jariJari = 17;
  const pos = new Float32Array(jumlah * 3);
  const warna = new Float32Array(jumlah * 3);
  const cTengah = new THREE.Color(PENGATURAN.warnaTengah);
  const cLuar = new THREE.Color(PENGATURAN.warnaLuar);
  const c = new THREE.Color();

  for (let i = 0; i < jumlah; i++) {
    const r = 1.3 + Math.pow(Math.random(), 1.4) * jariJari;
    const sudutLengan = ((i % jumlahLengan) / jumlahLengan) * Math.PI * 2;
    const pelintir = r * 0.42;
    const acak = () => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.35 * r;

    pos[i * 3] = Math.cos(sudutLengan + pelintir) * r + acak();
    pos[i * 3 + 1] = acak() * 0.25;
    pos[i * 3 + 2] = Math.sin(sudutLengan + pelintir) * r + acak();

    c.copy(cTengah).lerp(cLuar, r / jariJari);
    if (Math.random() < 0.04) c.set(0xffffff);   // sedikit bintang putih berkilau
    warna.set([c.r, c.g, c.b], i * 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("color", new THREE.BufferAttribute(warna, 3));
  daftarkanPembentukan(geo, pos, 90, 0, 3.2);
  const titik = new THREE.Points(geo, materialPartikel(0.13));
  scene.add(titik);
  return titik;
})();


/* =====================================================================
   6. LUBANG HITAM + PIRINGAN BERCAHAYA DI TENGAH
   ===================================================================== */
const lubangHitam = new THREE.Mesh(
  new THREE.SphereGeometry(0.85, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0x000000 })
);
scene.add(lubangHitam);

const piringan = (function buatPiringan() {
  const jumlah = 7000;
  const pos = new Float32Array(jumlah * 3);
  const warna = new Float32Array(jumlah * 3);
  const c = new THREE.Color();
  for (let i = 0; i < jumlah; i++) {
    const r = 0.95 + Math.pow(Math.random(), 2) * 2.6;
    const sudut = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(sudut) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 0.08;
    pos[i * 3 + 2] = Math.sin(sudut) * r;
    c.set(0xffffff).lerp(new THREE.Color(0xff3d9a), (r - 0.95) / 2.6);
    warna.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("color", new THREE.BufferAttribute(warna, 3));
  daftarkanPembentukan(geo, pos, 60, 0.6, 2.8);
  const titik = new THREE.Points(geo, materialPartikel(0.09));
  scene.add(titik);
  return titik;
})();


/* =====================================================================
   7. HATI BESAR DARI PARTIKEL + "TANGKAI" CAHAYA
   ===================================================================== */
const grupHati = new THREE.Group();
grupHati.position.set(0, 8, 0);
scene.add(grupHati);

(function buatHatiPartikel() {
  const jumlah = layarHP ? 6000 : 9000;
  const pos = new Float32Array(jumlah * 3);
  const warna = new Float32Array(jumlah * 3);
  const c = new THREE.Color();
  const skala = 0.2;

  for (let i = 0; i < jumlah; i++) {
    const t = Math.random() * Math.PI * 2;
    // 65% di garis tepi (supaya bentuk hati jelas), sisanya mengisi bagian dalam
    const isi = Math.random() < 0.65 ? 1 - Math.random() * 0.07 : Math.sqrt(Math.random());
    // Rumus bentuk hati
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pos[i * 3] = x * skala * isi;
    pos[i * 3 + 1] = y * skala * isi;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 0.9 * (1.2 - isi);

    c.set(0xff4fa3).lerp(new THREE.Color(0xffffff), Math.random() * 0.45);
    warna.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("color", new THREE.BufferAttribute(warna, 3));
  daftarkanPembentukan(geo, pos, 50, 1.6, 2.6);
  grupHati.add(new THREE.Points(geo, materialPartikel(0.1)));
})();

(function buatTangkai() {
  const jumlah = 900;
  const pos = new Float32Array(jumlah * 3);
  const warna = new Float32Array(jumlah * 3);
  const c = new THREE.Color(0xff6ec7);
  for (let i = 0; i < jumlah; i++) {
    const y = Math.random() * 5.2;
    const lebar = 0.12 + (1 - y / 5.2) * 0.25;
    pos[i * 3] = (Math.random() - 0.5) * lebar;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = (Math.random() - 0.5) * lebar;
    warna.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("color", new THREE.BufferAttribute(warna, 3));
  daftarkanPembentukan(geo, pos, 40, 1.4, 2.4);
  scene.add(new THREE.Points(geo, materialPartikel(0.07)));
})();


/* =====================================================================
   8. TULISAN YANG BERPUTAR MENGELILINGI GALAKSI
   ---------------------------------------------------------------------
   PERBAIKAN: posisi dihitung dari WAKTU (sudut awal + waktu × kecepatan),
   bukan ditambah sedikit-sedikit tiap frame. Semua tulisan dalam satu
   "jalur" punya kecepatan SAMA dan sudut awal merata, jadi jaraknya
   tetap rapi, tidak menumpuk walau diputar berjam-jam.
   Tulisan juga selalu menghadap kamera (hanya berputar ke kiri-kanan),
   jadi tidak ada lagi tulisan yang tiba-tiba "terbalik".
   ===================================================================== */
const daftarTeks = [];

// Dua jalur putar tulisan
const JALUR_TEKS = [
  { radius: 6.5, tinggi: 0.7, kecepatan: 0.10, geser: 0 },
  { radius: 13.0, tinggi: 1.2, kecepatan: 0.07, geser: 0.5 },   // geser = selang-seling setengah langkah
];

function buatTeks(kalimat) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  const font = "italic 700 64px Poppins, sans-serif";
  ctx.font = font;
  const lebar = Math.ceil(ctx.measureText(kalimat).width) + 40;
  c.width = lebar;
  c.height = 100;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = PENGATURAN.warnaTeks;
  ctx.shadowBlur = 18;
  ctx.fillStyle = PENGATURAN.warnaTeks;
  ctx.fillText(kalimat, lebar / 2, 52);

  const tekstur = new THREE.CanvasTexture(c);
  tekstur.anisotropy = 4;
  const tinggi = 0.55;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry((lebar / 100) * tinggi, tinggi),
    new THREE.MeshBasicMaterial({
      map: tekstur,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  return mesh;
}

function buatSemuaTeks() {
  const n = PENGATURAN.kata.length;
  JALUR_TEKS.forEach((jalur, j) => {
    PENGATURAN.kata.forEach((kalimat, i) => {
      const mesh = buatTeks(kalimat);
      mesh.userData = {
        radius: jalur.radius,
        tinggi: jalur.tinggi,
        kecepatan: jalur.kecepatan,
        sudut0: ((i + jalur.geser) / n) * Math.PI * 2,   // merata di lingkaran
        fase: (i / n) * Math.PI * 2,                      // fase naik-turun halus
      };
      mesh.visible = false;
      scene.add(mesh);
      daftarTeks.push(mesh);
    });
  });
}

function perbaruiTeks(waktu) {
  daftarTeks.forEach((m) => {
    const d = m.userData;
    const sudut = d.sudut0 + waktu * d.kecepatan;
    m.position.set(
      Math.cos(sudut) * d.radius,
      d.tinggi + Math.sin(waktu * 0.8 + d.fase) * 0.12,
      Math.sin(sudut) * d.radius
    );
    // Hadapkan ke kamera (hanya poros Y), lalu miringkan sedikit
    m.lookAt(kamera.position.x, m.position.y, kamera.position.z);
    m.rotateX(-0.25);
  });
}


/* =====================================================================
   9. HATI-HATI KECIL 3D YANG MELAYANG
   ---------------------------------------------------------------------
   PERBAIKAN: hati dibagi ke 3 jalur. Tiap jalur kecepatannya sama dan
   sudut awalnya merata, jadi tidak akan saling menumpuk seiring waktu.
   ===================================================================== */
const daftarHati3D = [];

const JALUR_HATI = [
  { radius: 4.8, jumlah: 5, kecepatan: 0.12, tinggi: 1.2 },
  { radius: 11.5, jumlah: 5, kecepatan: 0.08, tinggi: 2.4 },
  { radius: 16.0, jumlah: 6, kecepatan: 0.05, tinggi: 1.6 },
];

(function buatHati3D() {
  // Bentuk hati 2D
  const bentuk = new THREE.Shape();
  bentuk.moveTo(0, 0.25);
  bentuk.bezierCurveTo(0, 0.25, -0.05, 0, -0.25, 0);
  bentuk.bezierCurveTo(-0.55, 0, -0.55, 0.35, -0.55, 0.35);
  bentuk.bezierCurveTo(-0.55, 0.55, -0.35, 0.77, 0, 0.95);
  bentuk.bezierCurveTo(0.35, 0.77, 0.55, 0.55, 0.55, 0.35);
  bentuk.bezierCurveTo(0.55, 0.35, 0.55, 0, 0.25, 0);
  bentuk.bezierCurveTo(0.1, 0, 0, 0.25, 0, 0.25);

  // Dijadikan 3D (ditebalkan)
  const heartGeo = new THREE.ExtrudeGeometry(bentuk, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 4,
  });
  heartGeo.center();
  heartGeo.rotateZ(Math.PI);   // dibalik supaya ujung lancipnya di bawah

  const heartMat = new THREE.MeshStandardMaterial({
    color: PENGATURAN.warnaHati3D,
    emissive: 0xc4004a,
    emissiveIntensity: 0.6,
    roughness: 0.3,
    metalness: 0.1,
  });

  JALUR_HATI.forEach((jalur, j) => {
    for (let i = 0; i < jalur.jumlah; i++) {
      const heartMesh = new THREE.Mesh(heartGeo, heartMat);
      heartMesh.userData = {
        radius: jalur.radius,
        kecepatan: jalur.kecepatan,
        tinggi: jalur.tinggi,
        sudut0: (i / jalur.jumlah) * Math.PI * 2 + j * 0.7,
        fase: Math.random() * Math.PI * 2,
        putar: Math.random() * Math.PI,
      };
      const s = 0.5 + Math.random() * 0.7;
      heartMesh.scale.set(s, s, s);
      heartMesh.visible = false;
      scene.add(heartMesh);
      daftarHati3D.push(heartMesh);
    }
  });
})();

function perbaruiHati3D(waktu) {
  daftarHati3D.forEach((h) => {
    const d = h.userData;
    const sudut = d.sudut0 + waktu * d.kecepatan;
    h.position.x = Math.cos(sudut) * d.radius;
    h.position.z = Math.sin(sudut) * d.radius;
    h.position.y = d.tinggi + Math.sin(waktu * 0.9 + d.fase) * 0.4;
    h.rotation.y = waktu * 0.8 + d.putar;
  });
}


/* =====================================================================
   10. FOTO KENANGAN (bisa diklik)
   ---------------------------------------------------------------------
   PERBAIKAN FOTO: di script lama, dua foto pertama ditulis "byan.jpg" dan
   "keonhyeon.jpg" TANPA folder "foto/", padahal tiga lainnya pakai "foto/".
   Browser mencari file itu di folder yang salah → gagal → muncul hati 💗.
   Sekarang script mencoba beberapa kemungkinan lokasi & ekstensi otomatis,
   dan menulis di Console kalau semuanya gagal.
   ===================================================================== */
const lapisanFoto = document.getElementById("lapisan-foto");
const daftarFoto = [];

// Susun daftar kemungkinan alamat file
function kandidatFoto(jalur) {
  const bersih = jalur.trim();
  const adaFolder = bersih.includes("/");
  const nama = bersih.split("/").pop();
  const dasar = nama.replace(/\.[^.]+$/, "");
  const ekstensi = [nama.slice(dasar.length), ".jpg", ".jpeg", ".png", ".webp", ".JPG", ".JPEG", ".PNG"];
  const folder = ["foto/", ""];
  if (adaFolder) folder.unshift(bersih.slice(0, bersih.length - nama.length));
  const hasil = [];
  folder.forEach((f) => ekstensi.forEach((e) => {
    const alamat = f + dasar + e;
    if (!hasil.includes(alamat)) hasil.push(alamat);
  }));
  return hasil;
}

// Coba satu per satu sampai ada yang berhasil dimuat
function muatFoto(data, el) {
  const daftar = kandidatFoto(data.foto);
  let urutan = 0;
  const coba = () => {
    if (urutan >= daftar.length) {
      data.gagal = true;
      el.insertAdjacentHTML("afterbegin", '<div class="cadangan">💗</div>');
      console.warn("Foto tidak ditemukan. Sudah dicoba:", daftar);
      return;
    }
    const alamat = daftar[urutan++];
    const uji = new Image();
    uji.onload = () => {
      data.foto = alamat;   // simpan alamat yang benar (dipakai juga oleh kartu pesan)
      data.gagal = false;
      el.style.backgroundImage = `url("${alamat}")`;
      el.style.backgroundSize = "cover";
      el.style.backgroundPosition = "center";
    };
    uji.onerror = coba;
    uji.src = alamat;
  };
  coba();
}

PENGATURAN.kenangan.forEach((data, i) => {
  const el = document.createElement("div");
  el.className = "foto-melayang";

  muatFoto(data, el);

  el.insertAdjacentHTML("beforeend", '<div class="lencana">❤</div>');
  el.addEventListener("click", () => bukaKartu(data));
  lapisanFoto.appendChild(el);

  const n = PENGATURAN.kenangan.length;
  daftarFoto.push({
    el,
    titik: new THREE.Vector3(),
    radius: 9.5,                              // satu jalur, di antara dua jalur tulisan
    sudut0: (i / n) * Math.PI * 2,            // merata, jaraknya tetap
    tinggi: 1.8 + (i % 2) * 1.6,              // selang-seling tinggi
    fase: i * 1.3,
  });
});

const KECEPATAN_FOTO = 0.09;   // radian per detik (sama untuk semua foto)

const _proyeksi = new THREE.Vector3();
let fotoAktif = false;

function perbaruiFoto(waktu) {
  if (!fotoAktif) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  daftarFoto.forEach((f) => {
    const sudut = f.sudut0 + waktu * KECEPATAN_FOTO;
    f.titik.set(
      Math.cos(sudut) * f.radius,
      f.tinggi + Math.sin(waktu * 1.2 + f.fase) * 0.3,
      Math.sin(sudut) * f.radius
    );
    _proyeksi.copy(f.titik).project(kamera);   // ubah posisi 3D → posisi di layar
    if (_proyeksi.z > 1) {
      f.el.style.display = "none";
      return;
    }
    const x = (_proyeksi.x * 0.5 + 0.5) * w;
    const y = (-_proyeksi.y * 0.5 + 0.5) * h;
    const jarak = kamera.position.distanceTo(f.titik);
    const skala = Math.min(Math.max(16 / jarak, 0.45), 1.5);
    f.el.style.display = "block";
    f.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${skala})`;
    f.el.style.zIndex = String(Math.round(1000 - jarak * 10));
  });
}


/* =====================================================================
   11. KARTU PESAN
   ===================================================================== */
const modal = document.getElementById("modal");

function bukaKartu(data) {
  const foto = document.getElementById("modal-foto");
  foto.src = data.gagal ? buatGambarCadangan() : data.foto;
  document.getElementById("modal-judul").textContent = data.judul;
  document.getElementById("modal-pesan").textContent = data.pesan;
  modal.classList.add("buka");
  kontrol.autoRotate = false;
}

function tutupKartu() {
  modal.classList.remove("buka");
  kontrol.autoRotate = true;
}

document.getElementById("tombol-kembali").addEventListener("click", tutupKartu);
modal.addEventListener("click", (e) => { if (e.target === modal) tutupKartu(); });

// Gambar pengganti kalau foto belum ada
function buatGambarCadangan() {
  const c = document.createElement("canvas");
  c.width = 400;
  c.height = 300;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 400, 300);
  g.addColorStop(0, "#5a1630");
  g.addColorStop(1, "#1c060f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 400, 300);
  ctx.font = "120px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("💗", 200, 155);
  return c.toDataURL();
}


/* =====================================================================
   12. LAYAR PEMBUKA → MASUK KE GALAKSI
   ===================================================================== */
document.getElementById("judul-intro").textContent = PENGATURAN.judulIntro;
document.getElementById("subjudul-intro").textContent = PENGATURAN.subjudulIntro;
document.getElementById("tombol-masuk").textContent = PENGATURAN.tombolIntro;

const musik = document.getElementById("musik");
const tombolMusik = document.getElementById("tombol-musik");
let waktuMulai = null;   // kapan tombol "masuk" diklik

document.getElementById("tombol-masuk").addEventListener("click", () => {
  document.getElementById("intro").classList.add("hilang");
  waktuMulai = jam.getElapsedTime();

  // Putar musik (kalau file musik.mp3 ada)
  musik.volume = 0.7;
  musik.play().then(() => { tombolMusik.style.display = "block"; }).catch(() => {});
});

tombolMusik.addEventListener("click", () => {
  if (musik.paused) {
    musik.play();
    tombolMusik.classList.remove("mati");
  } else {
    musik.pause();
    tombolMusik.classList.add("mati");
  }
});

// Posisi akhir kamera (di HP sedikit lebih jauh supaya semua terlihat)
const posisiAkhirKamera = layarHP ? new THREE.Vector3(0, 12, 34) : new THREE.Vector3(0, 9, 22);
const posisiAwalKamera = kamera.position.clone();


/* =====================================================================
   13. PUTARAN ANIMASI (dijalankan ±60 kali per detik)
   ---------------------------------------------------------------------
   PERBAIKAN: semua gerakan memakai waktu (detik), bukan hitungan frame,
   jadi kecepatannya sama di layar 60Hz maupun 120Hz dan tidak "melenceng".
   ===================================================================== */
const jam = new THREE.Clock();

function animasi() {
  requestAnimationFrame(animasi);
  const sekarang = jam.getElapsedTime();

  if (waktuMulai !== null) {
    const detik = sekarang - waktuMulai;   // detik sejak tombol diklik

    // Partikel terbang membentuk galaksi & hati
    perbaruiPembentukan(detik);

    // Kamera bergerak mendekat selama 4 detik pertama
    if (detik < 4.2) {
      const t = Math.min(detik / 4, 1);
      const e = 1 - Math.pow(1 - t, 3);
      kamera.position.lerpVectors(posisiAwalKamera, posisiAkhirKamera, e);
      kamera.lookAt(kontrol.target);
    } else if (!kontrol.enabled) {
      kontrol.enabled = true;
      document.getElementById("petunjuk").classList.add("tampil");
    }

    // Munculkan tulisan, hati 3D, dan foto setelah galaksi terbentuk
    if (detik > 3 && !fotoAktif) {
      daftarTeks.forEach((m) => (m.visible = true));
      daftarHati3D.forEach((h) => (h.visible = true));
      fotoAktif = true;
    }

    perbaruiTeks(sekarang);
    perbaruiHati3D(sekarang);
    perbaruiFoto(sekarang);
  }

  // Galaksi & piringan berputar pelan (berdasarkan waktu)
  galaksi.rotation.y = -sekarang * 0.072;
  piringan.rotation.y = -sekarang * 0.6;

  // Hati besar berdetak dan selalu menghadap kamera
  const detak = 1 + Math.pow(Math.max(Math.sin(sekarang * 3), 0), 8) * 0.08;
  grupHati.scale.set(detak, detak, detak);
  grupHati.rotation.y = Math.atan2(kamera.position.x, kamera.position.z);

  if (kontrol.enabled) kontrol.update();
  renderer.render(scene, kamera);
}


/* =====================================================================
   14. MENYESUAIKAN SAAT UKURAN LAYAR BERUBAH
   ===================================================================== */
window.addEventListener("resize", () => {
  kamera.aspect = window.innerWidth / window.innerHeight;
  kamera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});


/* =====================================================================
   MULAI!  (tunggu font selesai dimuat supaya tulisan rapi)
   ===================================================================== */
const tungguFont = document.fonts
  ? document.fonts.load("italic 700 64px Poppins").catch(() => {})
  : Promise.resolve();

tungguFont.then(() => {
  buatSemuaTeks();
  animasi();
});