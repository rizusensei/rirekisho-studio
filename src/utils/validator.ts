import { ALL_PREFECTURES } from '../data/masterData';
import type { RirekishoData, UiLang, ValidationIssue } from '../types/rirekisho';
import { deriveJapanTravelSummary, parseFlexibleDate } from './calculations';
import { isKatakanaFurigana } from './katakana';

const INDONESIAN_HINTS =
  /\b(tidak|apakah|sedang|dalam|perawatan|obat|karena|dengan|untuk|adalah|pengalaman|bekerja|perusahaan|saya|boleh|dihapus|membantu|pekerjaan)\b/i;

export function validateRirekisho(
  data: RirekishoData,
  uiLang: UiLang = 'id'
): ValidationIssue[] {
  const ja = uiLang === 'ja';
  const msg = (idText: string, jaText: string) => (ja ? jaText : idText);
  const issues: ValidationIssue[] = [];

  // 1. Profile checks
  if (!data.fullName.trim()) {
    issues.push({
      id: 'missing-name',
      severity: 'error',
      section: 'profile',
      message: msg('Nama lengkap (氏名) belum diisi.', '氏名（パスポート表記）が未入力です。'),
    });
  } else if (data.fullName !== data.fullName.toUpperCase()) {
    issues.push({
      id: 'lowercase-name',
      severity: 'warning',
      section: 'profile',
      message: msg(
        'Nama lengkap sebaiknya HURUF KAPITAL semua (sesuai paspor & standar sheet).',
        '氏名はすべて大文字アルファベット（パスポート表記）に統一することを推奨します。'
      ),
      autoFixKey: 'uppercase_name',
    });
  }

  if (!data.furigana.trim()) {
    issues.push({
      id: 'missing-furigana',
      severity: 'error',
      section: 'profile',
      message: msg('ふりがな (Katakana nama) belum diisi.', 'ふりがな（カタカナ）が未入力です。'),
    });
  } else if (!isKatakanaFurigana(data.furigana)) {
    issues.push({
      id: 'invalid-furigana',
      severity: 'error',
      section: 'profile',
      message: msg(
        'ふりがな mengandung huruf non-Katakana. Gunakan Katakana & tanda tengah 「・」.',
        'ふりがなにカタカナ以外の文字が含まれています。全角カタカナと中黒「・」を使用してください。'
      ),
      suggestion: msg(
        'Klik tombol "Auto Katakana" di sebelah kolom ふりがな.',
        'ふりがな欄の「自動カタカナ変換」ボタンをご利用ください。'
      ),
    });
  }

  if (!data.birthDate) {
    issues.push({
      id: 'missing-dob',
      severity: 'error',
      section: 'profile',
      message: msg(
        'Tanggal lahir (生年月日) belum diisi sehingga usia tidak dapat dihitung otomatis.',
        '生年月日が未入力のため、年齢を自動計算できません。'
      ),
    });
  }

  if (!data.birthPlace.trim()) {
    issues.push({
      id: 'missing-birthplace',
      severity: 'warning',
      section: 'profile',
      message: msg('Tempat lahir (出身地) masih kosong.', '出身地が未入力です。'),
    });
  }

  if (!data.address.trim()) {
    issues.push({
      id: 'missing-address',
      severity: 'error',
      section: 'profile',
      message: msg('Alamat domisili saat ini (現住所) belum diisi.', '現住所が未入力です。'),
    });
  }

  if (!data.photoDataUrl) {
    issues.push({
      id: 'missing-photo',
      severity: 'warning',
      section: 'profile',
      message: msg('Pas foto 3:4 belum diunggah.', '証明写真（3:4）が未登録です。'),
      suggestion: msg(
        'Unggah & crop pas foto latar polos agar langsung masuk ke PDF & Excel.',
        '無地背景の証明写真をアップロードして3:4にトリミングすると、PDF・Excelへ自動反映されます。'
      ),
    });
  }

  for (const [labelId, labelJa, val] of [
    ['Kanan (右)', '右', data.visionRight],
    ['Kiri (左)', '左', data.visionLeft],
  ]) {
    if (!val.trim()) {
      issues.push({
        id: `missing-vision-${labelJa}`,
        severity: 'warning',
        section: 'profile',
        message: msg(
          `Visus mata ${labelId} belum diisi.`,
          `視力（${labelJa}）が未入力です。`
        ),
      });
    } else if (val.includes('-')) {
      issues.push({
        id: `negative-vision-${labelJa}`,
        severity: 'error',
        section: 'profile',
        message: msg(
          `Visus mata ${labelId} memakai angka minus (${val}). Standar Jepang memakai skala visus 0.1–2.0.`,
          `視力（${labelJa}）にマイナス値（${val}）が入力されています。日本基準の視力（0.1〜2.0）を選択してください。`
        ),
      });
    }
  }

  if (!data.heightCm || !/^\d+(\.\d+)?$/.test(data.heightCm.trim())) {
    issues.push({
      id: 'invalid-height',
      severity: 'error',
      section: 'profile',
      message: msg(
        'Tinggi badan (身長) harus angka murni tanpa satuan "cm".',
        '身長は単位「cm」を除いた半角数字のみで入力してください。'
      ),
    });
  }

  if (!data.weightKg || !/^\d+(\.\d+)?$/.test(data.weightKg.trim())) {
    issues.push({
      id: 'invalid-weight',
      severity: 'error',
      section: 'profile',
      message: msg(
        'Berat badan (体重) harus angka murni tanpa satuan "kg".',
        '体重は単位「kg」を除いた半角数字のみで入力してください。'
      ),
    });
  }

  // 2. Education checks
  if (data.education.length === 0) {
    issues.push({
      id: 'missing-edu',
      severity: 'error',
      section: 'education',
      message: msg('Riwayat pendidikan (最終学歴) masih kosong.', '最終学歴が未登録です。'),
    });
  }

  data.education.forEach((edu, idx) => {
    const n = idx + 1;
    if (!edu.schoolName.trim()) {
      issues.push({
        id: `edu-name-${edu.id}`,
        severity: 'error',
        section: 'education',
        message: msg(
          `Pendidikan #${n}: Nama sekolah belum diisi.`,
          `学歴 #${n}：学校名が未入力です。`
        ),
      });
    }
    const d1 = parseFlexibleDate(edu.startDate, false);
    const d2 = parseFlexibleDate(edu.endDate, true);
    if (!d1 || !d2) {
      issues.push({
        id: `edu-date-${edu.id}`,
        severity: 'warning',
        section: 'education',
        message: msg(
          `Pendidikan #${n} (${edu.schoolName || edu.schoolType}): Tanggal masuk atau lulus belum lengkap.`,
          `学歴 #${n}（${edu.schoolName || edu.schoolType}）：入学年月または卒業年月が未入力です。`
        ),
      });
    } else if (d1 > d2) {
      issues.push({
        id: `edu-date-order-${edu.id}`,
        severity: 'error',
        section: 'education',
        message: msg(
          `Pendidikan #${n} (${edu.schoolName}): Tanggal masuk lebih lambat daripada tanggal lulus.`,
          `学歴 #${n}（${edu.schoolName}）：入学年月が卒業年月より後になっています。`
        ),
      });
    } else {
      const years = (d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
      if (edu.schoolType === '小学校' && (years < 4.5 || years > 7.5)) {
        issues.push({
          id: `edu-dur-${edu.id}`,
          severity: 'warning',
          section: 'education',
          message: msg(
            `Pendidikan #${n} (小学校): Durasi ${years.toFixed(1)} tahun tampak tidak biasa (umumnya ~6 tahun).`,
            `学歴 #${n}（小学校）：在籍期間が ${years.toFixed(1)} 年となっています（通常は約6年）。念のためご確認ください。`
          ),
        });
      }
      if (
        (edu.schoolType === '中学校' || edu.schoolType === '高校' || edu.schoolType === '専門高校') &&
        (years < 2.2 || years > 4.5)
      ) {
        issues.push({
          id: `edu-dur-${edu.id}`,
          severity: 'warning',
          section: 'education',
          message: msg(
            `Pendidikan #${n} (${edu.schoolType}): Durasi ${years.toFixed(1)} tahun tampak tidak biasa (umumnya ~3 tahun).`,
            `学歴 #${n}（${edu.schoolType}）：在籍期間が ${years.toFixed(1)} 年となっています（通常は約3年）。念のためご確認ください。`
          ),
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
        message: msg(
          `Pendidikan #${n} (${edu.schoolType}): Jurusan (学科) dalam Bahasa Jepang wajib diisi.`,
          `学歴 #${n}（${edu.schoolType}）：専攻・学科（日本語）の入力が必須です。`
        ),
      });
    }
  });

  // 3. Work History checks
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
        message: msg(
          `Riwayat Kerja #${n}: Nama perusahaan belum diisi.`,
          `職歴 #${n}：会社名が未入力です。`
        ),
      });
    }

    if (w.country === 'JP') {
      if (!w.prefecture || !ALL_PREFECTURES.includes(w.prefecture)) {
        issues.push({
          id: `work-pref-${w.id}`,
          severity: 'error',
          section: 'work',
          message: msg(
            `Riwayat Kerja #${n} (${w.companyName || 'Jepang'}): Prefektur resmi (47 都道府県) wajib dipilih.`,
            `職歴 #${n}（${w.companyName || '日本'}）：公式47都道府県から勤務地を選択してください。`
          ),
        });
      }
      if (!w.visaOrStatus.trim()) {
        issues.push({
          id: `work-visa-${w.id}`,
          severity: 'error',
          section: 'work',
          message: msg(
            `Riwayat Kerja #${n} (${w.companyName || 'Jepang'}): Jenis Visa (在留資格) wajib dipilih.`,
            `職歴 #${n}（${w.companyName || '日本'}）：在留資格（技能実習・特定技能1号など）を選択してください。`
          ),
        });
      }
    } else if (!w.visaOrStatus.trim()) {
      issues.push({
        id: `work-status-${w.id}`,
        severity: 'warning',
        section: 'work',
        message: msg(
          `Riwayat Kerja #${n} (${w.companyName || 'Lokal'}): Status kerja (正社員 / アルバイト / 家業) belum dipilih.`,
          `職歴 #${n}（${w.companyName || '国内'}）：雇用区分（正社員・アルバイト・家業等）が未選択です。`
        ),
      });
    }

    if (!w.jobTitleJp.trim() || !w.jobDescriptionJp.trim()) {
      issues.push({
        id: `work-desc-${w.id}`,
        severity: 'warning',
        section: 'work',
        message: msg(
          `Riwayat Kerja #${n}: Pekerjaan (仕事) atau Deskripsi (仕事内容) masih kosong.`,
          `職歴 #${n}：仕事（職種）または仕事内容が未入力です。`
        ),
      });
    }

    if (INDONESIAN_HINTS.test(w.jobDescriptionJp) || INDONESIAN_HINTS.test(w.jobTitleJp)) {
      issues.push({
        id: `work-id-text-${w.id}`,
        severity: 'warning',
        section: 'work',
        message: msg(
          `Riwayat Kerja #${n}: Terdeteksi kata Bahasa Indonesia di kolom pekerjaan/deskripsi Jepang.`,
          `職歴 #${n}：仕事・仕事内容欄にインドネシア語が残っている可能性があります。`
        ),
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
        message: msg(
          `Riwayat Kerja #${n} (${w.companyName}): Tanggal masuk atau keluar belum lengkap.`,
          `職歴 #${n}（${w.companyName}）：入社年月または退職年月が未入力です。`
        ),
      });
    } else if (d2 && d1 > d2) {
      issues.push({
        id: `work-date-order-${w.id}`,
        severity: 'error',
        section: 'work',
        message: msg(
          `Riwayat Kerja #${n} (${w.companyName}): Tanggal masuk lebih lambat daripada tanggal keluar.`,
          `職歴 #${n}（${w.companyName}）：入社年月が退職年月より後になっています。`
        ),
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
          message: msg(
            `Riwayat Kerja #${n} (${w.companyName}) tumpang tindih (overlap) waktunya dengan pekerjaan sebelumnya.`,
            `職歴 #${n}（${w.companyName}）の期間が前の職歴と重複しています。兼業・アルバイト等でなければ年月をご確認ください。`
          ),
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
      message: msg(
        'Urutan Riwayat Pekerjaan (職歴) belum kronologis dari yang paling lama ke terbaru.',
        '職歴の並び順が時系列（古い順）になっていません。'
      ),
      autoFixKey: 'sort_work_history',
    });
  }

  const travel = deriveJapanTravelSummary(data);
  if (travel.ssw1Exceeded) {
    issues.push({
      id: 'ssw1-exceeded',
      severity: 'error',
      section: 'travel',
      message: msg(
        `Total masa kerja 特定技能1号 (${travel.ssw1UsedDays} hari) melebihi batas maksimal 5 tahun (1.825 hari).`,
        `特定技能1号の累計在留期間（約${travel.ssw1UsedDays}日）が上限の5年（1,825日）を超過しています。在留期間をご確認ください。`
      ),
    });
  }

  // 4. Certificates checks
  if (data.certificates.length === 0) {
    issues.push({
      id: 'missing-certs',
      severity: 'warning',
      section: 'certificates',
      message: msg(
        'Belum ada sertifikat (資格・免許) seperti JFT-Basic / JLPT / Ujian SSW.',
        '資格・免許（JFT-Basic・JLPT・特定技能評価試験等）が未登録です。'
      ),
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
        message: msg(
          'Belum terdeteksi sertifikat Bahasa Jepang (JFT-Basic A2 / JLPT N4 ke atas).',
          '日本語資格（JFT-Basic A2 / JLPT N4以上）が登録されていません。'
        ),
      });
    }
  }

  // 5. Family checks
  if (data.family.length === 0) {
    issues.push({
      id: 'missing-family',
      severity: 'warning',
      section: 'family',
      message: msg('Susunan keluarga (家族構成) belum diisi.', '家族構成が未入力です。'),
    });
  }

  // 6. Goal & Additional info language hygiene
  if (!data.goalInJapanJp.trim()) {
    issues.push({
      id: 'missing-goal',
      severity: 'error',
      section: 'goal',
      message: msg('Tujuan ke Jepang (日本での目標) belum diisi.', '日本での目標が未入力です。'),
    });
  } else {
    if (INDONESIAN_HINTS.test(data.goalInJapanJp)) {
      issues.push({
        id: 'goal-indonesian',
        severity: 'error',
        section: 'goal',
        message: msg(
          'Terdeteksi teks Bahasa Indonesia di kolom 日本での目標. Kolom ini harus murni Bahasa Jepang.',
          '「日本での目標」欄にインドネシア語が含まれています。日本語のみで記載してください。'
        ),
      });
    }
    if (/[\u3040-\u30FF\u4E00-\u9FFF]\s*[.,]/.test(data.goalInJapanJp)) {
      issues.push({
        id: 'goal-latin-punct',
        severity: 'warning',
        section: 'goal',
        message: msg(
          'Terdapat tanda titik/koma Latin (. atau ,) di tengah kalimat Jepang pada 日本での目標.',
          '「日本での目標」に半角のピリオド・カンマ（. / ,）が混在しています。'
        ),
        suggestion: msg(
          'Gunakan tanda baca Jepang 「。」 dan 「、」 agar rapi.',
          '日本語の句読点「。」「、」に統一してください。'
        ),
        autoFixKey: 'fix_japanese_punctuation',
      });
    }
  }

  if (INDONESIAN_HINTS.test(data.medical.detailJp)) {
    issues.push({
      id: 'medical-indonesian',
      severity: 'error',
      section: 'additional',
      message: msg(
        'Terdeteksi teks Bahasa Indonesia di 追加情報 (Keterangan Tambahan). Tulis dalam Bahasa Jepang.',
        '「追加情報」欄にインドネシア語が残っています。受け入れ企業様向けに日本語で記載してください。'
      ),
    });
  }

  const workHasLatinPunct = data.workHistory.some((w) =>
    /[\u3040-\u30FF\u4E00-\u9FFF]\s*[.,]/.test(w.jobDescriptionJp)
  );
  if (workHasLatinPunct && !issues.some((i) => i.autoFixKey === 'fix_japanese_punctuation')) {
    issues.push({
      id: 'work-latin-punct',
      severity: 'warning',
      section: 'work',
      message: msg(
        'Terdapat tanda titik/koma Latin (. atau ,) di deskripsi pekerjaan (仕事内容).',
        '仕事内容欄に半角のピリオド・カンマ（. / ,）が混在しています。'
      ),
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
