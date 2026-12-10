import ExcelJS from 'exceljs';
import type { OutputMode, RirekishoData } from '../types/rirekisho';
import {
  calculateAge,
  deriveJapanTravelSummary,
  formatAdditionalInfo,
  formatFamilyOccupation,
  formatJpDate,
  formatJpYearMonth,
  formatSchoolTypeDisplay,
  formatVision,
  formatWorkLocation,
  getSheetLabels,
} from './calculations';

const GREEN_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFE2EFD9' },
};

const BLUE_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFD9E2F3' },
};

const WHITE_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFFFFFFF' },
};

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FF1E293B' } },
  left: { style: 'thin', color: { argb: 'FF1E293B' } },
  bottom: { style: 'thin', color: { argb: 'FF1E293B' } },
  right: { style: 'thin', color: { argb: 'FF1E293B' } },
};

const FONT_BASE = 'Times New Roman';

function styleRange(
  ws: ExcelJS.Worksheet,
  r1: number,
  c1: number,
  r2: number,
  c2: number,
  opts: {
    value?: string | number;
    fill?: ExcelJS.Fill;
    bold?: boolean;
    size?: number;
    align?: 'left' | 'center' | 'right';
    vAlign?: 'top' | 'middle' | 'bottom';
    wrap?: boolean;
  }
) {
  if (r1 !== r2 || c1 !== c2) {
    ws.mergeCells(r1, c1, r2, c2);
  }
  const topLeft = ws.getCell(r1, c1);
  if (opts.value !== undefined) {
    topLeft.value = opts.value;
  }

  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      const cell = ws.getCell(r, c);
      cell.border = THIN_BORDER;
      if (opts.fill) cell.fill = opts.fill;
      cell.font = {
        name: FONT_BASE,
        size: opts.size ?? 10,
        bold: opts.bold ?? false,
        color: { argb: 'FF0F172A' },
      };
      cell.alignment = {
        horizontal: opts.align ?? 'center',
        vertical: opts.vAlign ?? 'middle',
        wrapText: opts.wrap ?? true,
      };
    }
  }
}

function estimateRowHeight(texts: string[], minHeight = 22, charsPerLine = 40): number {
  let maxLines = 1;
  for (const t of texts) {
    if (!t) continue;
    const explicitLines = t.split('\n');
    let total = 0;
    for (const line of explicitLines) {
      // CJK characters are roughly double width
      const weight = [...line].reduce((acc, ch) => acc + (ch.charCodeAt(0) > 255 ? 2 : 1), 0);
      total += Math.max(1, Math.ceil(weight / charsPerLine));
    }
    if (total > maxLines) maxLines = total;
  }
  return Math.max(minHeight, maxLines * 15 + 8);
}

function triggerDownload(buffer: ArrayBuffer, filename: string) {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sanitizeSheetName(name: string): string {
  const cleaned = name.replace(/[\\/*?:[\]]/g, '').trim();
  return (cleaned || '履歴書').slice(0, 31);
}

export async function exportRirekishoToExcel(
  data: RirekishoData,
  outputMode: OutputMode
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Rirekisho Studio';
  wb.created = new Date();

  const tabTitle = sanitizeSheetName(
    `${data.candidateNo ? `${data.candidateNo}. ` : ''}${data.fullName || 'RIREKISHO'}${
      data.lpkSource ? ` (${data.lpkSource})` : ''
    }`
  );

  const ws = wb.addWorksheet(tabTitle, {
    pageSetup: {
      paperSize: 9, // A4
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 1,
      margins: {
        left: 0.3,
        right: 0.3,
        top: 0.35,
        bottom: 0.35,
        header: 0.15,
        footer: 0.15,
      },
    },
    views: [{ showGridLines: false }],
  });

  // 14 columns A..N with M+N = 25 chars (~187px) matching R3..R10 height = 186pt (~248px) => exact 3:4 photo!
  const colWidths = [14.5, 14.5, 9.5, 9.5, 7, 6, 9, 6.5, 4.5, 9.5, 6.5, 5, 12.5, 12.5];
  ws.columns = colWidths.map((width) => ({ width }));

  const L = getSheetLabels(outputMode);
  const age = calculateAge(data.birthDate, data.createdDate);
  const travel = deriveJapanTravelSummary(data);
  const additionalInfo = formatAdditionalInfo(data.medical);

  // ROW 1-2: Header
  styleRange(ws, 1, 1, 2, 10, {
    value: L.title,
    fill: WHITE_FILL,
    bold: true,
    size: 22,
    align: 'center',
  });
  styleRange(ws, 1, 11, 1, 12, { value: L.no, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 1, 13, 1, 14, { value: data.candidateNo || '', fill: WHITE_FILL, bold: true, size: 11 });
  styleRange(ws, 2, 11, 2, 12, { value: L.createdDate, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 2, 13, 2, 14, { value: formatJpDate(data.createdDate), fill: WHITE_FILL, bold: true, size: 10 });
  ws.getRow(1).height = 24;
  ws.getRow(2).height = 24;

  // ROW 3: ふりがな + Photo merge M3:N10
  styleRange(ws, 3, 1, 3, 1, { value: L.furigana, fill: GREEN_FILL, bold: true, size: 9.5 });
  styleRange(ws, 3, 2, 3, 12, { value: data.furigana || '', fill: WHITE_FILL, bold: true, size: 12 });
  styleRange(ws, 3, 13, 10, 14, {
    value: data.photoDataUrl ? '' : L.photoPlaceholder,
    fill: WHITE_FILL,
    bold: false,
    size: 9,
  });
  ws.getRow(3).height = 24;

  // ROW 4: 氏名
  styleRange(ws, 4, 1, 4, 1, { value: L.name, fill: GREEN_FILL, bold: true, size: 9.5 });
  styleRange(ws, 4, 2, 4, 12, { value: data.fullName || '', fill: WHITE_FILL, bold: true, size: 13 });
  ws.getRow(4).height = 26;

  // ROW 5: DOB, Age, Gender, Dominant Hand
  styleRange(ws, 5, 1, 5, 1, { value: L.birthDate, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 5, 2, 5, 3, { value: formatJpDate(data.birthDate), fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 5, 4, 5, 4, { value: L.age, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 5, 5, 5, 6, { value: age !== null ? `${age}歳` : '', fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 5, 7, 5, 7, { value: L.gender, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 5, 8, 5, 9, { value: data.gender, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 5, 10, 5, 10, { value: L.dominantHand, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 5, 11, 5, 12, { value: data.dominantHand, fill: WHITE_FILL, bold: true, size: 10 });
  ws.getRow(5).height = 26;

  // ROW 6-7: Birthplace, Vision, Height, Weight
  styleRange(ws, 6, 1, 7, 1, { value: L.birthPlace, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 6, 2, 7, 3, { value: data.birthPlace, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 6, 4, 7, 4, { value: L.vision, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 6, 5, 6, 5, { value: L.visionRight, fill: GREEN_FILL, bold: true, size: 8.5 });
  styleRange(ws, 6, 6, 6, 6, {
    value: formatVision(data.visionRight, data.visionCorrected),
    fill: WHITE_FILL,
    bold: true,
    size: 9.5,
  });
  styleRange(ws, 7, 5, 7, 5, { value: L.visionLeft, fill: GREEN_FILL, bold: true, size: 8.5 });
  styleRange(ws, 7, 6, 7, 6, {
    value: formatVision(data.visionLeft, data.visionCorrected),
    fill: WHITE_FILL,
    bold: true,
    size: 9.5,
  });
  styleRange(ws, 6, 7, 7, 7, { value: L.height, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 6, 8, 7, 8, { value: data.heightCm, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 6, 9, 7, 9, { value: 'cm', fill: WHITE_FILL, bold: true, size: 9.5 });
  styleRange(ws, 6, 10, 7, 10, { value: L.weight, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 6, 11, 7, 11, { value: data.weightKg, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 6, 12, 7, 12, { value: 'kg', fill: WHITE_FILL, bold: true, size: 9.5 });
  ws.getRow(6).height = 19;
  ws.getRow(7).height = 19;

  // ROW 8: Marital, Smoking, Drinking, Blood
  styleRange(ws, 8, 1, 8, 1, { value: L.maritalStatus, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 8, 2, 8, 3, { value: data.maritalStatus, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 8, 4, 8, 4, { value: L.smoking, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 8, 5, 8, 6, { value: data.smoking, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 8, 7, 8, 7, { value: L.drinking, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 8, 8, 8, 9, { value: data.drinking, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 8, 10, 8, 10, { value: L.bloodType, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 8, 11, 8, 11, { value: data.bloodType, fill: WHITE_FILL, bold: true, size: 10 });
  styleRange(ws, 8, 12, 8, 12, {
    value: data.bloodType === '不明' ? '' : '型',
    fill: WHITE_FILL,
    bold: true,
    size: 9.5,
  });
  ws.getRow(8).height = 26;

  // ROW 9-10: Address (Total R3..R10 = 186pt ≈ 248px, matching M+N 25ch ≈ 187px => exact 3:4!)
  styleRange(ws, 9, 1, 10, 1, { value: L.address, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 9, 2, 10, 12, { value: data.address, fill: WHITE_FILL, size: 10, align: 'left' });
  ws.getRow(9).height = 23;
  ws.getRow(10).height = 23;

  // Embed compressed 3:4 photo edge-to-edge in M3:N10 (0-based col 12..14, row 2..10)
  if (data.photoDataUrl) {
    const isPng = data.photoDataUrl.startsWith('data:image/png');
    const imageId = wb.addImage({
      base64: data.photoDataUrl,
      extension: isPng ? 'png' : 'jpeg',
    });
    ws.addImage(imageId, {
      tl: { col: 12.02, row: 2.02 },
      br: { col: 13.98, row: 9.98 },
      editAs: 'oneCell',
    } as unknown as ExcelJS.ImageRange);
  }

  // ROW 11: Hobby
  styleRange(ws, 11, 1, 11, 1, { value: L.hobby, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, 11, 2, 11, 14, { value: data.hobby || '—', fill: WHITE_FILL, size: 10, align: 'left' });
  ws.getRow(11).height = 26;

  // ROW 12-14: Japan Travel History & SSW Remaining
  let r = 12;
  styleRange(ws, r, 1, r, 14, { value: L.travelHeader, fill: GREEN_FILL, bold: true, size: 10 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  styleRange(ws, r, 1, r, 1, { value: L.travelPeriod, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 2, r, 6, { value: travel.periodDisplay, fill: WHITE_FILL, size: 9.5 });
  styleRange(ws, r, 7, r, 8, { value: L.travelPurpose, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 9, r, 14, { value: travel.purposeDisplay, fill: WHITE_FILL, size: 9.5 });
  ws.getRow(r).height = estimateRowHeight([travel.periodDisplay, travel.purposeDisplay], 28, 36);
  r++;

  styleRange(ws, r, 1, r, 2, { value: L.sswRemaining, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 3, r, 14, { value: travel.ssw1RemainingDisplay, fill: WHITE_FILL, bold: true, size: 10 });
  ws.getRow(r).height = 26;
  r++;

  // SECTION 3: Education
  styleRange(ws, r, 1, r, 14, { value: L.eduHeader, fill: GREEN_FILL, bold: true, size: 10 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  styleRange(ws, r, 1, r, 1, { value: L.eduStart, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 2, r, 2, { value: L.eduEnd, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 3, r, 10, { value: L.eduSchool, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 11, r, 14, { value: L.eduType, fill: GREEN_FILL, bold: true, size: 9 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  if (data.education.length === 0) {
    styleRange(ws, r, 1, r, 14, { value: '—', fill: WHITE_FILL, size: 10 });
    ws.getRow(r).height = 22;
    r++;
  } else {
    for (const edu of data.education) {
      const typeDisp = formatSchoolTypeDisplay(edu.schoolType, edu.majorJp);
      styleRange(ws, r, 1, r, 1, { value: formatJpYearMonth(edu.startDate), fill: WHITE_FILL, size: 9.5 });
      styleRange(ws, r, 2, r, 2, { value: formatJpYearMonth(edu.endDate), fill: WHITE_FILL, size: 9.5 });
      styleRange(ws, r, 3, r, 10, { value: edu.schoolName, fill: WHITE_FILL, size: 10, align: 'left' });
      styleRange(ws, r, 11, r, 14, { value: typeDisp, fill: WHITE_FILL, size: 9.5 });
      ws.getRow(r).height = estimateRowHeight([typeDisp, edu.schoolName], 24, 28);
      r++;
    }
  }

  // SECTION 4: Work History (Opsi B: 7 Explicit Columns across A..N)
  styleRange(ws, r, 1, r, 14, { value: L.workHeader, fill: GREEN_FILL, bold: true, size: 10 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  styleRange(ws, r, 1, r, 1, { value: L.workStart, fill: GREEN_FILL, bold: true, size: 8.5 });
  styleRange(ws, r, 2, r, 2, { value: L.workEnd, fill: GREEN_FILL, bold: true, size: 8.5 });
  styleRange(ws, r, 3, r, 4, { value: L.workCompany, fill: GREEN_FILL, bold: true, size: 8.5 });
  styleRange(ws, r, 5, r, 6, { value: L.workLocation, fill: GREEN_FILL, bold: true, size: 8.5 });
  styleRange(ws, r, 7, r, 8, { value: L.workVisa, fill: GREEN_FILL, bold: true, size: 8.5 });
  styleRange(ws, r, 9, r, 10, { value: L.workJob, fill: GREEN_FILL, bold: true, size: 8.5 });
  styleRange(ws, r, 11, r, 14, { value: L.workDesc, fill: GREEN_FILL, bold: true, size: 8.5 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  if (data.workHistory.length === 0) {
    styleRange(ws, r, 1, r, 14, { value: L.workEmpty, fill: WHITE_FILL, size: 10 });
    ws.getRow(r).height = 24;
    r++;
  } else {
    for (const w of data.workHistory) {
      const loc = formatWorkLocation(w);
      styleRange(ws, r, 1, r, 1, { value: formatJpYearMonth(w.startDate), fill: WHITE_FILL, size: 9 });
      styleRange(ws, r, 2, r, 2, {
        value: w.isCurrent ? '現在' : formatJpYearMonth(w.endDate),
        fill: WHITE_FILL,
        size: 9,
      });
      styleRange(ws, r, 3, r, 4, { value: w.companyName, fill: WHITE_FILL, size: 9.5, align: 'left' });
      styleRange(ws, r, 5, r, 6, { value: loc, fill: WHITE_FILL, bold: true, size: 9 });
      styleRange(ws, r, 7, r, 8, { value: w.visaOrStatus || '—', fill: WHITE_FILL, bold: true, size: 9 });
      styleRange(ws, r, 9, r, 10, { value: w.jobTitleJp, fill: WHITE_FILL, size: 9 });
      styleRange(ws, r, 11, r, 14, { value: w.jobDescriptionJp, fill: WHITE_FILL, size: 9, align: 'left' });
      ws.getRow(r).height = estimateRowHeight([w.companyName, w.jobDescriptionJp, loc], 26, 28);
      r++;
    }
  }

  // SECTION 5: Certificates
  styleRange(ws, r, 1, r, 14, { value: L.certHeader, fill: GREEN_FILL, bold: true, size: 10 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  styleRange(ws, r, 1, r, 2, { value: L.certDate, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 3, r, 9, { value: L.certName, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 10, r, 14, { value: L.certCode, fill: GREEN_FILL, bold: true, size: 9 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  if (data.certificates.length === 0) {
    styleRange(ws, r, 1, r, 14, { value: L.certEmpty, fill: WHITE_FILL, size: 10 });
    ws.getRow(r).height = 24;
    r++;
  } else {
    for (const c of data.certificates) {
      styleRange(ws, r, 1, r, 2, { value: formatJpDate(c.acquiredDate), fill: WHITE_FILL, size: 9.5 });
      styleRange(ws, r, 3, r, 9, { value: c.certNameJp, fill: WHITE_FILL, size: 9.5, align: 'left' });
      styleRange(ws, r, 10, r, 14, { value: c.shortCode, fill: WHITE_FILL, bold: true, size: 9.5 });
      ws.getRow(r).height = 24;
      r++;
    }
  }

  // SECTION 6: Family
  styleRange(ws, r, 1, r, 14, { value: L.familyHeader, fill: GREEN_FILL, bold: true, size: 10 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  styleRange(ws, r, 1, r, 1, { value: L.familyNo, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 2, r, 2, { value: L.familyRelation, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 3, r, 6, { value: L.familyName, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 7, r, 7, { value: L.familyAge, fill: GREEN_FILL, bold: true, size: 9 });
  styleRange(ws, r, 8, r, 14, { value: L.familyJob, fill: GREEN_FILL, bold: true, size: 9 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  if (data.family.length === 0) {
    styleRange(ws, r, 1, r, 14, { value: '—', fill: WHITE_FILL, size: 10 });
    ws.getRow(r).height = 22;
    r++;
  } else {
    data.family.forEach((fam, idx) => {
      const occ = formatFamilyOccupation(fam);
      styleRange(ws, r, 1, r, 1, { value: idx + 1, fill: WHITE_FILL, size: 9.5 });
      styleRange(ws, r, 2, r, 2, { value: fam.relation, fill: WHITE_FILL, size: 9.5 });
      styleRange(ws, r, 3, r, 6, { value: fam.name, fill: WHITE_FILL, size: 9.5, align: 'left' });
      styleRange(ws, r, 7, r, 7, { value: fam.age ? `${fam.age}歳` : '', fill: WHITE_FILL, size: 9.5 });
      styleRange(ws, r, 8, r, 14, { value: occ, fill: WHITE_FILL, size: 9.5, align: 'left' });
      ws.getRow(r).height = 22;
      r++;
    });
  }

  // SECTION 7: Goal in Japan
  styleRange(ws, r, 1, r, 14, { value: L.goalHeader, fill: GREEN_FILL, bold: true, size: 10 });
  ws.getRow(r).height = outputMode === 'bilingual' ? 28 : 22;
  r++;

  styleRange(ws, r, 1, r, 14, {
    value: data.goalInJapanJp || '',
    fill: WHITE_FILL,
    size: 10,
    align: 'left',
    vAlign: 'top',
  });
  ws.getRow(r).height = estimateRowHeight([data.goalInJapanJp], 56, 95);
  r++;

  // SECTION 8: Comment
  styleRange(ws, r, 1, r, 14, {
    value: data.staffComment
      ? `${L.commentHeader}\n${data.staffComment}`
      : `${L.commentHeader}\n`,
    fill: WHITE_FILL,
    bold: !data.staffComment,
    size: 9.5,
    align: 'left',
    vAlign: 'top',
  });
  ws.getRow(r).height = estimateRowHeight([data.staffComment], 38, 95);
  r++;

  // SECTION 9: Additional Info (Blue header matching sheet)
  styleRange(ws, r, 1, r, 2, { value: L.additionalHeader, fill: BLUE_FILL, bold: true, size: 9 });
  styleRange(ws, r, 3, r, 14, { value: additionalInfo, fill: WHITE_FILL, size: 10, align: 'left' });
  ws.getRow(r).height = estimateRowHeight([additionalInfo], 28, 85);

  const safeFile = `${data.candidateNo ? `${data.candidateNo}_` : ''}${(data.fullName || 'RIREKISHO')
    .replace(/[^A-Za-z0-9]+/g, '_')}_${outputMode === 'japanese' ? 'JP' : 'BILINGUAL'}.xlsx`;
  const buffer = await wb.xlsx.writeBuffer();
  triggerDownload(buffer as ArrayBuffer, safeFile);
}

/**
 * Bonus: Export all saved candidates in localStorage into a clean standardized 候補者リスト (.xlsx)
 */
export async function exportCandidateListExcel(candidates: RirekishoData[]): Promise<void> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('候補者リスト', {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  ws.columns = [
    { width: 6 },  // NO
    { width: 14 }, // LPK
    { width: 24 }, // 氏名
    { width: 24 }, // ふりがな
    { width: 8 },  // 年齢
    { width: 8 },  // 性別
    { width: 10 }, // 身長/体重
    { width: 8 },  // 婚姻
    { width: 16 }, // 最終学歴
    { width: 26 }, // 日本渡航履歴・ビザ
    { width: 26 }, // 特定技能残日数
    { width: 32 }, // 資格・免許
    { width: 28 }, // 追加情報
  ];

  const headers = [
    'NO',
    'LPK/区分',
    '氏名',
    'ふりがな',
    '年齢',
    '性別',
    '身長・体重',
    '婚姻',
    '最終学歴',
    '日本渡航・ビザ',
    '特定技能残日数',
    '資格・免許',
    '追加情報',
  ];

  ws.addRow(headers);
  ws.getRow(1).height = 26;
  headers.forEach((_, idx) => {
    const cell = ws.getCell(1, idx + 1);
    cell.fill = GREEN_FILL;
    cell.border = THIN_BORDER;
    cell.font = { name: FONT_BASE, size: 10, bold: true };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  });

  candidates.forEach((c, idx) => {
    const age = calculateAge(c.birthDate, c.createdDate);
    const travel = deriveJapanTravelSummary(c);
    const lastEdu = c.education[c.education.length - 1];
    const rowValues = [
      c.candidateNo || idx + 1,
      c.lpkSource || '—',
      c.fullName || '—',
      c.furigana || '—',
      age !== null ? `${age}歳` : '—',
      c.gender,
      `${c.heightCm || '-'}cm / ${c.weightKg || '-'}kg`,
      c.maritalStatus,
      lastEdu ? formatSchoolTypeDisplay(lastEdu.schoolType, lastEdu.majorJp).replace('\n', ' ') : '—',
      travel.hasJapanHistory ? `${travel.purposeDisplay}\n(${travel.periodDisplay})` : '無し',
      travel.ssw1RemainingDisplay,
      c.certificates.map((x) => x.shortCode || x.certNameJp).join('\n') || '—',
      formatAdditionalInfo(c.medical),
    ];
    const row = ws.addRow(rowValues);
    row.height = Math.max(26, c.certificates.length * 15 + 10);
    row.eachCell((cell, colNumber) => {
      cell.border = THIN_BORDER;
      cell.font = { name: FONT_BASE, size: 9.5 };
      cell.alignment = {
        horizontal: [1, 2, 5, 6, 7, 8].includes(colNumber) ? 'center' : 'left',
        vertical: 'middle',
        wrapText: true,
      };
    });
  });

  const buffer = await wb.xlsx.writeBuffer();
  const dateStr = new Date().toISOString().slice(0, 10);
  triggerDownload(buffer as ArrayBuffer, `候補者リスト_${dateStr}.xlsx`);
}
