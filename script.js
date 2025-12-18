// =====================================================
// === AMBIL DATA ABSENSI DARI FIREBASE ===
// =====================================================
import { collection, getDocs } 
  from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Pastikan db sudah ada dari inisialisasi Firebase-mu
let dataAbsensi = [];

async function ambilDataAbsensi() {
  try {
    const snapshot = await getDocs(collection(db, "absensi"));
    dataAbsensi = snapshot.docs.map((doc) => {
      const data = doc.data();

      // 🔹 Pastikan nama & status selalu ada dan bersih
      const nama = (data.nama || data.Nama || data.user || "").trim();

      // 🔹 Ambil semua kemungkinan status atau buat otomatis dari jam masuk
      let status =
        data.status ||
        data.Status ||
        data.absen?.status ||
        data.keterangan ||
        "";

      // 🔹 Ambil jam masuk dari berbagai kemungkinan field
      let jamMasukRaw =
        data.jamMasuk ||
        data.jammasuk ||
        data.checkIn ||
        data.checkin ||
        "";

      // 🔹 Normalisasi format jamMasuk jadi “HH:MM”
      if (jamMasukRaw && typeof jamMasukRaw === "string") {
        jamMasukRaw = jamMasukRaw.replace(".", ":").substring(0, 5);
      }

      // 🔹 Jika status kosong tapi ada jam masuk, tentukan otomatis
      if (!status && jamMasukRaw) {
        const [jam, menit] = jamMasukRaw.split(":").map(Number);
        const totalMenit = jam * 60 + menit;
        if (totalMenit > 480) status = "Telat";
        else status = "Tepat Waktu";
      }

      // 🔹 Normalisasi status
      status = status.toString().trim().toLowerCase();
      if (status.includes("tepat")) status = "Tepat Waktu";
      else if (status.includes("telat")) status = "Telat";
      else if (status.includes("izin")) status = "Izin";
      else if (status.includes("sakit")) status = "Sakit";
      else if (status.includes("hadir")) status = "Tepat Waktu";
      else status = "Tidak Hadir";

      return { nama, status, jamMasuk: jamMasukRaw };
    });

    console.log("✅ Data absensi dari Firebase:", dataAbsensi);
    prosesDataAbsensi(); // jalankan fungsi utama kamu
  } catch (err) {
    console.error("❌ Gagal ambil data absensi:", err);
  }
}

ambilDataAbsensi();


// =====================================================
// === KODE ASLIMU (TANPA DIUBAH STRUKTUR) ===
// =====================================================
function prosesDataAbsensi() {
  // =====================================================
  // === BATAS WAKTU ABSENSI SAMPAI JAM 12:00 ===
  // =====================================================
  function batasiAbsensiSampaiJam12(data) {
    const BATAS_JAM = 12 * 60; // menit = 12:00
    return data.map((absen) => {
      let status = absen.status;
      const jamMasuk = absen.jamMasuk || "";

      if (jamMasuk) {
        // 🔹 pastikan format jamMasuk valid sebelum parsing
        const jamStr = jamMasuk.replace(".", ":").substring(0, 5);
        const [jam, menit] = jamStr.split(":").map(Number);
        const totalMenit = jam * 60 + (menit || 0);

        // Jika lewat jam 12.00 → status otomatis "Tidak Hadir"
        if (totalMenit > BATAS_JAM) {
          status = "Tidak Hadir";
        }
      }

      return { ...absen, status };
    });
  }

  // Jalankan fungsi pembatasan jam sebelum dihitung
  dataAbsensi = batasiAbsensiSampaiJam12(dataAbsensi);

  // Pastikan data valid
  dataAbsensi = dataAbsensi.filter(a => a.nama && a.status);

  // === Hitung Kehadiran ===
  const hitungKehadiran = {};
  dataAbsensi.forEach((absen) => {
    if (absen.status === "Tepat Waktu") {
      hitungKehadiran[absen.nama] =
        (hitungKehadiran[absen.nama] || 0) + 1;
    }
  });

  // === Pegawai paling tepat waktu ===
  const pegawaiPalingTepatWaktu = Object.entries(hitungKehadiran)
    .sort((a, b) => b[1] - a[1])[0];

  if (pegawaiPalingT && document.getElementById("palingTepatWaktu")) {
    document.getElementById("palingTepatWaktu").textContent =
      `${pegawaiPalingTepatWaktu[0]} — ${pegawaiPalingTepatWaktu[1]}x Tepat Waktu`;
  }

  // === Statistik status lain ===
  const statistikStatus = { Telat: {}, Izin: {}, Sakit: {} };
  dataAbsensi.forEach((absen) => {
    if (statistikStatus[absen.status]) {
      statistikStatus[absen.status][absen.nama] =
        (statistikStatus[absen.status][absen.nama] || 0) + 1;
    }
  });

  function ambilTerbanyak(obj) {
    const hasil = Object.entries(obj).sort((a, b) => b[1] - a[1])[0];
    return hasil ? `${hasil[0]} — ${hasil[1]}x` : "Tidak ada data";
  }

  if (document.getElementById("seringTelat")) {
    document.getElementById("seringTelat").textContent =
      ambilTerbanyak(statistikStatus.Telat);
  }
  if (document.getElementById("seringIzin")) {
    document.getElementById("seringIzin").textContent =
      ambilTerbanyak(statistikStatus.Izin);
  }
  if (document.getElementById("seringSakit")) {
    document.getElementById("seringSakit").textContent =
      ambilTerbanyak(statistikStatus.Sakit);
  }

  // === Top 3 ===
  function ambilTopTiga(obj) {
    return Object.entries(obj)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([nama, jumlah]) => `${nama} — ${jumlah}x`)
      .join(", ");
  }

  if (document.getElementById("palingRajin")) {
    const top3Rajin = ambilTopTiga(hitungKehadiran);
    document.getElementById("palingRajin").textContent =
      top3Rajin || "Tidak ada data";
  }
  if (document.getElementById("seringTelat")) {
    const top3Telat = ambilTopTiga(statistikStatus.Telat);
    document.getElementById("seringTelat").textContent =
      top3Telat || "Tidak ada data";
  }
  if (document.getElementById("seringIzin")) {
    const top3Izin = ambilTopTiga(statistikStatus.Izin);
    document.getElementById("seringIzin").textContent =
      top3Izin || "Tidak ada data";
  }
  if (document.getElementById("seringSakit")) {
    const top3Sakit = ambilTopTiga(statistikStatus.Sakit);
    document.getElementById("seringSakit").textContent =
      top3Sakit || "Tidak ada data";
  }
}
