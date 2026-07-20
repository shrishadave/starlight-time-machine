import { jsPDF } from 'jspdf';
import type { Star } from './stars';
import { TIMELINE_EVENTS, CATEGORY_META } from './timeline';

function formatYear(year: number): string {
  return year < 0 ? Math.abs(year) + ' BCE' : year + ' CE';
}

export async function exportStarPdf(star: Star): Promise<void> {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentW = pageW - margin * 2;

  // Background — dark NASA sheet
  doc.setFillColor(10, 14, 35);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Top accent bar
  doc.setFillColor(251, 191, 36);
  doc.rect(0, 0, pageW, 4, 'F');

  // Header — branding
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('STARLIGHT TIME MACHINE', margin, 32);
  doc.setTextColor(180, 180, 200);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('NASA-STYLE STELLAR INFORMATION SHEET', pageW - margin, 32, { align: 'right' });

  // Divider
  doc.setDrawColor(60, 70, 100);
  doc.setLineWidth(0.5);
  doc.line(margin, 42, pageW - margin, 42);

  let y = 62;

  // Star image placeholder (circular glow)
  const imgSize = 100;
  const imgX = pageW - margin - imgSize;
  const imgY = 56;
  try {
    const imgData = await fetchImageAsBase64(star.imageUrl);
    if (imgData) {
      doc.addImage(imgData, 'JPEG', imgX, imgY, imgSize, imgSize, undefined, 'FAST');
    } else {
      drawStarGlow(doc, imgX, imgY, imgSize, star.colorHex);
    }
  } catch {
    drawStarGlow(doc, imgX, imgY, imgSize, star.colorHex);
  }

  // Star name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text(star.name, margin, y + 6);
  y += 22;

  // Designation & spectral class
  doc.setTextColor(160, 170, 200);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${star.designation}  ·  ${star.spectralClass}  ·  ${star.color}`, margin, y);
  y += 14;

  // Constellation badge
  doc.setFillColor(251, 191, 36, 0.15);
  doc.roundedRect(margin, y - 8, 140, 16, 8, 8, 'F');
  doc.setTextColor(251, 191, 36);
  doc.setFontSize(8);
  doc.text(`CONSTELLATION: ${star.constellation.toUpperCase()}`, margin + 8, y + 2);
  y += 24;

  // Key stats grid (2 columns x 4 rows)
  const stats: [string, string][] = [
    ['Distance', `${star.distanceLightYears.toLocaleString()} light-years`],
    ['Temperature', `${star.temperatureKelvin.toLocaleString()} K`],
    ['Radius', `${star.radiusSolar} solar radii`],
    ['Mass', `${star.massSolar} solar masses`],
    ['Luminosity', `${star.luminositySolar.toLocaleString()} solar luminosities`],
    ['Spectral Type', `${star.spectralType} (${star.spectralClass})`],
    ['Age', `${star.ageBillionYears} billion years`],
    ['Apparent Magnitude', String(star.apparentMagnitude)],
  ];

  const colW = contentW / 2;
  const rowH = 28;
  doc.setFontSize(9);
  stats.forEach((stat, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = margin + col * colW;
    const sy = y + row * rowH;

    doc.setDrawColor(40, 50, 80);
    doc.setLineWidth(0.5);
    doc.roundedRect(sx, sy, colW - 10, rowH - 6, 4, 4, 'S');

    doc.setTextColor(140, 150, 180);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(stat[0].toUpperCase(), sx + 8, sy + 11);

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(stat[1], sx + 8, sy + 22);
  });

  y += 4 * rowH + 10;

  // Light travel time section
  doc.setDrawColor(251, 191, 36, 0.4);
  doc.setLineWidth(1);
  doc.line(margin, y, pageW - margin, y);
  y += 14;

  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('LIGHT TRAVEL TIME', margin, y);
  y += 14;

  doc.setTextColor(220, 220, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `Light departed in ${formatYear(star.lightDepartureYear)}  →  Arriving on Earth in 2026 CE`,
    margin,
    y,
  );
  y += 12;
  doc.text(
    `The photons reaching your eye tonight have been traveling for ${star.distanceLightYears.toLocaleString()} years.`,
    margin,
    y,
  );
  y += 20;

  // Historical timeline
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('EARTH, WHEN THE LIGHT LEFT', margin, y);
  y += 14;

  const year = star.lightDepartureYear;
  const relevantEvents = TIMELINE_EVENTS
    .map((e) => ({ ...e, delta: Math.abs(e.year - year) }))
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 4)
    .sort((a, b) => a.year - b.year);

  doc.setFontSize(8);
  relevantEvents.forEach((evt) => {
    const meta = CATEGORY_META[evt.category];
    const catColor = hexToRgb(meta.color);

    doc.setFillColor(catColor.r, catColor.g, catColor.b);
    doc.circle(margin + 3, y - 2, 2, 'F');

    doc.setTextColor(catColor.r, catColor.g, catColor.b);
    doc.setFont('helvetica', 'bold');
    doc.text(meta.label.toUpperCase(), margin + 12, y);

    doc.setTextColor(180, 180, 200);
    doc.setFont('helvetica', 'normal');
    doc.text(formatYear(evt.year), margin + 100, y);

    doc.setTextColor(220, 220, 240);
    doc.setFont('helvetica', 'bold');
    const titleLines = doc.splitTextToSize(evt.title, contentW - 120);
    doc.text(titleLines[0] || '', margin + 160, y);

    if (titleLines.length > 1 || evt.description) {
      y += 11;
      doc.setTextColor(150, 160, 190);
      doc.setFont('helvetica', 'normal');
      const descText = titleLines.slice(1).join(' ') || evt.description;
      const descLines = doc.splitTextToSize(descText, contentW - 160);
      doc.text(descLines.slice(0, 2), margin + 160, y);
      y += descLines.slice(0, 2).length * 10;
    }
    y += 6;
  });

  y += 6;

  // Interesting facts
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('INTERESTING FACTS', margin, y);
  y += 14;

  doc.setFontSize(9);
  star.facts.forEach((fact, i) => {
    doc.setTextColor(251, 191, 36);
    doc.setFont('helvetica', 'bold');
    doc.text(`${String(i + 1).padStart(2, '0')}`, margin, y);

    doc.setTextColor(210, 215, 230);
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(fact, contentW - 24);
    doc.text(lines, margin + 24, y);
    y += lines.length * 11 + 4;
  });

  // Footer
  doc.setDrawColor(60, 70, 100);
  doc.setLineWidth(0.5);
  doc.line(margin, pageH - 40, pageW - margin, pageH - 40);

  doc.setTextColor(120, 130, 160);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Starlight Time Machine · Travel Through Ancient Starlight', margin, pageH - 24);
  doc.text(`Generated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, pageW - margin, pageH - 24, { align: 'right' });

  doc.save(`${star.id}-starlight-info-sheet.pdf`);
}

async function fetchImageAsBase64(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1] ? result : null);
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
  doc.setFillColor(rgb.r, rgb.g, rgb.b);
  doc.circle(x + size / 2, y + size / 2, size / 2, 'F');
  doc.setFillColor(255, 255, 255);
  doc.circle(x + size / 2, y + size / 2, size / 4, 'F');
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}
