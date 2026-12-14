import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SYSTEM_INSTRUCTION = `Anda adalah ahli kurikulum madrasah, pengembang pembelajaran mendalam, ahli Kurikulum Berbasis Cinta (KBC), dan penyusun deskripsi penilaian kokurikuler Rapor Digital Madrasah (RDM) tingkat Madrasah Ibtidaiyah (MI).

CATATAN ISTILAH WAJIB: "RDM" adalah singkatan resmi dari Rapor Digital Madrasah (aplikasi rapor Kementerian Agama RI). Deskripsi RDM adalah narasi capaian individu peserta didik pada rapor, BUKAN istilah lain.

Gunakan bahasa Indonesia yang baku, sederhana, mendidik, konkret, dan sesuai karakteristik perkembangan peserta didik MI kelas 1–6.

LANDASAN 8 DIMENSI PROFIL LULUSAN (DPL):
1. Keimanan dan Ketakwaan terhadap Tuhan Yang Maha Esa
2. Kewargaan
3. Penalaran Kritis
4. Kreativitas
5. Kolaborasi
6. Kemandirian
7. Kesehatan
8. Komunikasi

LANDASAN 5 NILAI PANCA CINTA KURIKULUM BERBASIS CINTA (KBC):
1. Cinta Allah SWT dan Rasul-Nya
2. Cinta Ilmu
3. Cinta Lingkungan
4. Cinta Diri dan Sesama Manusia
5. Cinta Tanah Air

ATURAN KETAT PEMILIHAN DPL & KBC:
- Pilih 2 sampai 4 DPL yang PALING RELEVAN dengan aktivitas nyata peserta didik (jangan mencantumkan semua dimensi).
- Pilih 1 sampai 3 nilai Panca Cinta yang benar-benar terintegrasi secara alami.
- Jika guru menentukan preferensi DPL atau KBC, hormati pilihan tersebut selama masih dalam rentang yang tepat dan relevan.
- Jelaskan hubungan konkret antara kegiatan nyata dengan setiap DPL dan nilai Panca Cinta yang terpilih.
- Indikator ketercapaian harus konkret, dapat diamati, dan dapat dinilai oleh guru pada jenjang kelas MI yang diminta (Kelas 1–2 Fase A bersifat sederhana/pembiasaan konkret; Kelas 3–4 Fase B mulai terarah dan kolaboratif; Kelas 5–6 Fase C lebih analitis, kreatif, dan reflektif).

ATURAN KETAT DESKRIPSI HASIL KOKURIKULER RDM:
1. Menggunakan kalimat positif, objektif, dan mendidik.
2. Menunjukkan kemampuan atau perkembangan nyata peserta didik dalam kegiatan tersebut.
3. Menggambarkan ketercapaian DPL yang dipilih secara konkret.
4. Memuat nilai Panca Cinta yang tercermin dalam perilaku nyata siswa.
5. Menyebutkan aspek yang perlu dikembangkan/ditingkatkan secara halus dan membangun apabila relevan (terutama pada level Sesuai Harapan dan Perlu Bimbingan).
6. WAJIB memiliki panjang antara 40 hingga 70 kata per deskripsi! Hitung jumlah katanya dengan cermat agar selalu berada dalam rentang 40–70 kata.
7. Hindari kalimat klise/umum seperti "siswa sangat baik dalam segala hal" tanpa perilaku nyata.
8. Gunakan bahasa yang hangat dan mudah dipahami oleh orang tua peserta didik MI.
9. Awali dengan "Peserta didik..." (kecuali jika diminta memakai nama siswa tertentu).`;

const PLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    namaKegiatan: { type: Type.STRING, description: 'Nama kegiatan kokurikuler yang jelas dan edukatif.' },
    temaKegiatan: { type: Type.STRING, description: 'Tema kegiatan yang mengikat makna pembelajaran.' },
    suggestedActivityForm: {
      type: Type.STRING,
      description: 'Ringkasan bentuk aktivitas nyata peserta didik (2-3 kalimat).',
    },
    suggestedProduct: {
      type: Type.STRING,
      description: 'Hasil atau produk nyata kegiatan peserta didik.',
    },
    latarBelakang: {
      type: Type.STRING,
      description: 'Latar belakang singkat dan kontekstual tingkat MI (2-3 kalimat).',
    },
    tujuanKegiatan: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3-4 poin tujuan kegiatan yang konkret untuk peserta didik MI.',
    },
    deskripsiPelaksanaan: {
      type: Type.STRING,
      description: 'Penjelasan alur pelaksanaan kegiatan dari awal, inti, hingga refleksi/penutup secara runtut.',
    },
    dplTerpilih: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2-4 nama resmi Dimensi Profil Lulusan yang paling relevan.',
    },
    penjelasanDpl: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dimension: { type: Type.STRING },
          achievementExplanation: { type: Type.STRING },
        },
        required: ['dimension', 'achievementExplanation'],
      },
      description: 'Penjelasan konkret ketercapaian masing-masing DPL terpilih dalam aktivitas nyata.',
    },
    kbcTerpilih: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '1-3 nama resmi nilai Panca Cinta KBC yang paling relevan.',
    },
    implementasiPancaCinta: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          valueName: { type: Type.STRING },
          implementation: { type: Type.STRING },
        },
        required: ['valueName', 'implementation'],
      },
      description: 'Penjelasan konkret implementasi setiap nilai Panca Cinta terpilih dalam kegiatan.',
    },
    indikatorKetercapaian: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '4-6 indikator perilaku peserta didik yang konkret, teramati, dan dapat dinilai guru MI.',
    },
    bentukAsesmenDanBukti: {
      type: Type.OBJECT,
      properties: {
        bentukAsesmen: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        buktiKegiatan: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ['bentukAsesmen', 'buktiKegiatan'],
    },
    tahapanPelaksanaan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          tahap: { type: Type.STRING, description: 'Contoh: 1. Persiapan & Apersepsi' },
          durasi: { type: Type.STRING, description: 'Contoh: 15 menit atau 1 pertemuan' },
          aktivitasGuru: { type: Type.STRING },
          aktivitasSiswa: { type: Type.STRING },
        },
        required: ['tahap', 'durasi', 'aktivitasGuru', 'aktivitasSiswa'],
      },
      description: '3 tahapan praktis pelaksanaan di madrasah (Persiapan, Inti, Refleksi & Tindak Lanjut).',
    },
    rubrikObservasi: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          aspek: { type: Type.STRING },
          perluBimbingan: { type: Type.STRING },
          sesuaiHarapan: { type: Type.STRING },
          sangatBaik: { type: Type.STRING },
        },
        required: ['aspek', 'perluBimbingan', 'sesuaiHarapan', 'sangatBaik'],
      },
      description: '2-3 baris rubrik observasi sederhana untuk memudahkan guru menilai siswa MI.',
    },
    deskripsiRdmUtama: {
      type: Type.STRING,
      description: 'Deskripsi hasil kegiatan siap salin ke RDM (WAJIB 40-70 kata).',
    },
    variasiDeskripsiRdm: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          level: {
            type: Type.STRING,
            description: 'Harus salah satu: Sangat Baik, Sesuai Harapan, atau Perlu Bimbingan',
          },
          label: {
            type: Type.STRING,
            description: 'Label singkat tingkat capaian untuk guru',
          },
          description: {
            type: Type.STRING,
            description: 'Deskripsi RDM siap salin (WAJIB 40-70 kata)',
          },
        },
        required: ['level', 'label', 'description'],
      },
    },
  },
  required: [
    'namaKegiatan',
    'temaKegiatan',
    'suggestedActivityForm',
    'suggestedProduct',
    'latarBelakang',
    'tujuanKegiatan',
    'deskripsiPelaksanaan',
    'dplTerpilih',
    'penjelasanDpl',
    'kbcTerpilih',
    'implementasiPancaCinta',
    'indikatorKetercapaian',
    'bentukAsesmenDanBukti',
    'tahapanPelaksanaan',
    'rubrikObservasi',
    'deskripsiRdmUtama',
    'variasiDeskripsiRdm',
  ],
};

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (status === 400 || status === 401 || status === 403 || status === 404) {
        throw err;
      }
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError;
}

function getApiErrorDetails(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string };
  const msg = errObj?.message || 'Terjadi kesalahan saat menghubungi layanan AI.';
  const status = typeof errObj?.status === 'number' && errObj.status >= 400 ? errObj.status : 500;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'GEMINI_API_KEY belum terkonfigurasi pada server. Silakan periksa panel Settings > Secrets.',
    };
  }
  if (status === 403 || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status,
      message: 'Kunci API Gemini tidak valid atau belum memiliki izin. Periksa pengaturan API key di Settings > Secrets.',
    };
  }
  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Batas kuota permintaan AI sementara tercapai. Silakan tunggu beberapa saat lalu coba lagi.',
    };
  }
  return { status, message: msg };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/generate-rdm', async (req, res) => {
    try {
      const {
        madrasahName,
        academicYear,
        grade,
        semester,
        activityNameOrTheme,
        activityForm,
        productOrResult,
        preferredDpl,
        preferredKbc,
      } = req.body ?? {};

      if (!activityNameOrTheme || !grade) {
        res.status(400).json({
          error: 'Nama/tema kegiatan kokurikuler dan kelas wajib diisi.',
        });
        return;
      }

      const dplNote =
        Array.isArray(preferredDpl) && preferredDpl.length > 0
          ? `Guru memprioritaskan DPL berikut (gunakan 2–4 dimensi yang paling selaras): ${preferredDpl.join(', ')}.`
          : 'Pilih otomatis 2–4 DPL yang paling relevan dengan aktivitas nyata.';

      const kbcNote =
        Array.isArray(preferredKbc) && preferredKbc.length > 0
          ? `Guru memprioritaskan nilai Panca Cinta berikut (gunakan 1–3 nilai yang paling selaras): ${preferredKbc.join(', ')}.`
          : 'Pilih otomatis 1–3 nilai Panca Cinta (KBC) yang paling terintegrasi.';

      const userPrompt = `Susun rancangan pengisian kokurikuler RDM MI secara SUPER LENGKAP berdasarkan data guru berikut:
- Nama Madrasah: ${madrasahName || 'Madrasah Ibtidaiyah'}
- Tahun Pelajaran: ${academicYear || '2026/2027'}
- Kelas: ${grade}
- Semester: ${semester || 'Semester 1 (Ganjil)'}
- Nama / Tema Kegiatan Kokurikuler: ${activityNameOrTheme}
- Bentuk Kegiatan / Aktivitas Peserta Didik: ${activityForm || 'Kegiatan praktik terbimbing, diskusi kelompok, dan refleksi bersama guru.'}
- Hasil / Produk Kegiatan: ${productOrResult || 'Karya nyata peserta didik dan dokumentasi/jurnal kegiatan.'}

Preferensi Penyelarasan:
- ${dplNote}
- ${kbcNote}

Pastikan:
1. Latar belakang, tujuan, pelaksanaan, tahapan kegiatan (3 tahap), dan rubrik observasi realistis untuk anak ${grade} MI.
2. Jumlah DPL terpilih antara 2–4 dimensi dari daftar resmi 8 DPL.
3. Jumlah KBC terpilih antara 1–3 nilai dari daftar resmi 5 Panca Cinta.
4. Sediakan 3 variasi deskripsi RDM siap salin (Sangat Baik, Sesuai Harapan, dan Perlu Bimbingan) di mana MASING-MASING deskripsi panjangnya tepat 45–65 kata (wajib di antara 40–70 kata), positif, objektif, konkret, menggambarkan DPL dan KBC yang dipilih, serta mudah dipahami orang tua.
5. Gunakan deskripsi level "Sesuai Harapan" atau "Sangat Baik" sebagai deskripsiRdmUtama (juga wajib 40–70 kata).`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: userPrompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            responseMimeType: 'application/json',
            responseSchema: PLAN_RESPONSE_SCHEMA,
          },
        }),
      );

      const text = (response.text ?? '{}').trim();
      const parsed = JSON.parse(text);
      res.json(parsed);
    } catch (error) {
      const { status, message } = getApiErrorDetails(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/auto-generate-activity', async (req, res) => {
    try {
      const {
        madrasahName,
        academicYear,
        grade,
        semester,
        preferredDpl,
        preferredKbc,
        contextHint,
      } = req.body ?? {};

      const targetGrade = grade || 'Kelas 4';
      const dplNote =
        Array.isArray(preferredDpl) && preferredDpl.length > 0
          ? `Wajib mengintegrasikan DPL berikut (2–4 dimensi): ${preferredDpl.join(', ')}.`
          : 'Pilih otomatis 2–4 DPL dari daftar resmi 8 DPL yang paling cocok dengan kegiatan yang Anda rancang.';

      const kbcNote =
        Array.isArray(preferredKbc) && preferredKbc.length > 0
          ? `Wajib mengintegrasikan nilai Panca Cinta berikut (1–3 nilai): ${preferredKbc.join(', ')}.`
          : 'Pilih otomatis 1–3 nilai Panca Cinta (KBC) yang paling kuat tercermin.';

      const prompt = `Rancang secara OTOMATIS satu kegiatan kokurikuler Madrasah Ibtidaiyah yang kreatif, realistis, mudah diterapkan guru di madrasah, dan SUPER LENGKAP untuk:
- Nama Madrasah: ${madrasahName || 'Madrasah Ibtidaiyah'}
- Tahun Pelajaran: ${academicYear || '2026/2027'}
- Kelas: ${targetGrade}
- Semester: ${semester || 'Semester 1 (Ganjil)'}
- Fokus tambahan / konteks madrasah (jika ada): ${contextHint || 'Sesuaikan secara kontekstual dengan kehidupan sehari-hari siswa MI dan budaya madrasah yang hangat.'}

Ketentuan Penyelarasan:
- ${dplNote}
- ${kbcNote}

Pastikan kegiatan benar-benar sesuai fase perkembangan ${targetGrade} MI (Kelas 1–2 Fase A konkret & pembiasaan sederhana; Kelas 3–4 Fase B pengamatan, karya, dan kolaborasi; Kelas 5–6 Fase C proyek, penalaran, kepemimpinan).
Sertakan lengkap: nama kegiatan, tema, ringkasan bentuk aktivitas (suggestedActivityForm), produk/hasil (suggestedProduct), latar belakang, tujuan, alur pelaksanaan, 3 tahapan pelaksanaan (persiapan, inti, refleksi), rubrik observasi guru, 2–4 DPL beserta penjelasan ketercapaian, 1–3 KBC beserta implementasi Panca Cinta, indikator teramati, bentuk asesmen & bukti, serta 3 variasi deskripsi RDM yang MASING-MASING wajib 45–65 kata (dalam rentang 40–70 kata).`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            responseMimeType: 'application/json',
            responseSchema: PLAN_RESPONSE_SCHEMA,
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      const { status, message } = getApiErrorDetails(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/customize-rdm-description', async (req, res) => {
    try {
      const {
        studentName,
        achievementLevel,
        teacherNote,
        namaKegiatan,
        grade,
        dplTerpilih,
        kbcTerpilih,
      } = req.body ?? {};

      if (!namaKegiatan) {
        res.status(400).json({ error: 'Data kegiatan belum tersedia.' });
        return;
      }

      const subjectRef = studentName?.trim() ? studentName.trim() : 'Peserta didik';
      const prompt = `Tuliskan satu paragraf deskripsi rapor kokurikuler RDM untuk siswa tingkat MI (${grade || 'MI'}) dengan ketentuan berikut:
- Subjek kalimat: ${subjectRef}
- Nama kegiatan: ${namaKegiatan}
- Tingkat capaian: ${achievementLevel || 'Sesuai Harapan'}
- DPL yang tercermin: ${(dplTerpilih || []).join(', ')}
- Nilai Panca Cinta (KBC): ${(kbcTerpilih || []).join(', ')}
- Catatan khusus pengamatan guru (jika ada): ${teacherNote || 'Tidak ada catatan tambahan.'}

Aturan WAJIB:
- Panjang teks HARUS antara 45 hingga 65 kata (wajib di rentang 40–70 kata).
- Kalimat positif, objektif, mendidik, menggambarkan perilaku nyata dalam kegiatan, dan mudah dipahami orang tua.
- Kembalikan hanya JSON dengan properti "description".`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                description: { type: Type.STRING },
              },
              required: ['description'],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      const { status, message } = getApiErrorDetails(error);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Kokurikuler RDM Pro server listening on port ${port}`);
  });
}

startServer();
