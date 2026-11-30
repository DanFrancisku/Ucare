/* Turns a weekly rota into a PDF laid out like the paper rota (A3, landscape),
   and shares it (phone share sheet → WhatsApp) or downloads it. */
import type { RotaWeek } from '../types';
import { CLIENTS, COMPANY, getUnit } from '../data/demo';
import { SHIFTS, clientInitials, getCell, isGap, isHome, weekDates } from './rota';
import { WEEK_DAYS, fmtDate } from './checklists';

type RGB = [number, number, number];
/** Same colours as the paper rota. */
export const ROTA_COLOURS: { shift: RGB[]; header: RGB; home: RGB; footer: RGB } = {
  shift: [
    [246, 214, 234], // AM – pink
    [244, 241, 218], // PM – cream
    [190, 215, 238], // Night – blue
  ],
  header: [146, 208, 80], // green title bar
  home: [255, 192, 0], // orange "home"
  footer: [255, 255, 0], // yellow notes
};
const SHIFT_LABEL = ['AM', 'PM', 'Night'];

const ddmmyyyy = (k: string) => fmtDate(k, { day: '2-digit', month: '2-digit', year: 'numeric' });
export const rotaTitle = (r: RotaWeek) => `${getUnit(r.unit).name.toUpperCase()} – ROTA w/c ${ddmmyyyy(r.week)} (${COMPANY})`;
export const rotaFileName = (r: RotaWeek) => `${getUnit(r.unit).name}-rota-${r.week}.pdf`;

const cellText = (staff: string[], note: string) => [staff.join(' / '), note].filter(Boolean).join('\n');

/** Builds the PDF. jsPDF is loaded only when someone asks for a PDF, so the app stays quick to open. */
export async function rotaPdf(r: RotaWeek): Promise<File> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a3' });
  const flats = CLIENTS.filter((c) => c.unit === r.unit);
  const cols = 2 + flats.length + 2;

  const body: unknown[][] = [];
  weekDates(r.week).forEach((date, i) => {
    SHIFTS.forEach((s) => {
      const fill = ROTA_COLOURS.shift[s.id];
      const row: unknown[] = [];
      if (s.id === 0)
        row.push({ content: `${WEEK_DAYS[i]}\n${ddmmyyyy(date)}`, rowSpan: 3, styles: { fontStyle: 'bold', fillColor: [255, 255, 255], valign: 'middle', halign: 'center' } });
      row.push({ content: `${s.time.replace('–', ' - ')}\n${SHIFT_LABEL[s.id]}`, styles: { fontStyle: 'bold', fillColor: fill } });
      flats.forEach((c) => {
        const cell = getCell(r, date, s.id, c.id);
        row.push({ content: cellText(cell.staff, cell.note), styles: { fillColor: isHome(cell) ? ROTA_COLOURS.home : isGap(cell) ? [255, 255, 255] : fill } });
      });
      if (s.id === 0) {
        row.push({ content: r.admin[date] || '', rowSpan: 3, styles: { fillColor: [255, 255, 255], valign: 'middle' } });
        row.push({ content: r.dayNotes[date] || '', rowSpan: 3, styles: { fillColor: r.dayNotes[date] ? ROTA_COLOURS.home : [255, 255, 255], valign: 'middle', fontStyle: 'bold' } });
      }
      body.push(row);
    });
  });
  if (r.footer.trim())
    r.footer.trim().split('\n').forEach((line) =>
      body.push([{ content: line, colSpan: cols, styles: { fillColor: ROTA_COLOURS.footer, halign: 'center', fontStyle: 'bold', textColor: [200, 0, 0] } }]),
    );

  autoTable(doc, {
    margin: 24,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 3, halign: 'center', valign: 'middle', lineColor: [120, 120, 120], lineWidth: 0.5, textColor: [20, 20, 20], overflow: 'linebreak' },
    headStyles: { fillColor: [255, 255, 255], textColor: [20, 20, 20], fontStyle: 'bold' },
    head: [
      [{ content: rotaTitle(r), colSpan: cols, styles: { fillColor: ROTA_COLOURS.header, fontSize: 12 } }],
      ['DAY', 'TIME', ...flats.map((c) => `${c.flat} - ${clientInitials(c)}`), 'ADMIN', 'NOTES'],
    ],
    body: body as never,
    columnStyles: { 0: { cellWidth: 52 }, 1: { cellWidth: 62 }, [cols - 2]: { cellWidth: 120 }, [cols - 1]: { cellWidth: 120 } },
  });
  const y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  doc.setFontSize(7);
  doc.setTextColor(110);
  doc.text(`Last changed by ${r.updatedBy}, ${new Date(r.updated).toLocaleString('en-GB')}`, 24, Math.min(y + 14, doc.internal.pageSize.getHeight() - 10));

  return new File([doc.output('blob')], rotaFileName(r), { type: 'application/pdf' });
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

/**
 * Share the PDF. On phones (and some computers) this opens the share sheet, where WhatsApp is one of the choices.
 * Where a file can't be shared, download it and open WhatsApp with a message, so it can be attached there.
 * Returns what happened, for the message shown to the user.
 */
export async function shareRotaPdf(r: RotaWeek): Promise<'shared' | 'cancelled' | 'downloaded'> {
  const file = await rotaPdf(r);
  const text = `${getUnit(r.unit).name} rota for the week starting ${fmtDate(r.week, { weekday: 'long', day: 'numeric', month: 'long' })}`;
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: file.name, text });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled';
      /* share failed: fall back to download below */
    }
  }
  downloadFile(file);
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text} – PDF attached.`)}`, '_blank', 'noopener');
  return 'downloaded';
}
