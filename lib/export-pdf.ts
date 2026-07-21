import { jsPDF } from 'jspdf';
import type { Star } from './stars';
import { TIMELINE_EVENTS, CATEGORY_META } from './timeline';

function formatYear(year: number): string {
  return year < 0 ? Math.abs(year) + ' BCE' : year + ' CE';
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

async function fetchImageAsBase64(url: string): Promise<{ data: string; format: 'JPEG' | 'PNG' } | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const format = blob.type.includes('png') ? 'PNG' : 'JPEG';
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64 ? { data: base64, format } : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function drawStarGlow(doc: jsPDF, x: number, y: number, size: number, colorHex: string): void {
  const rgb = hexToRgb(colorHex);
  const cx = x + size / 2;
  const cy = y + size / 2;
  // Outer glow
  doc.setFillColor(rgb.r, rgb.g, rgb.b);
  doc.setGState(doc.GState({ opacity: 0.2 }));
  doc.circle(cx, cy, size / 2, 'F');
  // Mid glow
  doc.setGState(doc.GState({ opacity: 0.4 }));
  doc.circle(cx, cy, size / 3, 'F');
  // Bright core
  doc.setGState(doc.GState({ opacity: 1 }));
  doc.setFillColor(255, 255, 255);
  doc.circle(cx, cy, size / 5, 'F');
}

interface ImageInfo {
  data: string;
  format: 'JPEG' | 'PNG';
  w: number;
  h: number;
}

async function loadStarImage(star: Star): Promise<ImageInfo | null> {
  const result = await fetchImageAsBase64(star.imageUrl);
  if (result) return { ...result, w: 0, h: 0 };
  return null;
}

export async function exportStarPdf(star: Star): Promise<void> {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 42;
  const gutter = 16;
  const colW = (pageW - margin * 2 - gutter) / 2;
  const leftCol = margin;
  const rightCol = margin + colW + gutter;

  // ── Background ──
  doc.setFillColor(10, 14, 35);
  doc.rect(0, 0, pageW, pageH, 'F');

  // ── Top accent bar ──
  doc.setFillColor(251, 191, 36);
  doc.rect(0, 0, pageW, 4, 'F');
  doc.setFillColor(99, 102, 241);
  doc.rect(0, 4, pageW, 1, 'F');

  // ── Header ──
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('STARLIGHT TIME MACHINE', margin, 28);

  doc.setTextColor(140, 150, 180);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('STELLAR INFORMATION SHEET', pageW - margin, 28, { align: 'right' });

  // Divider
  doc.setDrawColor(50, 60, 90);
  doc.setLineWidth(0.5);
  doc.line(margin, 36, pageW - margin, 36);

  // ── Star image ──
  const imgSize = 120;
  const imgX = pageW - margin - imgSize;
  const imgY = 50;

  const imgInfo = await loadStarImage(star);
  let hasRealImage = false;
  if (imgInfo) {
    try {
      doc.addImage(imgInfo.data, imgInfo.format, imgX, imgY, imgSize, imgSize, undefined, 'FAST');
      // Image border
      doc.setDrawColor(60, 70, 100);
      doc.setLineWidth(0.5);
      doc.roundedRect(imgX, imgY, imgSize, imgSize, 6, 6, 'S');
      hasRealImage = true;
    } catch {
      // fall through to glow
    }
  }
  if (!hasRealImage) {
    // Dark rounded frame background
    doc.setFillColor(14, 18, 40);
    doc.roundedRect(imgX, imgY, imgSize, imgSize, 6, 6, 'F');
    drawStarGlow(doc, imgX, imgY, imgSize, star.colorHex);
    // Caption below the glow illustration
    doc.setTextColor(120, 130, 160);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(6.5);
    doc.text('Illustration · No image available', imgX + imgSize / 2, imgY + imgSize + 10, { align: 'center' });
  } else {
    doc.setTextColor(120, 130, 160);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.text(`Image · ${star.name}`, imgX + imgSize / 2, imgY + imgSize + 10, { align: 'center' });
  }

  // ── Star name + designation (left column header) ──
  let y = 54;
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  const nameLines = doc.splitTextToSize(star.name, colW - imgSize + gutter - 10);
  doc.text(nameLines.slice(0, 2), leftCol, y);
  y += nameLines.length > 1 ? 34 : 24;

  doc.setTextColor(160, 170, 200);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`${star.designation}`, leftCol, y);
  y += 12;
  doc.setFontSize(8);
  doc.setTextColor(130, 140, 170);
  doc.text(`${star.spectralClass}  ·  ${star.color}  ·  ${star.constellation}`, leftCol, y);
  y += 14;

  // Constellation badge
  doc.setFillColor(251, 191, 36, 0.12);
  doc.setGState(doc.GState({ opacity: 0.12 }));
  doc.roundedRect(leftCol, y - 9, 155, 16, 8, 8, 'F');
  doc.setGState(doc.GState({ opacity: 1 }));
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text(`CONSTELLATION: ${star.constellation.toUpperCase()}`, leftCol + 8, y + 2);
  y += 24;

  // ── Light Travel Time banner (full width) ──
  doc.setFillColor(20, 24, 50);
  doc.roundedRect(margin, y, pageW - margin * 2, 42, 6, 6, 'F');

  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('LIGHT DEPARTED', margin + 12, y + 14);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text(formatYear(star.lightDepartureYear), margin + 12, y + 33);

  // Arrow
  doc.setTextColor(99, 102, 241);
  doc.setFontSize(14);
  doc.text('→', pageW / 2 - 5, y + 27);

  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('ARRIVING NOW', pageW - margin - 12, y + 14, { align: 'right' });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('2026 CE', pageW - margin - 12, y + 33, { align: 'right' });

  y += 54;

  // ── Two-column layout begins ──
  const leftYStart = y;
  const rightYStart = y;

  // ── LEFT COLUMN: Key Statistics ──
  let ly = leftYStart;
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('STELLAR PARAMETERS', leftCol, ly);
  ly += 6;
  doc.setDrawColor(50, 60, 90);
  doc.setLineWidth(0.4);
  doc.line(leftCol, ly, leftCol + colW, ly);
  ly += 12;

  const stats: [string, string][] = [
    ['Distance', `${star.distanceLightYears.toLocaleString()} ly`],
    ['Temperature', `${star.temperatureKelvin.toLocaleString()} K`],
    ['Radius', `${star.radiusSolar} R\u2299`],
    ['Mass', `${star.massSolar} M\u2299`],
    ['Luminosity', `${star.luminositySolar.toLocaleString()} L\u2299`],
    ['Spectral Type', star.spectralClass],
    ['Age', `${star.ageBillionYears} Gyr`],
    ['Apparent Mag', String(star.apparentMagnitude)],
    ['Absolute Mag', String(star.absoluteMagnitude)],
    ['Distance (pc)', `${star.distanceParsecs.toLocaleString()}`],
  ];

  stats.forEach((stat, i) => {
    const rowH = 18;
    const sy = ly + i * rowH;

    if (i % 2 === 0) {
      doc.setFillColor(14, 18, 40);
      doc.rect(leftCol, sy - 3, colW, rowH - 2, 'F');
    }

    doc.setTextColor(130, 140, 170);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(stat[0].toUpperCase(), leftCol + 6, sy + 7);

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(stat[1], leftCol + colW - 6, sy + 7, { align: 'right' });
  });

  ly += stats.length * 18 + 8;

  // ── LEFT COLUMN: Interesting Facts ──
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('INTERESTING FACTS', leftCol, ly);
  ly += 6;
  doc.setDrawColor(50, 60, 90);
  doc.line(leftCol, ly, leftCol + colW, ly);
  ly += 12;

  doc.setFontSize(7.5);
  star.facts.forEach((fact, i) => {
    doc.setTextColor(251, 191, 36);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(String(i + 1).padStart(2, '0'), leftCol, ly);

    doc.setTextColor(210, 215, 230);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    const lines = doc.splitTextToSize(fact, colW - 20);
    doc.text(lines, leftCol + 16, ly);
    ly += lines.length * 10 + 5;
  });

  // ── RIGHT COLUMN: The Story ──
  let ry = rightYStart;
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('THE STORY IN ITS LIGHT', rightCol, ry);
  ry += 6;
  doc.setDrawColor(50, 60, 90);
  doc.line(rightCol, ry, rightCol + colW, ry);
  ry += 14;

  doc.setTextColor(220, 225, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const storyLines = doc.splitTextToSize(star.story, colW);
  doc.text(storyLines, rightCol, ry);
  ry += storyLines.length * 11 + 14;

  // ── RIGHT COLUMN: Earth Timeline ──
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('EARTH, WHEN THE LIGHT LEFT', rightCol, ry);
  ry += 6;
  doc.setDrawColor(50, 60, 90);
  doc.line(rightCol, ry, rightCol + colW, ry);
  ry += 14;

  const year = star.lightDepartureYear;
  const relevantEvents = TIMELINE_EVENTS
    .map((e) => ({ ...e, delta: Math.abs(e.year - year) }))
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 4)
    .sort((a, b) => a.year - b.year);

  doc.setFontSize(7.5);
  relevantEvents.forEach((evt) => {
    const meta = CATEGORY_META[evt.category];
    const catColor = hexToRgb(meta.color);

    if (ry > pageH - 80) return;

    // Category dot
    doc.setFillColor(catColor.r, catColor.g, catColor.b);
    doc.circle(rightCol + 3, ry - 2, 2, 'F');

    // Category label
    doc.setTextColor(catColor.r, catColor.g, catColor.b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text(meta.label.toUpperCase(), rightCol + 10, ry);

    // Year
    doc.setTextColor(140, 150, 180);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.text(formatYear(evt.year), rightCol + colW, ry, { align: 'right' });

    ry += 10;

    // Title
    doc.setTextColor(220, 225, 240);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    const titleLines = doc.splitTextToSize(evt.title, colW);
    doc.text(titleLines.slice(0, 2), rightCol, ry);
    ry += titleLines.length > 1 ? 16 : 10;

    // Description
    doc.setTextColor(150, 160, 190);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    const descLines = doc.splitTextToSize(evt.description, colW);
    doc.text(descLines.slice(0, 3), rightCol, ry);
    ry += descLines.slice(0, 3).length * 9 + 8;
  });

  // ── Footer ──
  doc.setDrawColor(50, 60, 90);
  doc.setLineWidth(0.5);
  doc.line(margin, pageH - 36, pageW - margin, pageH - 36);

  doc.setTextColor(120, 130, 160);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);

  // Left: Generated by
  doc.text('Generated by Starlight Time Machine', margin, pageH - 22);

  // Center: Star ID
  doc.setTextColor(90, 100, 130);
  doc.setFontSize(6.5);
  doc.text(`ID: ${star.id}`, pageW / 2, pageH - 22, { align: 'center' });

  // Right: Export date/time
  doc.setTextColor(120, 130, 160);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  const exportDate = new Date();
  const dateStr = exportDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const timeStr = exportDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  doc.text(`Exported: ${dateStr} ${timeStr}`, pageW - margin, pageH - 22, { align: 'right' });

  doc.setFontSize(6);
  doc.setTextColor(90, 100, 130);
  doc.text('Travel Through Ancient Starlight · starlighttimemachine.app', pageW / 2, pageH - 12, { align: 'center' });

  doc.save(`${star.id}-starlight-info-sheet.pdf`);
}
