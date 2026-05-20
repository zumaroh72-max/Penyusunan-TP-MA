import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes
app.post("/api/generate", async (req, res) => {
  try {
    const { cp, namaGuru, mapel, fase } = req.body;

    if (!cp) {
      return res.status(400).json({ error: "Capaian Pembelajaran (CP) is required" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Gunakan teks Capaian Pembelajaran (CP) berikut serta informasi dasar yang diberikan untuk membuat Tujuan Pembelajaran (TP) yang terperinci, satu draf Modul Ajar (MA) yang lengkap sesuai standar Kurikulum Merdeka TERBARU (Keputusan Kepala BSKAP Nomor 046 Tahun 2025), materi ajar yang mendalam, serta rancangan slide presentasi (minimal 5 slide).

PENGARAHAN KUALITAS KONTEN (ANTI-NORMATIF & SANGAT MENDALAM):
1. **Lengkap & Komprehensif**: Jangan gunakan placeholder seperti "...", "dan seterusnya", atau ringkasan paragraf tunggal yang normatif. Tuliskan penjelasan utuh yang siap digunakan di kelas nyata.
2. **Karakter dan Kompetensi (Regulasi 046/2025)**: Jabarkan dimensi karakter dan sasaran kompetensi lulusan secara spesifik sesuai regulasi terbaru, bukan sekadar menyebutkan kata kunci "kreatif" atau "mandiri". Jelaskan perilaku konkret yang diharapkan muncul dalam kegiatan.
3. **Materi Ajar (Sangat Mendalam)**: Tulis buku saku materi ajar yang kaya akan konten ilmiah, historis/kontekstual, formula/algoritma (jika relevan), studi kasus nyata, dan analisis kritis. Berikan minimal 3 bab/bagian materi dengan isi teks yang panjang, padat informasi, dan edukatif.
4. **Strategi Diferensiasi & Elemen Kunci**: Jelaskan secara lugas dan taktis bagaimana cara menangani kelompok peserta didik berkemampuan lambat, sedang, dan cepat. Sertakan diferensiasi konten, proses, maupun produk.
5. **Kegiatan Pembelajaran Konkret**: Pada Pendahuluan, Inti, dan Penutup, jabarkan langkah per langkah secara terperinci (termasuk narasi dialog inspiratif guru, bentuk pertanyaan scaffolding, tahapan penyelidikan siswa, serta detail alokasi waktu per segmen).
6. **Latihan Soal HOTS (High-Order Thinking Skills)**: Sediakan minimal 3 soal latihan berbasis studi kasus analisis atau pemecahan masalah kompleks, lengkap dengan kunci jawaban dan pembahasan analitis langkah-demi-langkah.
7. **Slide Presentasi Berdensitas Tinggi**: Slide tidak boleh hanya berisi jargon instan. Tulis poin-poin penting yang padat argumen, data, atau logika visual, disertai dengan panduan 'Catatan Guru' yang sangat aplikatif untuk memandu presentasi di kelas secara profesional.

INFORMASI DASAR:
- Nama Guru: ${namaGuru || "Tidak disebutkan"}
- Mata Pelajaran: ${mapel || "Sesuai CP"}
- Fase: ${fase || "E"}

CP: ${cp}

Berikan output dalam format JSON yang sangat terstruktur sebagai berikut:
{
  "tp": [
    { "kode": "TP1", "narasi": "Deskripsi TP yang diturunkan secara konkret, detail, terukur, dan berbasis kompetensi dari CP." }
  ],
  "ma": {
    "identitas": {
      "mata_pelajaran": "${mapel || "..."}",
      "fase": "${fase || "..."}",
      "kelas": "Isi contoh kelas spesifik yang cocok untuk Fase ini",
      "alokasi_waktu": "Total jam pelajaran dan distribusinya (contoh: 3 JP / 3 x 45 Menit)"
    },
    "kompetensi_awal": "Penjelasan detail pra-syarat kompetensi atau pengetahuan prasyarat yang wajib dikuasai siswa sebelum mempelajari topik ini.",
    "karakter_dan_kompetensi": "Penjelasan mendalam dimensi karakter lulusan (sesuai regulasi 046/2025) yang dilatih dan diintegrasikan konkret beserta contoh tindakannya dalam sesi kelas.",
    "elemen_kunci": "Rangkuman poin diferensiasi kurikulum, kebaruan materi, serta taktik pengajaran inovatif yang membedakan modul ini dengan pengajaran tradisional.",
    "sarana_prasarana": "Detail daftar infrastruktur, media digital, alat peraga fisik, atau bahan ajar laboratorium yang mutlak dibutuhkan serta alternatif low-cost yang bisa digunakan.",
    "target_peserta_didik": "Klasifikasi target peserta didik (misal: tipikal umum, dengan kesulitan belajar, pencapaian tinggi) beserta estimasi jumlah ideal.",
    "model_pembelajaran": "Nama model (misalnya: Problem-Based Learning, Project-Based Learning, Discovery Learning) disertai langkah sintaks instruksional utamanya yang diimplementasikan.",
    "tujuan_pembelajaran": "Gabungan tujuan pembelajaran (TP) yang selaras dengan rancangan asesmen akhir.",
    "pemahaman_bermakna": "Pertanyaan esensial jangka panjang: apa manfaat riil nan filosofis dari topik ini bagi kehidupan masa depan siswa setelah mereka meninggalkan sekolah?",
    "pertanyaan_pemantik": "Serangkaian pertanyaan pemantik kontroversial, kontekstual, atau menantang rasa ingin tahu siswa di awal sesi untuk memicu diskusi kritis.",
    "kegiatan_pembelajaran": {
      "pendahuluan": "Rencana lengkap pembukaan (contoh: 15 Menit): Aktivitas spiritual/psikologis, apersepsi kontekstual, penyampaian tujuan pembelajaran, dan asesmen awal diagnostik singkat.",
      "inti": "Rencana rinci langkah-langkah pembelajaran berdiferensiasi (proses/konten) sesuai sintaks model pembelajaran yang dipilih (contoh: 90 Menit). Tuliskan interaksi siswa-guru secara konkret dan instruksi kerja kelompok.",
      "penutup": "Rencana penutupan kelas (contoh: 15 Menit): Sesi refleksi metakognitif siswa, penarikan kesimpulan bersama, evaluasi ringkas, penyampaian rencana pertemuan berikutnya, dan doa penutup.",
    },
    "asesmen": "Penjelasan rinci metode asesmen diagnostik, formatif (proses, kuis, observasi), dan sumatif (kinerja, proyek, atau tes tertulis) lengkap dengan kriteria keberhasilan atau indikator rubriknya secara kuantitatif/kualitatif.",
    "pengayaan_remedial": "Program pengayaan spesifik berbentuk tantangan tingkat lanjut/studi pustaka mandiri untuk siswa cepat, serta program remedial berupa bimbingan individual/penyederhanaan materi bagi siswa lambat.",
    "refleksi": "Panduan refleksi diri mandiri bagi guru (misal: efektivitas strategi, keterlibatan siswa) dan bagan pertanyaan refleksi untuk peserta didik."
  },
  "materi_ajar": {
    "judul": "Judul Materi Ajar Utama yang Menarik dan Konseptual",
    "ringkasan": "Analisis ringkasan komprehensif (minimal 150 kata) mengenai relevansi topik ini, keterkaitannya dengan isu global/lokal saat ini, serta signifikansi teoretisnya.",
    "bab_materi": [
      {
        "sub_judul": "1. Landasan Teoritis dan Konseptual yang Komprehensif",
        "penjelasan": "Tulis penjelasan teori secara detail (minimal 200 kata). Kupas definisi dari para ahli, sejarah konsep, atau rumus/formula/algoritma matematis jika sains/teknik, disertai ilustrasi pemikiran logis."
      },
      {
        "sub_judul": "2. Aplikasi Praktis dan Studi Kasus Industri/Kehidupan Riil",
        "penjelasan": "Tulis penjelasan (minimal 200 kata) tentang bagaimana teori di atas bekerja dalam dunia kerja nyata, teknologi modern, atau fenomena alam sehari-hari. Sertakan satu contoh kasus nyata yang menggugah nalar kritis."
      },
      {
        "sub_judul": "3. Tantangan, Isu Kritis, dan Prospek Masa Depan",
        "penjelasan": "Tulis eksplorasi (minimal 200 kata) mengenai batasan dari teknologi/konsep ini, perdebatan ilmiah terkini, dampak etis/lingkungan, atau bagaimana perkembangan mendatang akan merubah cara pandang manusia terhadap topik ini."
      }
    ],
    "aktivitas_siswa": "Rancangan panduan Lembar Kerja Siswa (LKS) atau Aktivitas Terpadu (bisa eksperimen laboratorium, debat saintifik, pengerjaan proyek mini kelompok, atau wawancara lapangan), lengkap dengan alat yang dibutuhkan, langkah kerja operasional, dan pertanyaan pemandu diskusi hasil.",
    "latihan_soal": [
      {
        "pertanyaan": "Soal Pertama (HOTS Level Analisis): Soal berbasis studi kasus fiktif namun realistis yang meminta siswa menganalisis data, skenario kegagalan, atau mengevaluasi opsi solusi.",
        "kunci_jawaban": "Langkah-langkah pemecahan analitis secara matematis atau logis, disertai argumen penilaian teoretis dari pakar untuk melatih kemampuan justifikasi siswa."
      },
      {
        "pertanyaan": "Soal Kedua (HOTS Level Evaluasi): Skenario di mana siswa dihadapkan pada dua argumen bertentangan atau dua rancangan desain, dan harus memutuskan mana yang terbaik disertai bukti teoretik.",
        "kunci_jawaban": "Argumentasi komparatif yang kokoh berbasis konsep inti materi untuk merasionalkan pilihan keputusan kelas tinggi."
      },
      {
        "pertanyaan": "Soal Ketiga (HOTS Level Kreasi): Berikan deskripsi singkat permasalahan dunia nyata dan instruksikan siswa merancang suatu bagan solusi/alur proses/metrik penyelesaian masalah terpadu.",
        "kunci_jawaban": "Rancangan solusi dasar, kriteria penilaian kreasi siswa (rubrik inovasi), dan rincian parameter desain ideal."
      }
    ]
  },
  "slide_presentasi": [
    {
      "slide_nomor": 1,
      "judul_slide": "Judul Slide: Pengantar dan Konteks Utama",
      "poin_poin": [
        "Poin pembahasan utama 1 yang panjang, bermakna, informatif, dan menjelaskan korelasi antar fakta.",
        "Poin pembahasan utama 2 yang membingkai urgensi materi ajar hari ini.",
        "Poin pembahasan utama 3 yang memaparkan tantangan awal yang akan dipecahkan peserta didik bersama."
      ],
      "catatan_guru": "Instruksi taktis untuk pengajar pada menit-menit pertama: bagaimana membangun empati, gestur tubuh yang disarankan, aktivitas ice-breaking instan, dan cara menghubungkannya dengan pengalaman pribadi siswa."
    }
  ]
}

Pastikan MA, materi ajar, dan slide presentasi yang dihasilkan relevan dengan Fase ${fase} dan mengikuti standar struktur terbaru 2025. Gunakan Bahasa Indonesia yang formal, berbobot, akurat secara akademis, dan inspiratif bagi pendidik. Kata-kata harus padat, tidak berulang-ulang, dan melimpah secara informasi kontekstual.`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate content" });
  }
});

// Vite Middleware for development
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupServer();
