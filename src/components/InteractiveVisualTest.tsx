import { ArrowRight, CheckCircle2, Eye, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SubtestId } from '../types/nst';

interface VisualOption {
  id: string;
  label: string;
  renderSvg: () => React.ReactNode;
}

interface VisualQuestion {
  id: string;
  prompt: string;
  stimulusSvg?: () => React.ReactNode;
  memoryPreviewItems?: string[];
  options: VisualOption[];
  correctId: string;
}

interface VisualSubtestModule {
  subtestId: SubtestId;
  title: string;
  subtitle: string;
  questions: VisualQuestion[];
}

const SHAPE_SVG = {
  circle: (color = '#0f766e', r = 20) => (
    <svg viewBox="0 0 64 64" className="w-14 h-14">
      <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="3.5" />
    </svg>
  ),
  square: (color = '#0f766e', size = 36) => (
    <svg viewBox="0 0 64 64" className="w-14 h-14">
      <rect
        x={(64 - size) / 2}
        y={(64 - size) / 2}
        width={size}
        height={size}
        fill="none"
        stroke={color}
        strokeWidth="3.5"
      />
    </svg>
  ),
  triangle: (color = '#0f766e') => (
    <svg viewBox="0 0 64 64" className="w-14 h-14">
      <polygon points="32,12 52,50 12,50" fill="none" stroke={color} strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  ),
  diamond: (color = '#0f766e') => (
    <svg viewBox="0 0 64 64" className="w-14 h-14">
      <polygon points="32,10 54,32 32,54 10,32" fill="none" stroke={color} strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  ),
  star: (color = '#0f766e') => (
    <svg viewBox="0 0 64 64" className="w-14 h-14">
      <polygon
        points="32,10 38,24 53,26 42,36 45,51 32,44 19,51 22,36 11,26 26,24"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  ),
  hexagon: (color = '#0f766e') => (
    <svg viewBox="0 0 64 64" className="w-14 h-14">
      <polygon
        points="32,10 50,21 50,43 32,54 14,43 14,21"
        fill="none"
        stroke={color}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  ),
};

function renderDots(count: number) {
  const coords: [number, number][] = [
    [20, 20], [44, 20], [20, 44], [44, 44],
    [32, 32], [32, 16], [32, 48], [14, 32], [50, 32],
  ];
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14">
      {coords.slice(0, count).map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="4.5" fill="#0f766e" />
      ))}
    </svg>
  );
}

export const VISUAL_MODULES: VisualSubtestModule[] = [
  {
    subtestId: 'pengamatan_bentuk',
    title: 'Subtes 1: Pengamatan Bentuk',
    subtitle: 'Pilih bentuk yang SAMA PERSIS dengan gambar contoh di atas.',
    questions: [
      {
        id: 'pb-1',
        prompt: 'Temukan bentuk yang sama persis dengan contoh:',
        stimulusSvg: () => (
          <svg viewBox="0 0 80 80" className="w-20 h-20">
            <rect x="16" y="16" width="48" height="48" fill="none" stroke="#0f172a" strokeWidth="3.5" />
            <circle cx="40" cy="40" r="10" fill="#0f766e" />
          </svg>
        ),
        options: [
          {
            id: 'a',
            label: 'Pilihan A',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <rect x="24" y="24" width="16" height="16" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Pilihan B',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="32" cy="32" r="8" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Pilihan C',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <circle cx="32" cy="32" r="22" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="32" cy="32" r="8" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Pilihan D',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,52 10,52" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="32" cy="38" r="7" fill="#0f766e" />
              </svg>
            ),
          },
        ],
        correctId: 'b',
      },
      {
        id: 'pb-2',
        prompt: 'Perhatikan arah panah dan garisnya. Mana yang sama persis?',
        stimulusSvg: () => (
          <svg viewBox="0 0 80 80" className="w-20 h-20">
            <line x1="16" y1="40" x2="60" y2="40" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <polyline points="46,24 62,40 46,56" fill="none" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ),
        options: [
          {
            id: 'a',
            label: 'Kiri',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="14" y1="32" x2="50" y2="32" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
                <polyline points="26,18 12,32 26,46" fill="none" stroke="#0f766e" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Atas',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="32" y1="14" x2="32" y2="50" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
                <polyline points="18,26 32,12 46,26" fill="none" stroke="#0f766e" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Kanan',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="12" y1="32" x2="48" y2="32" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
                <polyline points="36,18 50,32 36,46" fill="none" stroke="#0f766e" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Bawah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="32" y1="12" x2="32" y2="48" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
                <polyline points="18,36 32,50 46,36" fill="none" stroke="#0f766e" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            ),
          },
        ],
        correctId: 'c',
      },
      {
        id: 'pb-3',
        prompt: 'Cari gambar dengan letak titik yang tepat sama:',
        stimulusSvg: () => (
          <svg viewBox="0 0 80 80" className="w-20 h-20">
            <polygon points="40,12 68,64 12,64" fill="none" stroke="#0f172a" strokeWidth="3.5" />
            <circle cx="40" cy="48" r="5" fill="#0f766e" />
          </svg>
        ),
        options: [
          {
            id: 'a',
            label: 'Titik atas',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,52 10,52" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="32" cy="24" r="4" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Titik luar',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,52 10,52" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="52" cy="18" r="4" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Titik bawah tengah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,52 10,52" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="32" cy="40" r="4" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Dua titik',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,52 10,52" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="26" cy="42" r="4" fill="#0f766e" />
                <circle cx="38" cy="42" r="4" fill="#0f766e" />
              </svg>
            ),
          },
        ],
        correctId: 'c',
      },
      {
        id: 'pb-4',
        prompt: 'Temukan huruf/simbol cermin yang persis sama dengan contoh:',
        stimulusSvg: () => (
          <svg viewBox="0 0 80 80" className="w-20 h-20">
            <text x="40" y="54" textAnchor="middle" className="text-[46px] font-bold fill-slate-900 font-display">
              b
            </text>
          </svg>
        ),
        options: [
          {
            id: 'a',
            label: 'd',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <text x="32" y="44" textAnchor="middle" className="text-[36px] font-bold fill-slate-900">d</text>
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'p',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <text x="32" y="44" textAnchor="middle" className="text-[36px] font-bold fill-slate-900">p</text>
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'q',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <text x="32" y="44" textAnchor="middle" className="text-[36px] font-bold fill-slate-900">q</text>
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'b',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <text x="32" y="44" textAnchor="middle" className="text-[36px] font-bold fill-teal-700">b</text>
              </svg>
            ),
          },
        ],
        correctId: 'd',
      },
      {
        id: 'pb-5',
        prompt: 'Mana gambar yang memiliki jumlah garis miring yang sama?',
        stimulusSvg: () => (
          <svg viewBox="0 0 80 80" className="w-20 h-20">
            <rect x="14" y="14" width="52" height="52" fill="none" stroke="#0f172a" strokeWidth="3.5" />
            <line x1="14" y1="66" x2="66" y2="14" stroke="#0f766e" strokeWidth="3.5" />
          </svg>
        ),
        options: [
          {
            id: 'a',
            label: 'Diagonal kanan atas',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <line x1="12" y1="52" x2="52" y2="12" stroke="#0f766e" strokeWidth="3" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Silang',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <line x1="12" y1="52" x2="52" y2="12" stroke="#0f766e" strokeWidth="3" />
                <line x1="12" y1="12" x2="52" y2="52" stroke="#0f766e" strokeWidth="3" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Diagonal kiri atas',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <line x1="12" y1="12" x2="52" y2="52" stroke="#0f766e" strokeWidth="3" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Garis tengah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <line x1="12" y1="32" x2="52" y2="32" stroke="#0f766e" strokeWidth="3" />
              </svg>
            ),
          },
        ],
        correctId: 'a',
      },
      {
        id: 'pb-6',
        prompt: 'Pilih bentuk segienam (heksagon) yang sama persis:',
        stimulusSvg: () => SHAPE_SVG.hexagon('#0f172a'),
        options: [
          { id: 'a', label: 'Belah Ketupat', renderSvg: () => SHAPE_SVG.diamond() },
          { id: 'b', label: 'Segienam', renderSvg: () => SHAPE_SVG.hexagon() },
          { id: 'c', label: 'Bintang', renderSvg: () => SHAPE_SVG.star() },
          { id: 'd', label: 'Lingkaran', renderSvg: () => SHAPE_SVG.circle() },
        ],
        correctId: 'b',
      },
      {
        id: 'pb-7',
        prompt: 'Temukan kombinasi dua bentuk yang sama dengan contoh:',
        stimulusSvg: () => (
          <svg viewBox="0 0 80 80" className="w-20 h-20">
            <circle cx="40" cy="40" r="24" fill="none" stroke="#0f172a" strokeWidth="3.5" />
            <polygon points="40,22 54,50 26,50" fill="none" stroke="#0f766e" strokeWidth="3" />
          </svg>
        ),
        options: [
          {
            id: 'a',
            label: 'Kotak dalam lingkaran',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <circle cx="32" cy="32" r="20" fill="none" stroke="#0f172a" strokeWidth="3" />
                <rect x="22" y="22" width="20" height="20" fill="none" stroke="#0f766e" strokeWidth="2.5" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Lingkaran dalam segitiga',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,52 10,52" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="32" cy="38" r="9" fill="none" stroke="#0f766e" strokeWidth="2.5" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Segitiga dalam lingkaran',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <circle cx="32" cy="32" r="20" fill="none" stroke="#0f172a" strokeWidth="3" />
                <polygon points="32,18 44,42 20,42" fill="none" stroke="#0f766e" strokeWidth="2.5" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Segitiga terbalik',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <circle cx="32" cy="32" r="20" fill="none" stroke="#0f172a" strokeWidth="3" />
                <polygon points="20,22 44,22 32,46" fill="none" stroke="#0f766e" strokeWidth="2.5" />
              </svg>
            ),
          },
        ],
        correctId: 'c',
      },
      {
        id: 'pb-8',
        prompt: 'Cari pola kotak dengan arsiran sudut yang tepat sama:',
        stimulusSvg: () => (
          <svg viewBox="0 0 80 80" className="w-20 h-20">
            <rect x="14" y="14" width="52" height="52" fill="none" stroke="#0f172a" strokeWidth="3.5" />
            <line x1="40" y1="14" x2="40" y2="66" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="14" y1="40" x2="66" y2="40" stroke="#0f172a" strokeWidth="2.5" />
            <rect x="40" y="14" width="26" height="26" fill="#0f766e" />
          </svg>
        ),
        options: [
          {
            id: 'a',
            label: 'Kiri atas',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <line x1="32" y1="12" x2="32" y2="52" stroke="#0f172a" strokeWidth="2" />
                <line x1="12" y1="32" x2="52" y2="32" stroke="#0f172a" strokeWidth="2" />
                <rect x="12" y="12" width="20" height="20" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Kanan atas',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <line x1="32" y1="12" x2="32" y2="52" stroke="#0f172a" strokeWidth="2" />
                <line x1="12" y1="32" x2="52" y2="32" stroke="#0f172a" strokeWidth="2" />
                <rect x="32" y="12" width="20" height="20" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Kanan bawah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <line x1="32" y1="12" x2="32" y2="52" stroke="#0f172a" strokeWidth="2" />
                <line x1="12" y1="32" x2="52" y2="32" stroke="#0f172a" strokeWidth="2" />
                <rect x="32" y="32" width="20" height="20" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Kiri bawah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <line x1="32" y1="12" x2="32" y2="52" stroke="#0f172a" strokeWidth="2" />
                <line x1="12" y1="32" x2="52" y2="32" stroke="#0f172a" strokeWidth="2" />
                <rect x="12" y="32" width="20" height="20" fill="#0f766e" />
              </svg>
            ),
          },
        ],
        correctId: 'b',
      },
    ],
  },
  {
    subtestId: 'besar_jumlah',
    title: 'Subtes 3: Besar, Jumlah & Perbandingan',
    subtitle: 'Bandingkan ukuran, panjang, dan banyaknya benda pada setiap pilihan.',
    questions: [
      {
        id: 'bj-1',
        prompt: 'Pilih lingkaran yang PALING BESAR:',
        options: [
          { id: 'a', label: 'Kecil', renderSvg: () => SHAPE_SVG.circle('#0f766e', 9) },
          { id: 'b', label: 'Sedang', renderSvg: () => SHAPE_SVG.circle('#0f766e', 15) },
          { id: 'c', label: 'Paling Besar', renderSvg: () => SHAPE_SVG.circle('#0f766e', 24) },
          { id: 'd', label: 'Agak Kecil', renderSvg: () => SHAPE_SVG.circle('#0f766e', 12) },
        ],
        correctId: 'c',
      },
      {
        id: 'bj-2',
        prompt: 'Pilih kotak dengan titik PALING BANYAK:',
        options: [
          { id: 'a', label: '3 titik', renderSvg: () => renderDots(3) },
          { id: 'b', label: '7 titik', renderSvg: () => renderDots(7) },
          { id: 'c', label: '5 titik', renderSvg: () => renderDots(5) },
          { id: 'd', label: '4 titik', renderSvg: () => renderDots(4) },
        ],
        correctId: 'b',
      },
      {
        id: 'bj-3',
        prompt: 'Pilih garis yang PALING PANJANG:',
        options: [
          {
            id: 'a',
            label: 'Pendek',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="20" y1="32" x2="44" y2="32" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Sedang',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="14" y1="32" x2="50" y2="32" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Panjang',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="6" y1="32" x2="58" y2="32" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Sangat Pendek',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="25" y1="32" x2="39" y2="32" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
              </svg>
            ),
          },
        ],
        correctId: 'c',
      },
      {
        id: 'bj-4',
        prompt: 'Pilih kumpulan titik yang berjumlah SAMA dengan 4 titik:',
        stimulusSvg: () => renderDots(4),
        options: [
          { id: 'a', label: '2 titik', renderSvg: () => renderDots(2) },
          { id: 'b', label: '6 titik', renderSvg: () => renderDots(6) },
          { id: 'c', label: '4 titik', renderSvg: () => renderDots(4) },
          { id: 'd', label: '5 titik', renderSvg: () => renderDots(5) },
        ],
        correctId: 'c',
      },
      {
        id: 'bj-5',
        prompt: 'Pilih kotak yang memiliki titik PALING SEDIKIT:',
        options: [
          { id: 'a', label: '6 titik', renderSvg: () => renderDots(6) },
          { id: 'b', label: '2 titik', renderSvg: () => renderDots(2) },
          { id: 'c', label: '5 titik', renderSvg: () => renderDots(5) },
          { id: 'd', label: '4 titik', renderSvg: () => renderDots(4) },
        ],
        correctId: 'b',
      },
      {
        id: 'bj-6',
        prompt: 'Jika 3 apel ditambah 2 apel, mana gambar yang menunjukkan jumlah totalnya?',
        options: [
          { id: 'a', label: '4', renderSvg: () => renderDots(4) },
          { id: 'b', label: '5', renderSvg: () => renderDots(5) },
          { id: 'c', label: '6', renderSvg: () => renderDots(6) },
          { id: 'd', label: '3', renderSvg: () => renderDots(3) },
        ],
        correctId: 'b',
      },
      {
        id: 'bj-7',
        prompt: 'Pilih batang yang PALING TINGGI:',
        options: [
          {
            id: 'a',
            label: 'Rendah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="24" y="38" width="16" height="18" fill="#0f766e" rx="2" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Sedang',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="24" y="24" width="16" height="32" fill="#0f766e" rx="2" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Sangat Rendah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="24" y="44" width="16" height="12" fill="#0f766e" rx="2" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Paling Tinggi',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="24" y="8" width="16" height="48" fill="#0f766e" rx="2" />
              </svg>
            ),
          },
        ],
        correctId: 'd',
      },
      {
        id: 'bj-8',
        prompt: 'Mana yang menunjukkan "SETENGAH" bagian kotak yang diwarnai?',
        options: [
          {
            id: 'a',
            label: 'Seperempat',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <rect x="12" y="12" width="20" height="20" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Setengah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
                <rect x="12" y="12" width="20" height="40" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Penuh',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="#0f766e" stroke="#0f172a" strokeWidth="3" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Kosong',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="#0f172a" strokeWidth="3" />
              </svg>
            ),
          },
        ],
        correctId: 'b',
      },
    ],
  },
  {
    subtestId: 'berpikir_kritis',
    title: 'Subtes 5: Berpikir Kritis & Logika',
    subtitle: 'Temukan mana gambar yang berbeda kelompok atau melengkapi urutan pola logis.',
    questions: [
      {
        id: 'bk-1',
        prompt: 'Dari 4 gambar ini, mana yang BUKAN termasuk kelompok bentuk lingkaran?',
        options: [
          { id: 'a', label: 'Lingkaran 1', renderSvg: () => SHAPE_SVG.circle('#0f766e', 18) },
          { id: 'b', label: 'Lingkaran 2', renderSvg: () => SHAPE_SVG.circle('#0f766e', 12) },
          { id: 'c', label: 'Persegi', renderSvg: () => SHAPE_SVG.square('#0f766e', 34) },
          { id: 'd', label: 'Lingkaran 3', renderSvg: () => SHAPE_SVG.circle('#0f766e', 22) },
        ],
        correctId: 'c',
      },
      {
        id: 'bk-2',
        prompt: 'Lanjutkan pola urutan ini: Lingkaran → Segitiga → Lingkaran → ...',
        options: [
          { id: 'a', label: 'Segitiga', renderSvg: () => SHAPE_SVG.triangle() },
          { id: 'b', label: 'Kotak', renderSvg: () => SHAPE_SVG.square() },
          { id: 'c', label: 'Lingkaran', renderSvg: () => SHAPE_SVG.circle() },
          { id: 'd', label: 'Bintang', renderSvg: () => SHAPE_SVG.star() },
        ],
        correctId: 'a',
      },
      {
        id: 'bk-3',
        prompt: 'Lanjutkan pola jumlah titik: 1 titik → 2 titik → 3 titik → ...',
        options: [
          { id: 'a', label: '2 titik', renderSvg: () => renderDots(2) },
          { id: 'b', label: '4 titik', renderSvg: () => renderDots(4) },
          { id: 'c', label: '6 titik', renderSvg: () => renderDots(6) },
          { id: 'd', label: '1 titik', renderSvg: () => renderDots(1) },
        ],
        correctId: 'b',
      },
      {
        id: 'bk-4',
        prompt: 'Mana gambar meja yang KAKINYA HILANG satu (janggal)?',
        options: [
          {
            id: 'a',
            label: 'Meja utuh',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="10" y="20" width="44" height="8" fill="#0f766e" />
                <line x1="16" y1="28" x2="16" y2="52" stroke="#0f172a" strokeWidth="4" />
                <line x1="48" y1="28" x2="48" y2="52" stroke="#0f172a" strokeWidth="4" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Meja patah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="10" y="20" width="44" height="8" fill="#0f766e" />
                <line x1="16" y1="28" x2="16" y2="52" stroke="#0f172a" strokeWidth="4" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Meja lengkap 2',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="12" y="22" width="40" height="7" fill="#0f766e" />
                <line x1="18" y1="29" x2="18" y2="50" stroke="#0f172a" strokeWidth="3.5" />
                <line x1="46" y1="29" x2="46" y2="50" stroke="#0f172a" strokeWidth="3.5" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Meja lengkap 3',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <rect x="8" y="18" width="48" height="8" fill="#0f766e" />
                <line x1="14" y1="26" x2="14" y2="52" stroke="#0f172a" strokeWidth="4" />
                <line x1="50" y1="26" x2="50" y2="52" stroke="#0f172a" strokeWidth="4" />
              </svg>
            ),
          },
        ],
        correctId: 'b',
      },
      {
        id: 'bk-5',
        prompt: 'Lanjutkan arah putaran panah: Atas → Kanan → Bawah → ...',
        options: [
          {
            id: 'a',
            label: 'Kiri',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="14" y1="32" x2="50" y2="32" stroke="#0f172a" strokeWidth="3.5" />
                <polyline points="26,18 12,32 26,46" fill="none" stroke="#0f766e" strokeWidth="3.5" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Atas',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="32" y1="14" x2="32" y2="50" stroke="#0f172a" strokeWidth="3.5" />
                <polyline points="18,26 32,12 46,26" fill="none" stroke="#0f766e" strokeWidth="3.5" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Kanan',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="12" y1="32" x2="48" y2="32" stroke="#0f172a" strokeWidth="3.5" />
                <polyline points="36,18 50,32 36,46" fill="none" stroke="#0f766e" strokeWidth="3.5" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Bawah',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <line x1="32" y1="12" x2="32" y2="48" stroke="#0f172a" strokeWidth="3.5" />
                <polyline points="18,36 32,50 46,36" fill="none" stroke="#0f766e" strokeWidth="3.5" />
              </svg>
            ),
          },
        ],
        correctId: 'a',
      },
      {
        id: 'bk-6',
        prompt: 'Mana gambar wajah yang TIDAK memiliki mulut?',
        options: [
          {
            id: 'a',
            label: 'Wajah 1',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <circle cx="32" cy="32" r="20" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="25" cy="27" r="2.5" fill="#0f172a" />
                <circle cx="39" cy="27" r="2.5" fill="#0f172a" />
                <path d="M24 39 Q32 45 40 39" fill="none" stroke="#0f766e" strokeWidth="2.5" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Wajah 2',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <circle cx="32" cy="32" r="20" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="25" cy="27" r="2.5" fill="#0f172a" />
                <circle cx="39" cy="27" r="2.5" fill="#0f172a" />
                <line x1="25" y1="40" x2="39" y2="40" stroke="#0f766e" strokeWidth="2.5" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Tanpa mulut',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <circle cx="32" cy="32" r="20" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="25" cy="27" r="2.5" fill="#0f172a" />
                <circle cx="39" cy="27" r="2.5" fill="#0f172a" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Wajah 4',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <circle cx="32" cy="32" r="20" fill="none" stroke="#0f172a" strokeWidth="3" />
                <circle cx="25" cy="27" r="2.5" fill="#0f172a" />
                <circle cx="39" cy="27" r="2.5" fill="#0f172a" />
                <circle cx="32" cy="40" r="3" fill="none" stroke="#0f766e" strokeWidth="2.5" />
              </svg>
            ),
          },
        ],
        correctId: 'c',
      },
      {
        id: 'bk-7',
        prompt: 'Mana gambar rumah yang TIDAK memiliki pintu?',
        options: [
          {
            id: 'a',
            label: 'Rumah tanpa pintu',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,28 10,28" fill="none" stroke="#0f766e" strokeWidth="3" />
                <rect x="16" y="28" width="32" height="24" fill="none" stroke="#0f172a" strokeWidth="3" />
              </svg>
            ),
          },
          {
            id: 'b',
            label: 'Rumah lengkap 1',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,28 10,28" fill="none" stroke="#0f766e" strokeWidth="3" />
                <rect x="16" y="28" width="32" height="24" fill="none" stroke="#0f172a" strokeWidth="3" />
                <rect x="27" y="38" width="10" height="14" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'c',
            label: 'Rumah lengkap 2',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,28 10,28" fill="none" stroke="#0f766e" strokeWidth="3" />
                <rect x="16" y="28" width="32" height="24" fill="none" stroke="#0f172a" strokeWidth="3" />
                <rect x="20" y="38" width="10" height="14" fill="#0f766e" />
              </svg>
            ),
          },
          {
            id: 'd',
            label: 'Rumah lengkap 3',
            renderSvg: () => (
              <svg viewBox="0 0 64 64" className="w-14 h-14">
                <polygon points="32,10 54,28 10,28" fill="none" stroke="#0f766e" strokeWidth="3" />
                <rect x="16" y="28" width="32" height="24" fill="none" stroke="#0f172a" strokeWidth="3" />
                <rect x="34" y="38" width="10" height="14" fill="#0f766e" />
              </svg>
            ),
          },
        ],
        correctId: 'a',
      },
      {
        id: 'bk-8',
        prompt: 'Mana bentuk yang memiliki jumlah sisi PALING BANYAK?',
        options: [
          { id: 'a', label: 'Segitiga (3 sisi)', renderSvg: () => SHAPE_SVG.triangle() },
          { id: 'b', label: 'Persegi (4 sisi)', renderSvg: () => SHAPE_SVG.square() },
          { id: 'c', label: 'Segienam (6 sisi)', renderSvg: () => SHAPE_SVG.hexagon() },
          { id: 'd', label: 'Belah Ketupat (4 sisi)', renderSvg: () => SHAPE_SVG.diamond() },
        ],
        correctId: 'c',
      },
    ],
  },
];

interface InteractiveVisualTestProps {
  studentName: string;
  onApplyScore: (subtestId: SubtestId, score: number) => void;
  onSwitchToAssessment: () => void;
}

export function InteractiveVisualTest({
  studentName,
  onApplyScore,
  onSwitchToAssessment,
}: InteractiveVisualTestProps) {
  const [selectedModuleIdx, setSelectedModuleIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [appliedSubtests, setAppliedSubtests] = useState<Partial<Record<SubtestId, number>>>({});

  const activeModule = VISUAL_MODULES[selectedModuleIdx];
  const currentQ = activeModule.questions[questionIdx];

  useEffect(() => {
    setQuestionIdx(0);
    setAnswers({});
    setIsFinished(false);
  }, [selectedModuleIdx]);

  const handleSelectOption = (optionId: string) => {
    const nextAnswers = { ...answers, [currentQ.id]: optionId };
    setAnswers(nextAnswers);

    if (questionIdx < activeModule.questions.length - 1) {
      setTimeout(() => setQuestionIdx((i) => i + 1), 160);
    } else {
      setTimeout(() => setIsFinished(true), 160);
    }
  };

  const correctCount = activeModule.questions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctId ? 1 : 0),
    0
  );

  const handleSaveToAssessment = () => {
    onApplyScore(activeModule.subtestId, correctCount);
    setAppliedSubtests((prev) => ({ ...prev, [activeModule.subtestId]: correctCount }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Simulasi Tes Visual Interaktif (Mode Anak)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Peserta aktif: <span className="font-semibold text-slate-900">{studentName || 'Peserta Baru'}</span> ·
              Skor otomatis tersimpan langsung ke formulir NST (skala 0–8).
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {VISUAL_MODULES.map((mod, idx) => (
              <button
                key={mod.subtestId}
                type="button"
                onClick={() => setSelectedModuleIdx(idx)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedModuleIdx === idx
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mod.title.split(':')[0]}
                {appliedSubtests[mod.subtestId] !== undefined
                  ? ` (${appliedSubtests[mod.subtestId]}/8)`
                  : ''}
              </button>
            ))}
          </div>
        </div>

        {!isFinished ? (
          <div className="pt-6 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{activeModule.subtitle}</span>
              <span className="font-mono tabular-nums font-medium text-slate-700">
                Soal {questionIdx + 1} / {activeModule.questions.length}
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 transition-all duration-200"
                style={{
                  width: `${((questionIdx + 1) / activeModule.questions.length) * 100}%`,
                }}
              />
            </div>

            <div className="py-4 text-center space-y-5">
              <h3 className="text-lg font-semibold text-slate-900 text-balance">
                {currentQ.prompt}
              </h3>

              {currentQ.stimulusSvg && (
                <div className="inline-flex flex-col items-center justify-center p-5 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-xs text-slate-500 mb-2 flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> Contoh Soal
                  </span>
                  {currentQ.stimulusSvg()}
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto pt-2">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = answers[currentQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(opt.id)}
                      className={`group flex flex-col items-center justify-center gap-3 p-5 rounded-xl border transition-all min-h-[124px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                        isSelected
                          ? 'border-teal-600 bg-teal-50/60'
                          : 'border-slate-200 bg-white hover:border-teal-500 hover:bg-slate-50'
                      }`}
                    >
                      {opt.renderSvg()}
                      <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">
                        {String.fromCharCode(65 + idx)}. {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center space-y-5 max-w-lg mx-auto">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-teal-50 text-teal-700">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-slate-900">
                {activeModule.title} Selesai
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Anak menjawab benar{' '}
                <span className="font-mono font-semibold text-teal-700 tabular-nums">
                  {correctCount} dari 8
                </span>{' '}
                butir soal visual.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleSaveToAssessment}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                Terapkan Skor ({correctCount}/8) ke Asesmen
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuestionIdx(0);
                  setAnswers({});
                  setIsFinished(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                Ulangi Modul Ini
              </button>
              <button
                type="button"
                onClick={onSwitchToAssessment}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0"
              >
                Lihat Hasil Kalkulator NST
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
