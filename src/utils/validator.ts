import { ALL_PREFECTURES } from '../data/masterData';
import type { RirekishoData, ValidationIssue } from '../types/rirekisho';
import { deriveJapanTravelSummary, parseFlexibleDate } from './calculations';
import { isKatakanaFurigana } from './katakana';

const INDONESIAN_HINTS =
  /\b(tidak|apakah|sedang|dalam|perawatan|obat|karena|dengan|untuk|adalah|pengalaman|bekerja|perusahaan|saya|boleh|dihapus|membantu|pekerjaan)\b/i;

export function validateRirekisho(data: RirekishoData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // 1. Profile checks
  if (!data.fullName.trim()) {
    issues.push({
      id: 'missing-name',
      severity: 'error',
      section: 'profile',
      message: 'Nama lengkap (氏名) belum diisi.',
    });
  } else if (data.fullName !== data.fullName.toUpperCase()) {
    issues.push({
      id: 'lowercase-name',
      severity: 'warning',
      section: 'profile',
      message: 'Nama lengkap sebaiknya HURUF KAPITAL semua (sesuai paspor & standar sheet).',
      autoFixKey: 'uppercase_name',
    });
  }

  if (!data.furigana.trim()) {
    issues.push({
      id: 'missing-furigana',
      severity: 'error',
      section: 'profile',
      message: 'ふりがな (Katakana nama) belum diisi.',
    });
  } else if (!isKatakanaFurigana(data.furigana)) {
    issues.push({
      id: 'invalid-furigana',
      severity: 'error',
      section: 'profile',
      message: 'ふりがな mengandung huruf non-Katakana. Gunakan Katakana & tanda tengah 「・」.',
      suggestion: 'Klik tombol "Auto Katakana" di sebelah kolom ふりがな.',
    });
  }

  if (!data.birthDate) {
    issues.push({
      id: 'missing-dob',
      severity: 'error',
      section: 'profile',
      message: 'Tanggal lahir (生年月日) belum diisi sehingga usia tidak dapat dihitung otomatis.',
    });
  }

  if (!data.birthPlace.trim()) {
    issues.push({
      id: 'missing-birthplace',
      severity: 'warning',
      section: 'profile',
      message: 'Tempat lahir (出身地) masih kosong.',
    });
  }

  if (!data.address.trim()) {
    issues.push({
      id: 'missing-address',
      severity: 'error',
      section: 'profile',
      message: 'Alamat domisili saat ini (現住所) belum diisi.',
    });
  }

  if (!data.photoDataUrl) {
    issues.push({
      id: 'missing-photo',
      severity: 'warning',
      section: 'profile',
      message: 'Pas foto 3:4 belum diunggah.',
      suggestion: 'Unggah & crop pas foto latar polos agar langsung masuk ke PDF & Excel.',
    });
  }

  // Vision check (reject diopters like -2.7 or comma 1,0)
  for (const [label, val] of [
    ['Kanan (右)', data.visionRight],
    ['Kiri (左)', data.visionLeft],
  ]) {
    if (!val.trim()) {
      issues.push({
        id: `missing-vision-${label}`,
        severity: 'warning',
        section: 'profile',
        message: `Visus mata ${label} belum diisi.`,
      });
    } else if (val.includes('-')) {
      issues.push({
        id: `negative-vision-${label}`,
        severity: 'error',
        section: 'profile',
        message: `Visus mata ${label} memakai angka minus (${val}). Standar Jepang memakai skala visus 0.1–2.0, bukan dioptri minus.`,
        suggestion: 'Pilih skala visus Jepang dari dropdown (mis. minus -2.5 ≈ 0.1).',
      });
    }
  }

  if (!data.heightCm || !/^\d+(\.\d+)?$/.test(data.heightCm.trim())) {
    issues.push({
      id: 'invalid-height',
      severity: 'error',
      section: 'profile',
      message: 'Tinggi badan (身長) harus angka murni tanpa satuan "cm".',
    });
  }

  if (!data.weightKg || !/^\d+(\.\d+)?$/.test(data.weightKg.trim())) {
    issues.push({
      id: 'invalid-weight',
      severity: 'error',
      section: 'profile',
      message: 'Berat badan (体重) harus angka murni tanpa satuan "kg".',
    });
  }

  // 2. Education checks
  if (data.education.length === 0) {
    issues.push({
      id: 'missing-edu',
      severity: 'error',
      section: 'education',
      message: 'Riwayat pendidikan (最終学歴) masih kosong.',
    });
  }

  data.education.forEach((edu, idx) => {
    const n = idx + 1;
    if (!edu.schoolName.trim()) {
      issues.push({
        id: `edu-name-${edu.id}`,
        severity: 'error',
        section: 'education',
        message: `Pendidikan #${n}: Nama sekolah belum diisi.`,
      });
    }
    const d1 = parseFlexibleDate(edu.startDate, false);
    const d2 = parseFlexibleDate(edu.endDate, true);
    if (!d1 || !d2) {
      issues.push({
        id: `edu-date-${edu.id}`,
        severity: 'warning',
        section: 'education',
        message: `Pendidikan #${n} (${edu.schoolName || edu.schoolType}): Tanggal masuk atau lulus belum lengkap.`,
      });
    } else if (d1 > d2) {
      issues.push({
        id: `edu-date-order-${edu.id}`,
        severity: 'error',
        section: 'education',
        message: `Pendidikan #${n} (${edu.schoolName}): Tanggal masuk lebih lambat daripada tanggal lulus.`,
      });
    } else {
      const years = (d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
      if (edu.schoolType === '小学校' && (years < 4.5 || years > 7.5)) {
        issues.push({
          id: `edu-dur-${edu.id}`,
          severity: 'warning',
          section: 'education',
          message: `Pendidikan #${n} (小学校): Durasi ${years.toFixed(1)} tahun tampak tidak biasa (umumnya ~6 tahun). Mohon cek kembali.`,
        });
      }
      if ((edu.schoolType === '中学校' || edu.schoolType === '高校' || edu.schoolType === '専門高校') && (years < 2.2 || years > 4.5)) {
        issues.push({
          id: `edu-dur-${edu.id}`,
          severity: 'warning',
          section: 'education',
          message: `Pendidikan #${n} (${edu.schoolType}): Durasi ${years.toFixed(1)} tahun tampak tidak biasa (umumnya ~3 tahun). Mohon cek kembali.`,
        });
      }
    }

    if (
      ['専門高校', '短期大学', '大学', '大学院'].includes(edu.schoolType) &&
      !edu.majorJp.trim()
    ) {
      issues.push({
        id: `edu-major-${edu.id}`,
        severity: 'error',
        section: 'education',
        message: `Pendidikan #${n} (${edu.schoolType}): Jurusan (学科) dalam Bahasa Jepang wajib diisi.`,
      });
    }
  });

  // 3. Work History checks (CRITICAL: Visa, Prefecture, Chronology, Gap/Overlap)
  let needsSort = false;
  let prevStart: Date | null = null;
  let prevEnd: Date | null = null;

  data.workHistory.forEach((w, idx) => {
    const n = idx + 1;
    if (!w.companyName.trim()) {
      issues.push({
        id: `work-company-${w.id}`,
        severity: 'error',
        section: 'work',
        message: `Riwayat Kerja #${n}: Nama perusahaan belum diisi.`,
      });
    }

    if (w.country === 'JP') {
      if (!w.prefecture || !ALL_PREFECTURES.includes(w.prefecture)) {
        issues.push({
          id: `work-pref-${w.id}`,
          severity: 'error',
          section: 'work',
          message: `Riwayat Kerja #${n} (${w.companyName || 'Jepang'}): Prefektur resmi (都道府県) wajib dipilih agar tidak hilang/typo seperti "北海道県".`,
        });
      }
      if (!w.visaOrStatus.trim()) {
        issues.push({
          id: `work-visa-${w.id}`,
          severity: 'error',
          section: 'work',
          message: `Riwayat Kerja #${n} (${w.companyName || 'Jepang'}): Jenis Visa (在留資格) wajib dipilih (技能実習 / 特定技能1号 / dll.).`,
        });
      }
    } else if (!w.visaOrStatus.trim()) {
      issues.push({
        id: `work-status-${w.id}`,
        severity: 'warning',
        section: 'work',
        message: `Riwayat Kerja #${n} (${w.companyName || 'Lokal'}): Status kerja (正社員 / アルバイト / 家業) belum dipilih.`,
      });
    }

    if (!w.jobTitleJp.trim() || !w.jobDescriptionJp.trim()) {
      issues.push({
        id: `work-desc-${w.id}`,
        severity: 'warning',
        section: 'work',
        message: `Riwayat Kerja #${n}: Pekerjaan (仕事) atau Deskripsi (仕事内容) masih kosong.`,
      });
    }

    if (INDONESIAN_HINTS.test(w.jobDescriptionJp) || INDONESIAN_HINTS.test(w.jobTitleJp)) {
      issues.push({
        id: `work-id-text-${w.id}`,
        severity: 'warning',
        section: 'work',
        message: `Riwayat Kerja #${n}: Terdeteksi kata Bahasa Indonesia di kolom pekerjaan/deskripsi Jepang.`,
      });
    }

    const d1 = parseFlexibleDate(w.startDate, false);
    const d2 = w.isCurrent
      ? parseFlexibleDate(data.createdDate || new Date().toISOString().slice(0, 10), true)
      : parseFlexibleDate(w.endDate, true);

    if (!d1 || (!w.isCurrent && !d2)) {
      issues.push({
        id: `work-date-${w.id}`,
        severity: 'error',
        section: 'work',
        message: `Riwayat Kerja #${n} (${w.companyName}): Tanggal masuk atau keluar belum lengkap.`,
      });
    } else if (d2 && d1 > d2) {
      issues.push({
        id: `work-date-order-${w.id}`,
        severity: 'error',
        section: 'work',
        message: `Riwayat Kerja #${n} (${w.companyName}): Tanggal masuk lebih lambat daripada tanggal keluar.`,
      });
    } else if (d1 && d2) {
      if (prevStart && d1 < prevStart) {
        needsSort = true;
      }
      if (prevEnd && d1 < prevEnd && (!prevStart || d1 >= prevStart)) {
        issues.push({
          id: `work-overlap-${w.id}`,
          severity: 'warning',
          section: 'work',
          message: `Riwayat Kerja #${n} (${w.companyName}) tumpang tindih (overlap) waktunya dengan pekerjaan sebelumnya. Pastikan benar (mis. part-time bersamaan).`,
        });
      }
      prevStart = d1;
      prevEnd = d2;
    }
  });

  if (needsSort) {
    issues.push({
      id: 'work-unsorted',
      severity: 'warning',
      section: 'work',
      message: 'Urutan Riwayat Pekerjaan (職歴) belum kronologis dari yang paling lama ke terbaru.',
      autoFixKey: 'sort_work_history',
    });
  }

  // SSW1 Ceiling Check
  const travel = deriveJapanTravelSummary(data);
  if (travel.ssw1Exceeded) {
    issues.push({
      id: 'ssw1-exceeded',
      severity: 'error',
      section: 'travel',
      message: `Total masa kerja 特定技能1号 (${travel.ssw1UsedDays} hari) melebihi batas maksimal 5 tahun (1.825 hari). Mohon verifikasi tanggal visa!`,
    });
  }

  // 4. Certificates checks
  if (data.certificates.length === 0) {
    issues.push({
      id: 'missing-certs',
      severity: 'warning',
      section: 'certificates',
      message: 'Belum ada sertifikat (資格・免許) seperti JFT-Basic / JLPT / Ujian SSW.',
    });
  } else {
    const hasJapaneseCert = data.certificates.some((c) =>
      /(JFT|JLPT|日本語|J\.TEST|NAT)/i.test(`${c.certNameJp} ${c.shortCode}`)
    );
    if (!hasJapaneseCert) {
      issues.push({
        id: 'missing-jp-cert',
        severity: 'warning',
        section: 'certificates',
        message: 'Belum terdeteksi sertifikat Bahasa Jepang (JFT-Basic A2 / JLPT N4 ke atas).',
      });
    }
  }

  // 5. Family checks
  if (data.family.length === 0) {
    issues.push({
      id: 'missing-family',
      severity: 'warning',
      section: 'family',
      message: 'Susunan keluarga (家族構成) belum diisi.',
    });
  }

  // 6. Goal & Additional info language hygiene
  if (!data.goalInJapanJp.trim()) {
    issues.push({
      id: 'missing-goal',
      severity: 'error',
      section: 'goal',
      message: 'Tujuan ke Jepang (日本での目標) belum diisi.',
    });
  } else {
    if (INDONESIAN_HINTS.test(data.goalInJapanJp)) {
      issues.push({
        id: 'goal-indonesian',
        severity: 'error',
        section: 'goal',
        message: 'Terdeteksi teks Bahasa Indonesia di kolom 日本での目標. Kolom ini harus murni Bahasa Jepang.',
      });
    }
    if (/[\u3040-\u30FF\u4E00-\u9FFF]\s*[.,]/.test(data.goalInJapanJp)) {
      issues.push({
        id: 'goal-latin-punct',
        severity: 'warning',
        section: 'goal',
        message: 'Terdapat tanda titik/koma Latin (. atau ,) di tengah kalimat Jepang pada 日本での目標.',
        suggestion: 'Gunakan tanda baca Jepang 「。」 dan 「、」 agar rapi.',
        autoFixKey: 'fix_japanese_punctuation',
      });
    }
  }

  if (INDONESIAN_HINTS.test(data.medical.detailJp)) {
    issues.push({
      id: 'medical-indonesian',
      severity: 'error',
      section: 'additional',
      message: 'Terdeteksi teks Bahasa Indonesia di 追加情報 (Keterangan Tambahan). Tulis dalam Bahasa Jepang agar terbaca perusahaan penerima.',
    });
  }

  // Also check Latin punctuation in work descriptions
  const workHasLatinPunct = data.workHistory.some((w) =>
    /[\u3040-\u30FF\u4E00-\u9FFF]\s*[.,]/.test(w.jobDescriptionJp)
  );
  if (workHasLatinPunct && !issues.some((i) => i.autoFixKey === 'fix_japanese_punctuation')) {
    issues.push({
      id: 'work-latin-punct',
      severity: 'warning',
      section: 'work',
      message: 'Terdapat tanda titik/koma Latin (. atau ,) di deskripsi pekerjaan (仕事内容).',
      autoFixKey: 'fix_japanese_punctuation',
    });
  }

  return issues;
}

export function fixJapanesePunctuationInText(text: string): string {
  return text
    .replace(/([\u3040-\u30FF\u4E00-\u9FFF])\s*\./g, '$1。')
    .replace(/([\u3040-\u30FF\u4E00-\u9FFF])\s*,/g, '$1、');
}
