import type {
  FamilyMemberEntry,
  MedicalChecklist,
  OutputMode,
  RirekishoData,
  WorkHistoryEntry,
} from '../types/rirekisho';

/**
 * Formats YYYY-MM-DD or YYYY-MM strictly as Japanese Year+Month (e.g. 2025年6月)
 * for 入学年月 / 卒業年月 / 入社年月 / 退職年月.
 */
export function formatJpYearMonth(value: string): string {
  if (!value) return '';
  const m = value.trim().match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (m) {
    return `${m[1]}年${Number(m[2])}月`;
  }
  return value.trim();
}

/**
 * Formats YYYY-MM-DD or YYYY-MM into clean Japanese date (e.g. 2026年11月23日 or 2025年6月).
 */
export function formatJpDate(value: string, padZero = false): string {
  if (!value) return '';
  const trimmed = value.trim();
  const fullMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (fullMatch) {
    const y = fullMatch[1];
    const m = padZero ? fullMatch[2].padStart(2, '0') : String(Number(fullMatch[2]));
    const d = padZero ? fullMatch[3].padStart(2, '0') : String(Number(fullMatch[3]));
    return `${y}年${m}月${d}日`;
  }
  const ymMatch = trimmed.match(/^(\d{4})-(\d{1,2})$/);
  if (ymMatch) {
    const y = ymMatch[1];
    const m = padZero ? ymMatch[2].padStart(2, '0') : String(Number(ymMatch[2]));
    return `${y}年${m}月`;
  }
  return trimmed;
}

/**
 * Parses YYYY-MM-DD or YYYY-MM into a comparable UTC Date (day defaults to 1 for YYYY-MM).
 */
export function parseFlexibleDate(value: string, isEnd = false): Date | null {
  if (!value) return null;
  const full = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (full) {
    return new Date(Date.UTC(Number(full[1]), Number(full[2]) - 1, Number(full[3])));
  }
  const ym = value.match(/^(\d{4})-(\d{1,2})$/);
  if (ym) {
    const year = Number(ym[1]);
    const month = Number(ym[2]);
    if (isEnd) {
      // last day of month
      return new Date(Date.UTC(year, month, 0));
    }
    return new Date(Date.UTC(year, month - 1, 1));
  }
  return null;
}

/**
 * Accurately computes age at reference date (作成日), avoiding off-by-one manual errors.
 */
export function calculateAge(birthDate: string, refDate?: string): number | null {
  const dob = parseFlexibleDate(birthDate);
  if (!dob) return null;
  const ref = (refDate ? parseFlexibleDate(refDate) : null) || new Date();
  let age = ref.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = ref.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && ref.getUTCDate() < dob.getUTCDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 120 ? age : null;
}

/**
 * Standardized location string for Work History (勤務地).
 */
export function formatWorkLocation(entry: WorkHistoryEntry): string {
  if (entry.country === 'JP') {
    return entry.prefecture || '（都道府県未選択）';
  }
  if (entry.country === 'ID') {
    const loc = entry.localLocation.trim();
    return loc ? `インドネシア（${loc}）` : 'インドネシア';
  }
  return entry.localLocation.trim() || '海外';
}

export interface JapanTravelDerived {
  hasJapanHistory: boolean;
  periodDisplay: string;
  purposeDisplay: string;
  ssw1UsedDays: number;
  ssw1UsedMonths: number;
  ssw1RemainingDays: number;
  ssw1RemainingDisplay: string;
  ssw1Exceeded: boolean;
}

const SSW1_MAX_DAYS = 1825; // 5 years = 365 * 5

/**
 * Derives Japan travel history & remaining Tokutei Ginou 1 stay accurately from Work History + Extra Trips.
 */
export function deriveJapanTravelSummary(data: RirekishoData): JapanTravelDerived {
  interface Segment {
    startDate: string;
    endDate: string;
    isCurrent: boolean;
    visa: string;
    prefecture: string;
  }

  const segments: Segment[] = [];

  if (data.autoSyncTravelFromWork) {
    for (const w of data.workHistory) {
      if (w.country === 'JP') {
        segments.push({
          startDate: w.startDate,
          endDate: w.isCurrent ? data.createdDate || new Date().toISOString().slice(0, 10) : w.endDate,
          isCurrent: w.isCurrent,
          visa: w.visaOrStatus || '就労',
          prefecture: w.prefecture,
        });
      }
    }
  }

  for (const t of data.extraJapanTrips) {
    if (t.startDate || t.purpose) {
      segments.push({
        startDate: t.startDate,
        endDate: t.endDate,
        isCurrent: false,
        visa: t.purpose || '渡航',
        prefecture: t.prefecture,
      });
    }
  }

  segments.sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));

  if (segments.length === 0) {
    return {
      hasJapanHistory: false,
      periodDisplay: '無し',
      purposeDisplay: '無し',
      ssw1UsedDays: 0,
      ssw1UsedMonths: 0,
      ssw1RemainingDays: SSW1_MAX_DAYS,
      ssw1RemainingDisplay: data.manualSswRemainingOverride.trim() || '該当なし（特定技能未経験）',
      ssw1Exceeded: false,
    };
  }

  // Group contiguous or separate Japan stays cleanly (show each period if gap > 45 days)
  const periodLines = segments.map((s) => {
    const startStr = formatJpYearMonth(s.startDate);
    const endStr = s.isCurrent ? '現在' : formatJpYearMonth(s.endDate);
    return startStr || endStr ? `${startStr} ～ ${endStr}` : '';
  }).filter(Boolean);

  // Deduplicate visa + prefecture combinations in chronological order
  const purposeTokens: string[] = [];
  for (const s of segments) {
    const token = s.prefecture ? `${s.visa}（${s.prefecture}）` : s.visa;
    if (token && !purposeTokens.includes(token)) {
      purposeTokens.push(token);
    }
  }

  // Calculate total SSW1 (特定技能1号) used days
  let ssw1Days = 0;
  for (const s of segments) {
    if (s.visa.includes('特定技能1号')) {
      const d1 = parseFlexibleDate(s.startDate, false);
      const d2 = parseFlexibleDate(s.endDate, true);
      if (d1 && d2 && d2 >= d1) {
        const diffDays = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        ssw1Days += diffDays;
      }
    }
  }

  const remainingDays = Math.max(0, SSW1_MAX_DAYS - ssw1Days);
  const ssw1UsedMonths = Math.round(ssw1Days / 30.4375);
  const exceeded = ssw1Days > SSW1_MAX_DAYS;

  let ssw1RemainingDisplay = data.manualSswRemainingOverride.trim();
  if (!ssw1RemainingDisplay) {
    if (ssw1Days === 0) {
      ssw1RemainingDisplay = '5年間（特定技能1号未経験）';
    } else if (exceeded) {
      ssw1RemainingDisplay = `0日（上限5年超過：累計約${ssw1Days}日）`;
    } else {
      const remYears = Math.floor(remainingDays / 365);
      const remMonths = Math.floor((remainingDays % 365) / 30);
      const remPart =
        remYears > 0 && remMonths > 0
          ? `約${remYears}年${remMonths}ヶ月`
          : remYears > 0
          ? `約${remYears}年`
          : `約${remMonths}ヶ月`;
      ssw1RemainingDisplay = `残り ${remPart}（約${remainingDays.toLocaleString('ja-JP')}日 ／ 使用済 約${ssw1UsedMonths}ヶ月）`;
    }
  }

  return {
    hasJapanHistory: true,
    periodDisplay: periodLines.join(' ／ '),
    purposeDisplay: purposeTokens.join(' → '),
    ssw1UsedDays: ssw1Days,
    ssw1UsedMonths,
    ssw1RemainingDays: remainingDays,
    ssw1RemainingDisplay,
    ssw1Exceeded: exceeded,
  };
}

/**
 * Formats family member occupation cleanly & uniformly.
 */
export function formatFamilyOccupation(member: FamilyMemberEntry): string {
  if (member.isDeceased) {
    return '他界';
  }
  if (member.occupationMode === 'overseas_jp') {
    const visa = member.overseasVisa || '日本就労';
    const details = [member.overseasField.trim(), member.overseasLocation.trim()].filter(Boolean);
    return details.length > 0 ? `${visa}（${details.join('・')}）` : visa;
  }
  if (member.occupationMode === 'overseas_other') {
    const loc = member.overseasLocation.trim() || '海外';
    const field = member.overseasField.trim();
    return field ? `${loc}（${field}）` : loc;
  }
  return member.occupationJp.trim() || '—';
}

/**
 * Formats education school type + major uniformly.
 */
export function formatSchoolTypeDisplay(schoolType: string, majorJp: string): string {
  const m = majorJp.trim();
  if (m && ['専門高校', '短期大学', '大学', '大学院'].includes(schoolType)) {
    return `${schoolType}\n「${m}」`;
  }
  return schoolType;
}

/**
 * Formats medical / additional information (追加情報).
 */
export function formatAdditionalInfo(medical: MedicalChecklist): string {
  const flags: string[] = [];
  if (medical.hasChronicCondition) flags.push('持病・既往症あり');
  if (medical.hasSurgeryHistory) flags.push('手術歴あり');
  if (medical.takesRegularMedication) flags.push('定期通院・服薬あり');
  if (medical.hasAllergy) flags.push('アレルギーあり');
  if (medical.hasTattoo) flags.push('タトゥーあり');

  const detail = medical.detailJp.trim();
  if (flags.length === 0 && !detail) {
    return '特になし';
  }
  if (flags.length > 0 && detail) {
    return `${flags.join('・')}：${detail}`;
  }
  return detail || flags.join('・');
}

/**
 * Formats vision display cleanly.
 */
export function formatVision(value: string, corrected: boolean): string {
  const clean = value.trim().replace(',', '.');
  if (!clean) return '—';
  return corrected ? `${clean}（矯正）` : clean;
}

/**
 * Bilingual vs Full Japanese label dictionary matching the Google Sheet 1:1.
 */
export function getSheetLabels(mode: OutputMode) {
  const bi = mode === 'bilingual';
  const lbl = (jp: string, id: string) => (bi ? `${jp}\n(${id})` : jp);

  return {
    title: '履歴書',
    no: 'NO',
    createdDate: '作成日',
    furigana: 'ふりがな',
    name: lbl('氏名', 'Nama'),
    photoPlaceholder: bi ? 'Pas Foto\n(3×4)' : '写真\n(3×4)',
    birthDate: lbl('生年月日', 'Tanggal lahir'),
    age: lbl('年齢', 'Usia'),
    gender: lbl('性別', 'Jenis Kelamin'),
    dominantHand: lbl('利き手', 'Tangan Dominan'),
    birthPlace: lbl('出身地', 'Tempat Lahir'),
    vision: lbl('視力', 'Visus'),
    visionRight: bi ? '右 (Kanan)' : '右',
    visionLeft: bi ? '左 (Kiri)' : '左',
    height: lbl('身長', 'Tinggi Badan'),
    weight: lbl('体重', 'Berat Badan'),
    maritalStatus: lbl('既婚・未婚', 'Status'),
    smoking: lbl('喫煙', 'Merokok'),
    drinking: lbl('飲酒', 'Minum Alkohol'),
    bloodType: lbl('血液型', 'Gol Darah'),
    address: lbl('現住所', 'Alamat'),
    hobby: lbl('趣味・特技', 'Hobby'),

    // Section 2: Travel
    travelHeader: lbl('日本への渡航履歴', 'Pernah ke Jepang / Luar Negeri?'),
    travelPeriod: lbl('渡航時期', 'Kapan'),
    travelPurpose: lbl('渡航目的', 'Tujuan / Visa'),
    sswRemaining: lbl('特定技能残日数', 'Sisa Masa Kerja Tokutei Ginou'),

    // Section 3: Education
    eduHeader: lbl('最終学歴', 'Riwayat Pendidikan'),
    eduStart: lbl('入学年月', 'Th Masuk'),
    eduEnd: lbl('卒業年月', 'Th Lulus'),
    eduSchool: lbl('学校名', 'Nama Sekolah'),
    eduType: lbl('学歴', 'Jenis Sekolah'),

    // Section 4: Work History (Opsi B: explicit 勤務地 + 在留資格・区分)
    workHeader: lbl('職歴', 'Riwayat Pekerjaan'),
    workStart: lbl('入社年月', 'Th Masuk'),
    workEnd: lbl('退職年月', 'Th Keluar'),
    workCompany: lbl('会社名', 'Nama Perusahaan'),
    workLocation: lbl('勤務地', 'Lokasi / Prefektur'),
    workVisa: lbl('在留資格・区分', 'Jenis Visa / Status'),
    workJob: lbl('仕事', 'Pekerjaan'),
    workDesc: lbl('仕事内容', 'Deskripsi Pekerjaan'),
    workEmpty: bi ? '職歴なし（Tidak ada pengalaman kerja）' : '職歴なし',

    // Section 5: Certificates
    certHeader: lbl('資格・免許', 'Sertifikat Keahlian'),
    certDate: lbl('取得年月', 'Tanggal'),
    certName: lbl('資格', 'Nama Sertifikat'),
    certCode: lbl('区分・レベル', 'Kode / Level'),
    certEmpty: bi ? '特になし（Belum ada sertifikat）' : '特になし',

    // Section 6: Family
    familyHeader: lbl('家族構成', 'Keluarga'),
    familyNo: lbl('順番', 'No'),
    familyRelation: lbl('続柄', 'Hubungan'),
    familyName: lbl('氏名', 'Nama'),
    familyAge: lbl('年齢', 'Usia'),
    familyJob: lbl('仕事内容', 'Pekerjaan'),

    // Section 7-9
    goalHeader: lbl('日本での目標', 'Tujuan ke Jepang'),
    commentHeader: bi
      ? 'コメント（候補者は書かない / Catatan Staff）'
      : 'コメント（候補者記入不可）',
    additionalHeader: lbl('追加情報', 'Keterangan Tambahan'),
  };
}
