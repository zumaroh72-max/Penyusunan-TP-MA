import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Send, 
  Loader2, 
  CheckCircle2, 
  FileText, 
  Clipboard, 
  Target,
  Layout,
  Info,
  Sparkles,
  ChevronRight,
  Circle,
  Download,
  Presentation,
  Check,
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  HeadingLevel, 
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ImageRun,
} from 'docx';
import { saveAs } from 'file-saver';
import pptxgen from "pptxgenjs";
import SMKPeristekLogo from './components/SMKPeristekLogo';

interface TP {
  kode: string;
  narasi: string;
}

interface MA {
  identitas: {
    mata_pelajaran: string;
    fase: string;
    kelas: string;
    alokasi_waktu: string;
  };
  kompetensi_awal: string;
  karakter_dan_kompetensi: string;
  elemen_kunci: string;
  sarana_prasarana: string;
  target_peserta_didik: string;
  model_pembelajaran: string;
  tujuan_pembelajaran: string;
  pemahaman_bermakna: string;
  pertanyaan_pemantik: string;
  kegiatan_pembelajaran: {
    pendahuluan: string;
    inti: string;
    penutup: string;
  };
  asesmen: string;
  pengayaan_remedial: string;
  refleksi: string;
}

interface BabMateri {
  sub_judul: string;
  penjelasan: string;
}

interface LatihanSoal {
  pertanyaan: string;
  kunci_jawaban: string;
}

interface MateriAjar {
  judul: string;
  ringkasan: string;
  bab_materi: BabMateri[];
  aktivitas_siswa: string;
  latihan_soal: LatihanSoal[];
}

interface SlidePresentasi {
  slide_nomor: number;
  judul_slide: string;
  poin_poin: string[];
  catatan_guru?: string;
}

interface Result {
  tp: TP[];
  ma: MA;
  materi_ajar: MateriAjar;
  slide_presentasi: SlidePresentasi[];
}

export default function App() {
  const [cpInput, setCpInput] = useState('');
  const [namaGuru, setNamaGuru] = useState('');
  const [mapel, setMapel] = useState('');
  const [fase, setFase] = useState('E');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [activeTab, setActiveTab] = useState<'tp' | 'ma' | 'materi' | 'slide'>('tp');
  const [copied, setCopied] = useState(false);

  const [namaSekolah, setNamaSekolah] = useState('SMK PERISTEK KAB. TEGAL');
  const [customLogo, setCustomLogo] = useState<string | null>(null);

  const getLogoPngBase64 = (): Promise<string> => {
    return new Promise((resolve) => {
      if (customLogo) {
        // Strip data:image/... prefix if exists, or keep as is if needed, docx works with stripped or full in some environments, but stripped is safer.
        const cleanBase64 = customLogo.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
        resolve(cleanBase64);
        return;
      }
      const svgElement = document.getElementById("smk-peristek-logo-svg");
      if (!svgElement) {
        resolve("");
        return;
      }
      const svgString = new XMLSerializer().serializeToString(svgElement);
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const urlCreator = window.URL || (window as any).webkitURL || (window as any).URL;
      const blobURL = urlCreator.createObjectURL(svgBlob);
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 400;
        canvas.height = 400;
        const context = canvas.getContext("2d");
        if (context) {
          context.clearRect(0, 0, 400, 400);
          context.drawImage(image, 0, 0, 400, 400);
          const png = canvas.toDataURL("image/png");
          const cleanBase64 = png.replace(/^data:image\/png;base64,/, "");
          resolve(cleanBase64);
        } else {
          resolve("");
        }
      };
      image.src = blobURL;
    });
  };

  const handleGenerate = async () => {
    if (!cpInput.trim()) return;

    setLoading(true);
    setResult(null);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          cp: cpInput,
          namaGuru,
          mapel,
          fase
        }),
      });

      if (!response.ok) throw new Error('Generation failed');
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error(error);
      alert('Terjadi kesalahan saat membuat konten. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportToDocx = async () => {
    if (!result) return;
    const { ma, tp } = result;

    const createHeaderCell = (text: string) => {
      return new TableCell({
        children: [new Paragraph({
          children: [new TextRun({ text, bold: true, size: 24 })],
          alignment: AlignmentType.CENTER,
        })],
        shading: { fill: "f5f5f0" },
        width: { size: 30, type: WidthType.PERCENTAGE },
      });
    };

    const createValueCell = (text: string) => {
      return new TableCell({
        children: [new Paragraph({
          children: [new TextRun({ text, size: 24 })],
        })],
        width: { size: 70, type: WidthType.PERCENTAGE },
      });
    };

    const logoBase64 = await getLogoPngBase64();

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          ...(logoBase64 ? [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new ImageRun({
                  data: logoBase64,
                  transformation: {
                    width: 80,
                    height: 80,
                  },
                } as any),
              ],
              spacing: { after: 100 },
            }),
          ] : []),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: namaSekolah.toUpperCase(), bold: true, size: 24, color: "075e25" }),
            ],
            spacing: { after: 300 },
          }),
          new Paragraph({
            text: "MODUL AJAR (MA)",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: ma.identitas.mata_pelajaran,
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          new Paragraph({
            children: [new TextRun({ text: "A. IDENTITAS MODUL", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({ children: [createHeaderCell("Penyusun"), createValueCell(namaGuru || "-")] }),
              new TableRow({ children: [createHeaderCell("Mata Pelajaran"), createValueCell(ma.identitas.mata_pelajaran)] }),
              new TableRow({ children: [createHeaderCell("Fase / Kelas"), createValueCell(`${ma.identitas.fase} / ${ma.identitas.kelas}`)] }),
              new TableRow({ children: [createHeaderCell("Alokasi Waktu"), createValueCell(ma.identitas.alokasi_waktu)] }),
            ],
          }),

          new Paragraph({
            children: [new TextRun({ text: "B. KOMPETENSI AWAL", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ text: ma.kompetensi_awal, spacing: { after: 200 } }),

          new Paragraph({
            children: [new TextRun({ text: "C. KARAKTER DAN KOMPETENSI LULUSAN", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ text: ma.karakter_dan_kompetensi, spacing: { after: 200 } }),

          new Paragraph({
            children: [new TextRun({ text: "D. ELEMEN KUNCI & DIFERENSIASI", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ text: ma.elemen_kunci || "-", spacing: { after: 200 } }),

          new Paragraph({
            children: [new TextRun({ text: "E. SARANA DAN PRASARANA", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ text: ma.sarana_prasarana, spacing: { after: 200 } }),

          new Paragraph({
            children: [new TextRun({ text: "F. TUJUAN PEMBELAJARAN (TP)", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          ...tp.map(item => new Paragraph({
            children: [
              new TextRun({ text: `${item.kode}: `, bold: true }),
              new TextRun({ text: item.narasi })
            ],
            bullet: { level: 0 },
            spacing: { after: 100 }
          })),

          new Paragraph({
            children: [new TextRun({ text: "G. PEMAHAMAN BERMAKNA", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ text: ma.pemahaman_bermakna, spacing: { after: 200 } }),

          new Paragraph({
            children: [new TextRun({ text: "H. PERTANYAAN PEMANTIK", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ text: ma.pertanyaan_pemantik, spacing: { after: 200 } }),

          new Paragraph({
            children: [new TextRun({ text: "I. KEGIATAN PEMBELAJARAN", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ children: [new TextRun({ text: "1. Pendahuluan", bold: true })] }),
          new Paragraph({ text: ma.kegiatan_pembelajaran.pendahuluan, spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: "2. Kegiatan Inti", bold: true })] }),
          new Paragraph({ text: ma.kegiatan_pembelajaran.inti, spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: "3. Penutup", bold: true })] }),
          new Paragraph({ text: ma.kegiatan_pembelajaran.penutup, spacing: { after: 200 } }),

          new Paragraph({
            children: [new TextRun({ text: "J. ASESMEN", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ text: ma.asesmen, spacing: { after: 200 } }),

          new Paragraph({
            children: [new TextRun({ text: "K. REFLEKSI", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ text: ma.refleksi, spacing: { after: 200 } }),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Modul_Ajar_${ma.identitas.mata_pelajaran.replace(/\s+/g, '_')}.docx`);
  };

  const exportMateriToDocx = async () => {
    if (!result || !result.materi_ajar) return;
    const { materi_ajar } = result;
    const logoBase64 = await getLogoPngBase64();

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          ...(logoBase64 ? [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new ImageRun({
                  data: logoBase64,
                  transformation: {
                    width: 80,
                    height: 80,
                  },
                } as any),
              ],
              spacing: { after: 100 },
            }),
          ] : []),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: namaSekolah.toUpperCase(), bold: true, size: 24, color: "075e25" }),
            ],
            spacing: { after: 300 },
          }),
          new Paragraph({
            text: "BUKU SAKU / MATERI AJAR",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: materi_ajar.judul,
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          new Paragraph({
            children: [new TextRun({ text: "RINGKASAN MATERI", bold: true, size: 28 })],
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({ text: materi_ajar.ringkasan, spacing: { after: 300 } }),

          ...materi_ajar.bab_materi.reduce((acc: any[], bab, idx) => {
            acc.push(new Paragraph({
              children: [new TextRun({ text: `${bab.sub_judul}`, bold: true, size: 28 })],
              spacing: { before: 400, after: 200 },
            }));
            acc.push(new Paragraph({
              text: bab.penjelasan,
              spacing: { after: 300 },
            }));
            return acc;
          }, []),

          ...(materi_ajar.aktivitas_siswa ? [
            new Paragraph({
              children: [new TextRun({ text: "AKTIVITAS / EKSPERIMEN PRAKTIK SISWA", bold: true, size: 28 })],
              spacing: { before: 400, after: 200 },
            }),
            new Paragraph({ text: materi_ajar.aktivitas_siswa, spacing: { after: 300 } })
          ] : []),

          ...(materi_ajar.latihan_soal && materi_ajar.latihan_soal.length > 0 ? [
            new Paragraph({
              children: [new TextRun({ text: "LATIHAN SOAL & PENILAIAN MANDIRI (HOTS)", bold: true, size: 28 })],
              spacing: { before: 400, after: 200 },
            }),
            ...materi_ajar.latihan_soal.reduce((acc: any[], soal, idx) => {
              acc.push(new Paragraph({
                children: [
                  new TextRun({ text: `Soal ${idx + 1}: `, bold: true }),
                  new TextRun({ text: soal.pertanyaan })
                ],
                spacing: { before: 200, after: 100 },
              }));
              acc.push(new Paragraph({
                children: [
                  new TextRun({ text: "Kunci Jawaban & Pembahasan: ", bold: true, color: "075e25" }),
                  new TextRun({ text: soal.kunci_jawaban })
                ],
                spacing: { after: 200 },
              }));
              return acc;
            }, [])
          ] : []),
        ]
      }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Materi_Ajar_${(materi_ajar.judul || "Materi").replace(/\s+/g, '_')}.docx`);
  };

  const exportToPptx = async () => {
    if (!result) return;
    const { ma, slide_presentasi } = result;
    const pptx = new pptxgen();
    const logoBase64 = await getLogoPngBase64();

    // 1. Cover Slide
    const cover = pptx.addSlide();
    cover.background = { fill: "1E293B" }; // Deep Slate

    // School Header details
    cover.addText(namaSekolah.toUpperCase(), {
      x: 0.8,
      y: 0.6,
      w: "70%",
      fontSize: 12,
      bold: true,
      color: "D97B51",
    });

    if (logoBase64) {
      cover.addImage({
        data: `data:image/png;base64,${logoBase64}`,
        x: 8.4,
        y: 0.4,
        w: 1.2,
        h: 1.2,
      });
    }

    cover.addText(ma.identitas.mata_pelajaran.toUpperCase(), {
      x: 0.8,
      y: 1.6,
      w: "80%",
      fontSize: 32,
      bold: true,
      color: "F8FAFC",
      fontFace: "Georgia"
    });
    cover.addText("MODUL AJAR & MATERI PRESENTASI KOMPREHENSIF", {
      x: 0.8,
      y: 2.3,
      w: "80%",
      fontSize: 13,
      bold: true,
      color: "38BDF8", // Neon Blue accent
    });
    cover.addText(`Fase ${ma.identitas.fase} | Kelas ${ma.identitas.kelas || "-"} | Alokasi: ${ma.identitas.alokasi_waktu}`, {
      x: 0.8,
      y: 3.5,
      w: "80%",
      fontSize: 14,
      color: "94A3B8"
    });
    cover.addText(`Penyusun: ${namaGuru || "Pendidik Profesional"}`, {
      x: 0.8,
      y: 4.5,
      w: "85%",
      fontSize: 16,
      bold: true,
      color: "F8FAFC"
    });

    // 2. Agenda / TP Slide
    const agendaSlide = pptx.addSlide();
    agendaSlide.background = { fill: "F8FAFC" }; // Light background
    
    // Watermark Logo
    if (logoBase64) {
      agendaSlide.addImage({
        data: `data:image/png;base64,${logoBase64}`,
        x: 8.8,
        y: 0.3,
        w: 0.7,
        h: 0.7,
      });
    }

    agendaSlide.addText("AGENDA & TUJUAN PEMBELAJARAN", {
      x: 0.8,
      y: 0.5,
      w: "80%",
      fontSize: 24,
      bold: true,
      color: "1E293B",
      fontFace: "Georgia"
    });
    
    // Line decoration
    agendaSlide.addShape("rect" as any, {
      x: 0.8, y: 1.1, w: 2.0, h: 0.05,
      fill: { color: "D97B51" }
    });

    const tpList = result.tp.map(item => `${item.kode}: ${item.narasi}`);
    agendaSlide.addText(tpList.length > 0 ? tpList : ["Menyesuaikan target Capaian Pembelajaran."], {
      x: 0.8,
      y: 1.6,
      w: "80%",
      h: 3.8,
      fontSize: 16,
      color: "334155",
      bullet: { type: "number" },
      lineSpacing: 24
    });

    // 3. Content Slides
    if (slide_presentasi && slide_presentasi.length > 0) {
      slide_presentasi.forEach((slideData) => {
        const sld = pptx.addSlide();
        sld.background = { fill: "F8FAFC" };

        // Watermark Logo on Content Slide
        if (logoBase64) {
          sld.addImage({
            data: `data:image/png;base64,${logoBase64}`,
            x: 8.8,
            y: 0.3,
            w: 0.7,
            h: 0.7,
          });
        }

        // Slide title
        sld.addText(slideData.judul_slide, {
          x: 0.8,
          y: 0.5,
          w: "80%",
          fontSize: 24,
          bold: true,
          color: "1E293B",
          fontFace: "Georgia"
        });

        // Accent line
        sld.addShape("rect" as any, {
          x: 0.8, y: 1.1, w: 1.5, h: 0.05,
          fill: { color: "D97B51" }
        });

        // Content bullet points
        sld.addText(slideData.poin_poin, {
          x: 0.8,
          y: 1.6,
          w: "80%",
          h: 3.8,
          fontSize: 16,
          color: "334155",
          bullet: true,
          lineSpacing: 24
        });

        // Add Catatan Guru if exists
        if (slideData.catatan_guru) {
          sld.addText(`Catatan Guru: ${slideData.catatan_guru}`, {
            x: 0.8,
            y: 5.4,
            w: "80%",
            h: 0.8,
            fontSize: 11,
            italic: true,
            color: "64748B"
          });
        }
      });
    }

    // 4. Closing Slide
    const closing = pptx.addSlide();
    closing.background = { fill: "1E293B" };

    if (logoBase64) {
      closing.addImage({
        data: `data:image/png;base64,${logoBase64}`,
        x: 4.4,
        y: 0.5,
        w: 1.2,
        h: 1.2,
      });
    }

    closing.addText("TERIMA KASIH", {
      x: 0.8,
      y: 2.1,
      w: "80%",
      fontSize: 40,
      bold: true,
      color: "F8FAFC",
      fontFace: "Georgia",
      align: "center"
    });
    closing.addText("Semoga Pembelajaran Menyenangkan & Berdampak", {
      x: 0.8,
      y: 3.1,
      w: "80%",
      fontSize: 16,
      color: "D97B51",
      align: "center"
    });
    closing.addText(`Modul Ajar ini disusun oleh ${namaGuru || "Pendidik SMK PERISTEK"} bagi ${namaSekolah}`, {
      x: 0.8,
      y: 4.5,
      w: "80%",
      fontSize: 12,
      color: "94A3B8",
      align: "center"
    });

    pptx.writeFile({ fileName: `Slide_Presentasi_${ma.identitas.mata_pelajaran.replace(/\s+/g, '_')}.pptx` });
  };

  const setExample = () => {
    setCpInput(`Peserta didik mampu memahami konsep bilangan bulat, melakukan operasi hitung (penjumlahan, pengurangan, perkalian, pembagian) bilangan bulat dalam konteks kehidupan sehari-hari, serta mampu menyelesaikan masalah yang berkaitan dengan konsep tersebut.`);
  };

  const renderMateri = (materi: MateriAjar) => (
    <div id="materi-result" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <h3 className="font-serif text-2xl italic text-natural-sidebar">Buku Saku Materi Ajar</h3>
          <p className="text-xs text-natural-muted mt-1">Khazanah materi ajar mendalam siap saji & siap unduh.</p>
        </div>
        <button 
          onClick={exportMateriToDocx}
          className="self-start sm:self-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-semibold font-sans tracking-wide transition-all flex items-center gap-2 active:scale-95 shadow-sm"
        >
          <Download className="w-4 h-4" /> Unduh Materi (.docx)
        </button>
      </div>

      <div className="bg-natural-sidebar p-6 rounded-3xl shadow-xl text-natural-bg relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-xs text-natural-accent uppercase tracking-widest font-bold mb-2">Teori & Aplikasi Praktis</p>
          <h4 className="font-serif text-3xl font-bold tracking-tight text-white mb-3">
            {materi?.judul || "Materi Pembelajaran"}
          </h4>
          <p className="text-sm opacity-90 leading-relaxed max-w-2xl font-sans text-white/90">
            {materi?.ringkasan}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {materi?.bab_materi?.map((bab, idx) => (
          <section key={idx} className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm animate-in fade-in duration-300">
            <h4 className="font-serif text-xl text-natural-sidebar italic mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-natural-accent/10 text-natural-accent font-bold text-xs flex items-center justify-center font-serif">
                {idx + 1}
              </span>
              {bab.sub_judul}
            </h4>
            <div className="text-sm text-natural-muted leading-relaxed whitespace-pre-wrap font-sans">
              {bab.penjelasan}
            </div>
          </section>
        ))}
      </div>

      {materi?.aktivitas_siswa && (
        <section className="bg-amber-50/50 p-6 rounded-3xl border border-amber-200/50 shadow-sm">
          <h4 className="font-serif text-xl text-amber-800 italic mb-3 flex items-center gap-2 font-black">
            🚀 Aktivitas Eksperimen / Praktik Siswa
          </h4>
          <p className="text-sm text-amber-900/80 leading-relaxed whitespace-pre-wrap font-sans">
            {materi.aktivitas_siswa}
          </p>
        </section>
      )}

      {materi?.latihan_soal && materi.latihan_soal.length > 0 && (
        <section className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
          <h4 className="font-serif text-xl text-natural-sidebar italic mb-4 flex items-center gap-2 text-natural-muted font-bold">
            📝 Latihan Soal & Penilaian Mandiri
          </h4>
          <div className="space-y-4">
            {materi.latihan_soal.map((soal, idx) => (
              <div key={idx} className="p-4 bg-natural-secondary rounded-2xl border border-natural-border/60">
                <p className="text-sm font-semibold text-natural-text mb-2 font-sans">
                  Soal {idx + 1}: {soal.pertanyaan}
                </p>
                <div className="bg-white p-3 rounded-xl border border-natural-border/40 text-xs text-natural-muted font-sans">
                  <span className="font-bold text-natural-accent block mb-1">Kunci Jawaban & Pembahasan:</span>
                  {soal.kunci_jawaban}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );

  const renderSlides = (slides: SlidePresentasi[]) => {
    return (
      <div id="slides-result" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="font-serif text-2xl italic text-natural-sidebar">Draf Presentasi Slide</h3>
            <p className="text-xs text-natural-muted mt-1">Rancangan visual slide untuk diunduh menjadi file PPTX.</p>
          </div>
          <button 
            onClick={exportToPptx}
            className="px-5 py-2 bg-[#D97B51] hover:bg-[#c96a40] text-white rounded-full text-xs font-bold transition-all flex items-center gap-2 active:scale-95 shadow-sm"
          >
            <Presentation className="w-4 h-4" /> Unduh PPTX
          </button>
        </div>

        <div className="grid gap-6">
          {slides?.map((slide, idx) => (
            <div key={idx} className="bg-white rounded-[2rem] border border-natural-border overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="aspect-[16/9] bg-natural-sidebar text-white p-8 relative flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center opacity-70 text-[10px] uppercase tracking-widest font-black mb-6">
                    <span>Slide {slide.slide_nomor || idx + 1}</span>
                    <span>{result?.ma?.identitas?.mata_pelajaran}</span>
                  </div>
                  
                  <h4 className="font-serif text-2xl md:text-3xl italic text-white tracking-tight mb-2">
                    {slide.judul_slide}
                  </h4>
                  <div className="w-16 h-1 bg-natural-accent rounded-full mb-6" />

                  <ul className="space-y-2 mt-4 font-sans list-none">
                    {slide.poin_poin?.map((poin, pIdx) => (
                      <li key={pIdx} className="text-sm opacity-90 flex items-start gap-2 max-w-2xl font-sans">
                        <span className="text-natural-accent mt-1">•</span>
                        <span>{poin}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-[9px] opacity-40 font-mono flex justify-between tracking-wide mt-6 border-t border-white/10 pt-4">
                  <span>Penyusun: {namaGuru || "Guru AI Studio"}</span>
                  <span>Fase {result?.ma?.identitas?.fase}</span>
                </div>
              </div>

              {slide.catatan_guru && (
                <div className="p-5 bg-natural-secondary border-t border-natural-border flex gap-3 items-start font-sans">
                  <Info className="w-5 h-5 text-natural-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-natural-accent block mb-1">Catatan Panduan Guru</span>
                    <p className="text-xs text-natural-muted leading-relaxed font-medium italic font-sans">
                      "{slide.catatan_guru}"
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderMA = (ma: MA) => (
    <div id="ma-result" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-natural-sidebar p-6 rounded-3xl shadow-xl text-natural-bg relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <h3 className="font-serif text-2xl italic tracking-tight">Struktur Modul Ajar (MA)</h3>
            <div className="w-12 h-12 bg-natural-muted/30 rounded-full flex items-center justify-center border border-white/20 shadow-inner">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-6 items-center">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-widest opacity-60 mb-1.5 font-bold">Informasi Umum (Regulasi 046/2025)</p>
                <div className="h-1 bg-white/20 rounded-full w-full overflow-hidden">
                  <div className="h-full bg-natural-accent w-3/4" />
                </div>
                <p className="text-xs mt-2 italic opacity-90">{ma.identitas.mata_pelajaran} &bull; Fase {ma.identitas.fase}</p>
              </div>
              <p className="text-xs leading-relaxed opacity-80">
                Karakter & Kompetensi: <span className="font-medium">{ma.karakter_dan_kompetensi}</span>
              </p>
            </div>
            <div className="bg-white/5 rounded-2xl border border-white/10 p-5 flex flex-col justify-center items-center text-center backdrop-blur-sm">
              <p className="text-xs italic mb-3 opacity-90 leading-relaxed font-serif text-lg">
                "{ma.pemahaman_bermakna}"
              </p>
              <span className="text-[10px] font-bold uppercase tracking-widest text-natural-accent">Pemahaman Bermakna</span>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-natural-muted/20 rounded-full blur-3xl" />
      </div>

      {/* Elemen Kunci Highlight Card */}
      <section className="bg-white p-8 rounded-[2rem] border border-natural-border shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-natural-accent/5 rounded-full blur-2xl pointer-events-none" />
        <h4 className="font-serif text-xl text-natural-sidebar italic mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-natural-accent" />
          Elemen Kunci & Diferensiasi Pembelajaran
        </h4>
        <div className="text-sm text-natural-muted leading-relaxed whitespace-pre-wrap">
          {ma.elemen_kunci}
        </div>
      </section>

      {/* Details Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
          <h4 className="font-serif text-xl text-natural-sidebar italic mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-natural-accent" />
            Kompetensi Awal
          </h4>
          <p className="text-sm text-natural-muted leading-relaxed italic">
            "{ma.kompetensi_awal}"
          </p>
        </section>

        <section className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
          <h4 className="font-serif text-xl text-natural-sidebar italic mb-4 flex items-center gap-2">
            <Layout className="w-5 h-5 text-natural-accent" />
            Sarana & Prasarana
          </h4>
          <p className="text-sm text-natural-muted leading-relaxed">
            {ma.sarana_prasarana}
          </p>
        </section>
      </div>

      <section className="bg-white p-8 rounded-3xl border border-natural-border shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h4 className="font-serif text-2xl text-natural-sidebar italic">Alur Kegiatan Pembelajaran</h4>
          <div className="text-[10px] bg-natural-secondary px-3 py-1 rounded border border-natural-border font-bold uppercase text-natural-muted tracking-widest">
            {ma.identitas.alokasi_waktu}
          </div>
        </div>
        
        <div className="space-y-6">
          {[
            { label: 'Pendahuluan', content: ma.kegiatan_pembelajaran.pendahuluan, color: 'bg-natural-accent/10 border-natural-accent/20 text-natural-accent' },
            { label: 'Kegiatan Inti', content: ma.kegiatan_pembelajaran.inti, color: 'bg-natural-sidebar/10 border-natural-sidebar/20 text-natural-sidebar' },
            { label: 'Penutup', content: ma.kegiatan_pembelajaran.penutup, color: 'bg-natural-muted/10 border-natural-muted/20 text-natural-muted' }
          ].map((item, idx) => (
            <div key={idx} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full ${item.color} flex items-center justify-center border font-bold text-xs`}>
                  {idx + 1}
                </div>
                {idx < 2 && <div className="flex-1 w-px bg-natural-border my-2" />}
              </div>
              <div className="flex-1 pt-1 pb-4">
                <p className={`text-[10px] font-black uppercase tracking-widest mb-1.5 ${item.color.split(' ')[2]}`}>
                  {item.label}
                </p>
                <p className="text-sm text-natural-text leading-relaxed">
                  {item.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-6 mb-12">
        <div className="bg-natural-secondary/50 p-6 rounded-3xl border border-natural-border">
          <h4 className="font-serif text-xl text-natural-sidebar italic mb-3">Asesmen</h4>
          <p className="text-xs text-natural-muted leading-relaxed">{ma.asesmen}</p>
        </div>
        <div className="bg-natural-secondary/50 p-6 rounded-3xl border border-natural-border">
          <h4 className="font-serif text-xl text-natural-sidebar italic mb-3">Refleksi</h4>
          <p className="text-xs text-natural-muted leading-relaxed">{ma.refleksi}</p>
        </div>
      </section>
    </div>
  );

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text selection:bg-natural-accent/20 flex overflow-hidden font-sans">
      
      {/* Sidebar Navigation */}
      <nav className="w-72 bg-natural-sidebar flex flex-col p-8 text-white hidden lg:flex flex-shrink-0">
        <div className="flex flex-col items-center text-center gap-3 mb-10 bg-black/10 p-5 rounded-3xl border border-white/5 shadow-inner">
          {customLogo ? (
            <img src={customLogo} alt="Logo Sekolah" className="w-16 h-16 object-contain rounded-xl shadow-md border border-white/10 bg-white" referrerPolicy="no-referrer" />
          ) : (
            <SMKPeristekLogo className="w-16 h-16 filter drop-shadow-md" />
          )}
          <div className="mt-1">
            <span className="font-serif text-sm font-bold tracking-tight block text-white/95 leading-snug">{namaSekolah}</span>
            <span className="text-[9px] uppercase tracking-widest opacity-60 font-black text-natural-accent block mt-1">Penyusunan Kurikulum</span>
          </div>
        </div>
        
        <div className="space-y-8 flex-1">
          <div className="space-y-4">
            <p className="text-[10px] uppercase tracking-widest opacity-40 font-black">Utama</p>
            <button className="w-full text-left px-4 py-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3 text-sm font-medium transition-all hover:bg-white/10 group">
              <span className="opacity-60 group-hover:scale-110 transition-transform">📂</span> Capaian Pembelajaran
            </button>
            <button 
              onClick={() => { if (result) setActiveTab('tp'); }}
              disabled={!result}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-all ${!result ? 'opacity-30 cursor-not-allowed' : activeTab === 'tp' ? 'bg-[#5d5d3f]' : 'hover:bg-white/5 opacity-70'}`}
            >
              <span>🎯</span> Tujuan Pembelajaran
            </button>
            <button 
              onClick={() => { if (result) setActiveTab('ma'); }}
              disabled={!result}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-all ${!result ? 'opacity-30 cursor-not-allowed' : activeTab === 'ma' ? 'bg-[#5d5d3f]' : 'hover:bg-white/5 opacity-70'}`}
            >
              <span>📄</span> Modul Ajar
            </button>
            <button 
              onClick={() => { if (result) setActiveTab('materi'); }}
              disabled={!result}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-all ${!result ? 'opacity-30 cursor-not-allowed' : activeTab === 'materi' ? 'bg-[#5d5d3f]' : 'hover:bg-white/5 opacity-70'}`}
            >
              <span>📚</span> Materi Ajar
            </button>
            <button 
              onClick={() => { if (result) setActiveTab('slide'); }}
              disabled={!result}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-all ${!result ? 'opacity-30 cursor-not-allowed' : activeTab === 'slide' ? 'bg-[#5d5d3f]' : 'hover:bg-white/5 opacity-70'}`}
            >
              <span>📊</span> Slide Presentasi
            </button>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] uppercase tracking-widest opacity-40 font-black">Arsip Kamu</p>
            <div className="flex items-center gap-2 px-4 py-1 text-xs opacity-50 italic">
              <div className="w-1 h-1 rounded-full bg-white opacity-40" />
              Belum ada arsip
            </div>
          </div>
        </div>

        <div className="mt-auto pt-8 border-t border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-natural-muted/40 flex items-center justify-center text-xs border border-white/10 font-black shadow-inner">
              GA
            </div>
            <div>
              <p className="text-xs font-bold leading-none mb-1">Guru AI Studio</p>
              <p className="text-[10px] opacity-40 italic tracking-wide">Penyusun Kurikulum</p>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Header */}
        <header className="h-24 bg-white border-b border-natural-border flex items-center justify-between px-10 shadow-sm z-10">
          <div className="flex items-center gap-3">
            {customLogo ? (
              <img src={customLogo} alt="Logo Sekolah" className="w-10 h-10 object-contain rounded-lg flex-shrink-0 bg-white p-0.5 border" referrerPolicy="no-referrer" />
            ) : (
              <SMKPeristekLogo className="w-10 h-10 flex-shrink-0" />
            )}
            <div>
              <h1 className="text-xl md:text-2xl font-serif text-natural-sidebar italic leading-none mb-1.5">
                Penyusunan TP & MA <span className="text-sm font-sans font-normal opacity-60 not-italic hidden sm:inline">| {namaSekolah}</span>
              </h1>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-natural-muted font-black uppercase tracking-widest">Kurikulum Merdeka 2025</span>
                <Circle className="w-1 h-1 fill-natural-border text-natural-border" />
                <span className="text-[10px] text-natural-accent font-black uppercase tracking-widest">SMK PERISTEK</span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-4">
            {result && (
              <>
                <button 
                  onClick={() => handleCopy(JSON.stringify(result, null, 2))}
                  className="px-6 py-2.5 border border-natural-muted text-natural-muted rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-natural-secondary transition-all active:scale-95 hidden sm:block"
                >
                  Salinan JSON
                </button>
                <button 
                  onClick={exportToDocx}
                  className="px-6 py-2.5 bg-white border border-natural-border text-natural-sidebar rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm hover:bg-natural-secondary transition-all flex items-center gap-2 active:scale-95"
                >
                  <Download className="w-3 h-3" /> Export DOCX
                </button>
                <button 
                  onClick={exportToPptx}
                  className="px-6 py-2.5 bg-[#D97B51] text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm hover:bg-[#c96a40] transition-all flex items-center gap-2 active:scale-95"
                >
                  <Presentation className="w-3 h-3" /> Export PPTX
                </button>
              </>
            )}
            <button 
              disabled={loading || !cpInput.trim()}
              onClick={handleGenerate}
              className="px-8 py-2.5 bg-natural-accent text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl shadow-natural-accent/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:scale-100"
            >
              {loading ? "Memproses..." : "Finalisasi MA"}
            </button>
          </div>
        </header>

        {/* Content Workspace */}
        <div className="flex-1 overflow-y-auto bg-natural-secondary p-8 lg:p-10">
          <div className="max-w-6xl mx-auto grid xl:grid-cols-12 gap-8 items-start">
            
            {/* Input Panel */}
            <section className="xl:col-span-5 flex flex-col gap-6">
              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-natural-border flex flex-col gap-6">
                <div>
                  <h3 className="font-serif text-2xl italic text-natural-sidebar mb-6">Informasi Dasar</h3>
                  <div className="grid gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-widest font-black text-natural-muted px-1">Nama Guru</label>
                      <input 
                        type="text" 
                        value={namaGuru}
                        onChange={(e) => setNamaGuru(e.target.value)}
                        placeholder="Contoh: Budi Sudarsono, S.Pd"
                        className="w-full px-4 py-2.5 rounded-xl bg-natural-bg border border-natural-border text-sm focus:outline-none focus:ring-2 focus:ring-natural-muted/20 transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase tracking-widest font-black text-natural-muted px-1">Mata Pelajaran</label>
                        <input 
                          type="text" 
                          value={mapel}
                          onChange={(e) => setMapel(e.target.value)}
                          placeholder="Contoh: Fisika"
                          className="w-full px-4 py-2.5 rounded-xl bg-natural-bg border border-natural-border text-sm focus:outline-none focus:ring-2 focus:ring-natural-muted/20 transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase tracking-widest font-black text-natural-muted px-1">Tingkat / Fase</label>
                        <select 
                          value={fase}
                          onChange={(e) => setFase(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl bg-natural-bg border border-natural-border text-sm focus:outline-none focus:ring-2 focus:ring-natural-muted/20 transition-all"
                        >
                          {['A', 'B', 'C', 'D', 'E', 'F'].map(f => (
                            <option key={f} value={f}>Fase {f}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-natural-border/40 pt-4 mt-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] uppercase tracking-widest font-black text-natural-muted px-1">Nama Institusi / Sekolah</label>
                        {customLogo && (
                          <button 
                            onClick={() => { setCustomLogo(null); setNamaSekolah('SMK PERISTEK KAB. TEGAL'); }}
                            className="text-[9px] text-[#D97B51] hover:underline uppercase tracking-normal"
                          >
                            Reset ke SMK PERISTEK
                          </button>
                        )}
                      </div>
                      <input 
                        type="text" 
                        value={namaSekolah}
                        onChange={(e) => setNamaSekolah(e.target.value)}
                        placeholder="Contoh: SMK PERISTEK KAB. TEGAL"
                        className="w-full px-4 py-2.5 rounded-xl bg-natural-bg border border-natural-border text-sm focus:outline-none focus:ring-2 focus:ring-natural-muted/20 transition-all"
                      />
                    </div>
                    
                    <div className="space-y-1.5 rounded-2xl bg-natural-secondary/60 p-3 border border-natural-border/40 mt-1">
                      <label className="text-[10px] uppercase tracking-widest font-black text-natural-muted block mb-1">Logo Sekolah Anda (Opsional)</label>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-xl border border-natural-border/60 flex items-center justify-center overflow-hidden flex-shrink-0">
                          {customLogo ? (
                            <img src={customLogo} alt="Preview Logo" className="w-10 h-10 object-contain" referrerPolicy="no-referrer" />
                          ) : (
                            <SMKPeristekLogo className="w-10 h-10" />
                          )}
                        </div>
                        <div className="flex-1">
                          <input 
                            type="file" 
                            accept="image/*"
                            id="school-logo-file-input"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setCustomLogo(reader.result as string);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                          <label 
                            htmlFor="school-logo-file-input"
                            className="inline-block px-4 py-1.5 bg-white border border-natural-border hover:bg-natural-secondary rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer text-natural-sidebar active:scale-95 transition-all shadow-sm"
                          >
                            {customLogo ? "Ubah Logo" : "Upload File"}
                          </label>
                          <p className="text-[9px] text-natural-muted mt-1 leading-snug">Drag / Pilih berkas PNG/JPEG/SVG.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col flex-1 min-h-[300px]">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-serif text-2xl italic text-natural-sidebar">Capaian Pembelajaran (CP)</h3>
                    <div className="flex gap-2">
                      <button 
                        onClick={setExample}
                        className="text-[10px] font-black uppercase tracking-widest text-natural-accent hover:underline flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" /> Contoh
                      </button>
                    </div>
                  </div>
                  
                  <textarea 
                    className="flex-1 w-full p-6 rounded-2xl bg-natural-bg border border-natural-border text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-natural-muted/20 resize-none transition-all placeholder:italic placeholder:opacity-50"
                    placeholder="Tempelkan elemen CP di sini..."
                    value={cpInput}
                    onChange={(e) => setCpInput(e.target.value)}
                  />
                  
                  <div className="mt-6 p-4 bg-natural-bg rounded-2xl border-l-4 border-natural-accent text-[11px] text-natural-muted leading-relaxed flex gap-3">
                    <Info className="w-5 h-5 flex-shrink-0 text-natural-accent opacity-50" />
                    <p className="italic font-medium">
                      <span className="font-black uppercase not-italic tracking-tighter text-natural-accent">Tip:</span> AI akan menyesuaikan konten dengan Fase yang Anda pilih di atas.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Results Panel */}
            <section className="xl:col-span-7 flex flex-col gap-8 min-h-[500px]">
              <AnimatePresence mode="wait">
                {!result && !loading && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white/40 border border-dashed border-natural-border rounded-[2rem]"
                  >
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-6 shadow-sm border border-natural-border">
                      <Target className="w-10 h-10 text-natural-muted/30" />
                    </div>
                    <h3 className="font-serif text-2xl italic text-natural-sidebar">Siap Merancang</h3>
                    <p className="text-natural-muted text-sm mt-3 max-w-sm leading-relaxed px-4">
                      Hasil rumusan TP dan draf Modul Ajar akan muncul di sini. Masukkan CP Anda untuk memulai.
                    </p>
                  </motion.div>
                )}

                {loading && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 flex flex-col items-center justify-center p-12 text-center"
                  >
                    <div className="relative mb-8">
                      <div className="w-24 h-24 border-[6px] border-natural-border/30 rounded-full" />
                      <div className="absolute inset-0 w-24 h-24 border-[6px] border-natural-accent rounded-full border-t-transparent animate-spin" />
                    </div>
                    <h3 className="font-serif text-3xl italic text-natural-sidebar mb-3">AI Sedang Meramu...</h3>
                    <div className="flex items-center gap-1 justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-natural-accent animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-natural-accent animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-natural-accent animate-bounce" />
                    </div>
                  </motion.div>
                )}

                {result && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col gap-8 w-full"
                  >
                    {/* Unified Premium Tab Selector */}
                    <div className="flex p-1 bg-white border border-natural-border rounded-2xl shadow-sm self-start w-full max-w-lg">
                      {[
                        { id: 'tp', label: 'Tujuan (TP)', icon: '🎯' },
                        { id: 'ma', label: 'Modul (MA)', icon: '📄' },
                        { id: 'materi', label: 'Materi Ajar', icon: '📚' },
                        { id: 'slide', label: 'Slide (PPTX)', icon: '📊' }
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as any)}
                          className={`flex-1 py-2.5 text-center rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === tab.id ? 'bg-natural-sidebar text-white shadow-sm' : 'text-natural-muted hover:text-natural-sidebar'}`}
                        >
                          <span>{tab.icon}</span>
                          <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* TP Tab Content */}
                    {activeTab === 'tp' && (
                      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-natural-border animate-in fade-in duration-300">
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="font-serif text-2xl italic text-natural-sidebar">Rumusan Tujuan Pembelajaran (TP)</h3>
                        </div>

                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                          {result.tp.map((tp, i) => (
                            <div key={tp.kode} className="p-4 rounded-2xl border border-natural-border bg-natural-bg flex items-start gap-4 group hover:border-natural-accent/40 transition-all shadow-sm shadow-black/[0.02]">
                              <div className="mt-1 w-5 h-5 rounded-lg border-2 border-natural-muted/30 flex items-center justify-center text-[10px] font-black text-natural-muted/60 bg-white shadow-inner">
                                {i + 1}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium leading-relaxed text-natural-text">{tp.narasi}</p>
                                <div className="flex gap-2 mt-2">
                                  <span className="text-[9px] text-natural-muted uppercase font-black tracking-tighter bg-natural-secondary px-2 py-0.5 rounded-md border border-natural-border/50">
                                    {tp.kode}
                                  </span>
                                  <span className="text-[9px] text-natural-accent uppercase font-black tracking-tighter bg-natural-accent/5 px-2 py-0.5 rounded-md border border-natural-accent/10">
                                    Terumuskan
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-8 bg-natural-sidebar p-8 rounded-3xl shadow-xl text-white flex justify-between items-center group cursor-pointer hover:bg-natural-sidebar/95 transition-all" onClick={() => setActiveTab('ma')}>
                          <div>
                            <h4 className="font-serif text-2xl italic mb-1 tracking-tight">Siap dengan Modul Ajar?</h4>
                            <p className="text-xs opacity-60 font-medium">Klik tab Modul (MA) di atas atau di sini untuk melihat draf lengkap kegiatan pembelajaran.</p>
                          </div>
                          <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center group-hover:translate-x-2 transition-transform">
                            <ChevronRight className="w-6 h-6" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MA Preview Rendering */}
                    {activeTab === 'ma' && renderMA(result.ma)}

                    {/* Materi Ajar Preview Rendering */}
                    {activeTab === 'materi' && renderMateri(result.materi_ajar)}

                    {/* Slide Presentation Preview Rendering */}
                    {activeTab === 'slide' && renderSlides(result.slide_presentasi)}
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>
        </div>

        {/* Status Bar */}
        <footer className="h-12 bg-white border-t border-natural-border px-10 flex items-center justify-between text-[10px] text-natural-muted font-black tracking-widest uppercase">
          <div className="flex gap-8">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 shadow-sm shadow-green-200"></span> 
              Sistem Aktif
            </span>
            <span className="opacity-50">Versi 2.0 &bull; Natural Tones Theme</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-natural-accent transition-colors">Panduan</a>
            <a href="#" className="hover:text-natural-accent transition-colors">Kebijakan</a>
          </div>
        </footer>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e5d1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d97b51;
        }
      `}</style>
    </div>
  );
}

