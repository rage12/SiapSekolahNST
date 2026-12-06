import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { OBSERVATIONS, SUBTESTS } from '../data/nstData';
import { InstitutionProfile, StudentAssessment } from '../types/nst';
import { evaluateNstAssessment, formatDateId } from './nstScoring';

function normalizeModernCssColors(cssText: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return cssText;

  return cssText.replace(/(?:oklch|oklab|lab|lch)\([^)]+\)/gi, (match) => {
    try {
      ctx.fillStyle = '#000000';
      ctx.fillStyle = match;
      return ctx.fillStyle;
    } catch {
      return '#0f172a';
    }
  });
}

export async function exportReportElementToPdf(
  element: HTMLElement,
  studentName: string
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    onclone: (clonedDoc) => {
      const sanitizedRules: string[] = [];
      Array.from(clonedDoc.styleSheets).forEach((sheet) => {
        try {
          const rules = Array.from(sheet.cssRules || []);
          const cssText = rules.map((r) => r.cssText).join('\n');
          if (cssText) {
            sanitizedRules.push(normalizeModernCssColors(cssText));
          }
          if (sheet.ownerNode instanceof HTMLLinkElement) {
            sheet.ownerNode.disabled = true;
          }
        } catch {
          // Ignore cross-origin stylesheets (e.g. Google Fonts)
        }
      });

      clonedDoc.querySelectorAll('style').forEach((styleEl) => {
        if (styleEl.textContent) {
          styleEl.textContent = normalizeModernCssColors(styleEl.textContent);
        }
      });

      if (sanitizedRules.length > 0) {
        const patchedStyle = clonedDoc.createElement('style');
        patchedStyle.textContent = sanitizedRules.join('\n');
        clonedDoc.head.appendChild(patchedStyle);
      }

      clonedDoc.querySelectorAll<HTMLElement>('[style]').forEach((el) => {
        const inlineStyle = el.getAttribute('style');
        if (inlineStyle && /(oklch|oklab|lab|lch)\(/i.test(inlineStyle)) {
          el.setAttribute('style', normalizeModernCssColors(inlineStyle));
        }
      });
    },
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const printableWidth = pageWidth - margin * 2;
  const printableHeight = pageHeight - margin * 2;

  const imgHeight = (canvas.height * printableWidth) / canvas.width;
  let heightLeft = imgHeight;
  let positionY = margin;

  pdf.addImage(imgData, 'PNG', margin, positionY, printableWidth, imgHeight, undefined, 'FAST');
  heightLeft -= printableHeight;

  while (heightLeft > 1) {
    positionY = margin - (imgHeight - heightLeft);
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', margin, positionY, printableWidth, imgHeight, undefined, 'FAST');
    heightLeft -= printableHeight;
  }

  const safeName = (studentName || 'peserta')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  pdf.save(`laporan-nst-${safeName || 'peserta'}.pdf`);
}

const OBS_TEXT: Record<number, string> = {
  1: 'Perlu Bimbingan Intensif',
  2: 'Mulai Berkembang',
  3: 'Cukup Matang',
  4: 'Sangat Matang',
};

function getSubtestQual(score: number): string {
  if (score >= 7) return 'Sangat Baik';
  if (score >= 6) return 'Matang (Memenuhi)';
  if (score === 5) return 'Cukup (Perlu Latihan)';
  return 'Perlu Stimulasi';
}

function drawVectorPsychogram(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  assessment: StudentAssessment
) {
  const padLeft = 10;
  const padRight = 6;
  const padTop = 7;
  const padBottom = 14;
  const plotW = w - padLeft - padRight;
  const plotH = h - padTop - padBottom;
  const stepX = plotW / (SUBTESTS.length - 1);

  const yFor = (val: number) => y + padTop + plotH - (val / 8) * plotH;

  // Card border
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(x, y, w, h, 2, 2, 'FD');

  // Optimal zone (6..8)
  const normY = yFor(6);
  doc.setFillColor(240, 253, 250);
  doc.rect(x + padLeft, y + padTop, plotW, normY - (y + padTop), 'F');

  // Horizontal grid lines
  [0, 2, 4, 6, 8].forEach((tick) => {
    const ty = yFor(tick);
    if (tick === 6) {
      doc.setDrawColor(13, 148, 136);
      doc.setLineWidth(0.4);
      doc.setLineDashPattern([1.5, 1.5], 0);
    } else {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.2);
      doc.setLineDashPattern([], 0);
    }
    doc.line(x + padLeft, ty, x + padLeft + plotW, ty);
    doc.setLineDashPattern([], 0);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(String(tick), x + padLeft - 2.5, ty + 1, { align: 'right' });
  });

  doc.setFontSize(6.5);
  doc.setTextColor(15, 118, 110);
  doc.text('Batas Matang (>= 6)', x + padLeft + plotW, normY - 1.5, { align: 'right' });

  // Vertical guide lines + points
  const pts = SUBTESTS.map((sub, idx) => {
    const score = assessment.scores[sub.id] ?? 0;
    return {
      px: x + padLeft + idx * stepX,
      py: yFor(score),
      score,
      label: `${sub.number}.${sub.shortName}`,
    };
  });

  doc.setDrawColor(241, 245, 249);
  doc.setLineWidth(0.2);
  pts.forEach((p) => {
    doc.line(p.px, y + padTop, p.px, yFor(0));
  });

  // Profile lines
  doc.setDrawColor(15, 118, 110);
  doc.setLineWidth(0.7);
  for (let i = 0; i < pts.length - 1; i++) {
    doc.line(pts[i].px, pts[i].py, pts[i + 1].px, pts[i + 1].py);
  }

  // Points & labels
  pts.forEach((p) => {
    if (p.score < 5) {
      doc.setDrawColor(220, 38, 38);
      doc.setTextColor(220, 38, 38);
    } else if (p.score === 5) {
      doc.setDrawColor(217, 119, 6);
      doc.setTextColor(217, 119, 6);
    } else {
      doc.setDrawColor(15, 118, 110);
      doc.setTextColor(15, 118, 110);
    }

    doc.setFillColor(255, 255, 255);
    doc.setLineWidth(0.6);
    doc.circle(p.px, p.py, 1.4, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(String(p.score), p.px, p.py - 2.6, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(51, 65, 85);
    doc.text(p.label, p.px, yFor(0) + 5.5, { align: 'center' });
  });
}

export function exportReportToPdf(
  assessment: StudentAssessment,
  institution: InstitutionProfile
): void {
  const evaluation = evaluateNstAssessment(assessment);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentW = pageW - margin * 2;
  let cursorY = 14;

  // Kop Lembaga
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 118, 110);
  doc.text('LAPORAN PEMERIKSAAN PSIKOLOGI KESIAPAN SEKOLAH (NST)', margin, cursorY);

  cursorY += 5.5;
  doc.setFontSize(13.5);
  doc.setTextColor(15, 23, 42);
  doc.text(institution.institutionName || 'Layanan Psikologi Perkembangan Anak', margin, cursorY);

  cursorY += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(institution.address || '', margin, cursorY);
  doc.text(
    `Tanggal Cetak: ${formatDateId(new Date().toISOString().slice(0, 10))}`,
    pageW - margin,
    cursorY,
    { align: 'right' }
  );

  cursorY += 3;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.6);
  doc.line(margin, cursorY, pageW - margin, cursorY);

  // Identitas Peserta
  cursorY += 5;
  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'plain',
    styles: { fontSize: 8.5, cellPadding: 1.5, textColor: [15, 23, 42] },
    columnStyles: {
      0: { cellWidth: 34, textColor: [100, 116, 139] },
      1: { cellWidth: 56, fontStyle: 'bold' },
      2: { cellWidth: 36, textColor: [100, 116, 139] },
      3: { cellWidth: 54, fontStyle: 'bold' },
    },
    body: [
      [
        'Nama Lengkap Anak',
        assessment.studentName || '-',
        'Tanggal Tes',
        formatDateId(assessment.testDate),
      ],
      [
        'Jenis Kelamin',
        assessment.gender === 'L' ? 'Laki-laki' : 'Perempuan',
        'Usia Kronologis',
        evaluation.age.formatted,
      ],
      [
        'Tanggal Lahir',
        formatDateId(assessment.birthDate),
        'Asal TK / PAUD',
        assessment.schoolOrigin || '-',
      ],
      [
        'Orang Tua / Wali',
        assessment.parentName || '-',
        'SD Tujuan',
        assessment.targetSchool || '-',
      ],
    ],
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

  // Box Kesimpulan Kelayakan
  const summaryLines = doc.splitTextToSize(evaluation.categorySummary, contentW - 8);
  const boxH = 16 + summaryLines.length * 4;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, cursorY, contentW, boxH, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Keputusan Kelayakan Masuk SD (Norma ${evaluation.normRule.label})`,
    margin + 4,
    cursorY + 5.5
  );
  doc.text('Skor Total NST', pageW - margin - 4, cursorY + 5.5, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  if (evaluation.category === 'SIAP') doc.setTextColor(15, 118, 110);
  else if (evaluation.category === 'DIPERTIMBANGKAN') doc.setTextColor(180, 83, 9);
  else doc.setTextColor(190, 18, 60);
  doc.text(evaluation.categoryLabel, margin + 4, cursorY + 11.5);

  doc.setTextColor(15, 23, 42);
  doc.text(
    `${evaluation.totalScore} / 80 (${evaluation.percentage}%)`,
    pageW - margin - 4,
    cursorY + 11.5,
    { align: 'right' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(summaryLines, margin + 4, cursorY + 17);

  cursorY += boxH + 6;

  // Grafik Psikogram Vector
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Profil Psikogram 10 Aspek Kematangan Belajar (NST)', margin, cursorY);
  cursorY += 3;
  drawVectorPsychogram(doc, margin, cursorY, contentW, 52, assessment);
  cursorY += 58;

  // Tabel 10 Subtes
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Rincian Skor & Kualifikasi 10 Subtes', margin, cursorY);
  cursorY += 2.5;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: {
      fillColor: [248, 250, 252],
      textColor: [71, 85, 105],
      fontStyle: 'bold',
      fontSize: 8,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2,
      textColor: [15, 23, 42],
      lineColor: [241, 245, 249],
      lineWidth: 0.2,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 74, fontStyle: 'bold' },
      2: { cellWidth: 38 },
      3: { cellWidth: 18, halign: 'right' },
      4: { cellWidth: 40 },
    },
    head: [['No', 'Aspek / Subtes', 'Domain', 'Skor', 'Kualifikasi']],
    body: SUBTESTS.map((sub) => {
      const score = assessment.scores[sub.id] ?? 0;
      return [
        String(sub.number),
        sub.name,
        sub.cluster,
        `${score} / 8`,
        getSubtestQual(score),
      ];
    }),
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // Check page break before Observations & Recommendations
  if (cursorY > 225) {
    doc.addPage();
    cursorY = 16;
  }

  // Observasi Non-Kognitif
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Profil Kematangan Sosial-Emosional (Rata-rata: ${evaluation.observationAverage}/4)`,
    margin,
    cursorY
  );
  cursorY += 2.5;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 2,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    columnStyles: {
      0: { cellWidth: 120 },
      1: { cellWidth: 60, halign: 'right', fontStyle: 'bold', textColor: [15, 23, 42] },
    },
    body: OBSERVATIONS.map((obs) => {
      const lvl = assessment.observations[obs.id] ?? 3;
      return [obs.label, `${lvl}/4 · ${OBS_TEXT[lvl]}`];
    }),
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // Catatan Klinis
  if (cursorY > 245) {
    doc.addPage();
    cursorY = 16;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Catatan Klinis Penguji', margin, cursorY);
  cursorY += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const notesText =
    assessment.examinerNotes?.trim() ||
    'Tidak ada catatan tambahan khusus selama sesi pemeriksaan.';
  const noteLines = doc.splitTextToSize(notesText, contentW);
  doc.text(noteLines, margin, cursorY);
  cursorY += noteLines.length * 4 + 5;

  // Rekomendasi
  const printRecSection = (title: string, items: string[]) => {
    if (cursorY > 255) {
      doc.addPage();
      cursorY = 16;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, cursorY);
    cursorY += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    items.forEach((rec) => {
      const lines = doc.splitTextToSize(`• ${rec}`, contentW - 2);
      if (cursorY + lines.length * 4 > 275) {
        doc.addPage();
        cursorY = 16;
      }
      doc.text(lines, margin + 2, cursorY);
      cursorY += lines.length * 4 + 1.5;
    });
    cursorY += 3;
  };

  printRecSection('Rekomendasi untuk Orang Tua', evaluation.recommendationsForParents);
  printRecSection('Rekomendasi untuk Pihak Sekolah', evaluation.recommendationsForSchool);

  // Tanda Tangan
  if (cursorY > 250) {
    doc.addPage();
    cursorY = 20;
  } else {
    cursorY += 4;
  }

  const sigX = pageW - margin - 32;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Pemeriksa / Penanggung Jawab,', sigX, cursorY, { align: 'center' });

  cursorY += 18;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(institution.examinerName || 'Psikolog Pemeriksa', sigX, cursorY, { align: 'center' });

  cursorY += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(institution.examinerTitle || '', sigX, cursorY, { align: 'center' });
  cursorY += 3.8;
  doc.text(institution.licenseNumber || '', sigX, cursorY, { align: 'center' });

  const safeName = (assessment.studentName || 'peserta')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  doc.save(`laporan-nst-${safeName || 'peserta'}.pdf`);
}
