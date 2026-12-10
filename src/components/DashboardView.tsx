import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Copy,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  Plane,
  Plus,
  Search,
  Sparkles,
  Table2,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { INDUSTRY_FIELDS } from '../data/masterData';
import type { OutputMode, RirekishoData } from '../types/rirekisho';
import { calculateAge, deriveJapanTravelSummary } from '../utils/calculations';
import { validateRirekisho } from '../utils/validator';

interface DashboardViewProps {
  candidates: RirekishoData[];
  activeId: string;
  outputMode: OutputMode;
  onOpenEditor: (id: string) => void;
  onCreateNew: () => void;
  onDuplicate: (cand: RirekishoData) => void;
  onDelete: (id: string) => void;
  onExportSingleExcel: (cand: RirekishoData) => void;
  onExportCandidateList: () => void;
  onImportJsonClick: () => void;
  onLoadSample: (kind: 'fresh' | 'exjapan') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  candidates,
  activeId,
  outputMode,
  onOpenEditor,
  onCreateNew,
  onDuplicate,
  onDelete,
  onExportSingleExcel,
  onExportCandidateList,
  onImportJsonClick,
  onLoadSample,
}) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'ready' | 'needs_fix' | 'ex_japan'>('all');
  const [showGuide, setShowGuide] = useState(true);

  const enriched = useMemo(() => {
    return candidates.map((c) => {
      const issues = validateRirekisho(c);
      const errors = issues.filter((i) => i.severity === 'error').length;
      const warnings = issues.filter((i) => i.severity === 'warning').length;
      const travel = deriveJapanTravelSummary(c);
      const age = calculateAge(c.birthDate, c.createdDate);
      const field = INDUSTRY_FIELDS.find((f) => f.id === c.targetFieldId);
      return { cand: c, errors, warnings, travel, age, field };
    });
  }, [candidates]);

  const stats = useMemo(() => {
    const total = enriched.length;
    const ready = enriched.filter((e) => e.errors === 0).length;
    const needsFix = enriched.filter((e) => e.errors > 0).length;
    const exJapan = enriched.filter((e) => e.travel.hasJapanHistory).length;
    return { total, ready, needsFix, exJapan };
  }, [enriched]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter(({ cand, errors, travel }) => {
      if (filterStatus === 'ready' && errors > 0) return false;
      if (filterStatus === 'needs_fix' && errors === 0) return false;
      if (filterStatus === 'ex_japan' && !travel.hasJapanHistory) return false;
      if (!q) return true;
      const hay = [
        cand.fullName,
        cand.furigana,
        cand.lpkSource,
        cand.candidateNo,
        ...cand.certificates.map((x) => `${x.shortCode} ${x.certNameJp}`),
        ...cand.workHistory.map((w) => `${w.companyName} ${w.prefecture} ${w.visaOrStatus}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [enriched, search, filterStatus]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      {/* HERO BANNER */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 p-6 sm:p-7 text-white shadow-md">
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wide text-emerald-50 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" />
              16 Bidang 特定技能 (SSW) &amp; 技能実習 · Offline Master Data
            </div>
            <h2 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">
              Dashboard Pembuatan 履歴書 (Rirekisho) Standar Jepang
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
              Buat, validasi, dan seragamkan data kandidat tanpa kesalahan prefektur, jenis visa, usia, atau sisa masa kerja TG1 — langsung ekspor ke <strong>Excel (.xlsx)</strong> dan <strong>PDF A4</strong> dalam mode <strong>Bilingual</strong> atau <strong>Full 日本語</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-emerald-900 shadow-sm hover:bg-emerald-50 transition active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Buat Rirekisho Baru
            </button>
            <button
              type="button"
              onClick={onImportJsonClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              <Upload className="h-4 w-4" />
              Impor JSON
            </button>
            <button
              type="button"
              onClick={onExportCandidateList}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              <Table2 className="h-4 w-4" />
              Export 候補者リスト
            </button>
          </div>
        </div>
      </section>

      {/* 4-STEP QUICK START GUIDE */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-extrabold text-slate-900">
              Cara Pakai Cepat (4 Langkah Mudah)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="text-xs font-semibold text-slate-500 hover:text-emerald-700 transition"
          >
            {showGuide ? 'Sembunyikan Panduan' : 'Tampilkan Panduan'}
          </button>
        </div>

        {showGuide && (
          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '1',
                title: 'Isi Data Diri & Foto 3×4',
                desc: 'Masukkan nama kapital lalu klik Auto Katakana. Isi tgl lahir (dd/mm/yyyy) agar usia otomatis, lalu crop pas foto 3×4.',
              },
              {
                step: '2',
                title: 'Isi Kerja, Visa & Pendidikan',
                desc: 'Isi periode cukup mm/yyyy. Untuk kerja di Jepang wajib pilih 47 Prefektur & Visa resmi, atau gunakan Kamus 16 SSW & 技能実習.',
              },
              {
                step: '3',
                title: 'Cek Validasi (品質チェック)',
                desc: 'Periksa skor kesiapan dokumen. Gunakan 1-Click Fix untuk merapikan urutan kronologi & tanda baca Jepang.',
              },
              {
                step: '4',
                title: 'Pilih Bahasa & Export',
                desc: 'Pilih Bilingual (Sheet) atau Full 日本語 di bar atas, lalu unduh Excel (.xlsx) atau Cetak / PDF A4.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-100 bg-slate-50/75 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-700 text-xs font-extrabold text-white">
                    {item.step}
                  </span>
                  <h4 className="text-xs font-extrabold text-slate-900">{item.title}</h4>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* KPI SUMMARY CARDS */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Kandidat</span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">{stats.total}</p>
          <p className="text-[11px] text-slate-400">Tersimpan otomatis di browser</p>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">Siap Kirim (0 Error)</span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-700 tabular-nums">
            {stats.ready}
          </p>
          <p className="text-[11px] text-emerald-700/80">Lolos validasi standar Jepang</p>
        </div>

        <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-900">Perlu Dilengkapi</span>
            <AlertCircle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-700 tabular-nums">
            {stats.needsFix}
          </p>
          <p className="text-[11px] text-amber-800/80">Masih ada field wajib / error</p>
        </div>

        <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-900">Eks-Jepang (GJ / TG)</span>
            <Plane className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-blue-700 tabular-nums">
            {stats.exJapan}
          </p>
          <p className="text-[11px] text-blue-800/80">Sisa TG1 terhitung otomatis</p>
        </div>
      </section>

      {/* CANDIDATE ROSTER SECTION */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Daftar Rirekisho Kandidat ({filtered.length})
            </h3>
            <p className="text-xs text-slate-500">
              Klik kandidat mana saja untuk mulai mengedit atau langsung ekspor ke Excel ({outputMode === 'japanese' ? 'Full 日本語' : 'Bilingual'}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, LPK, prefektur, visa..."
                className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-bold">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'ready', label: 'Siap Kirim' },
                  { id: 'needs_fix', label: 'Perlu Cek' },
                  { id: 'ex_japan', label: 'Eks-Jepang' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterStatus(f.id)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    filterStatus === f.id
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cards List */}
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-bold text-slate-700">Tidak ada kandidat yang cocok</p>
            <p className="mt-1 text-xs text-slate-500">
              Ubah kata kunci pencarian, atau buat Rirekisho baru sekarang.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
            {filtered.map(({ cand, errors, warnings, travel, age, field }) => {
              const isCurrent = cand.id === activeId;
              return (
                <div
                  key={cand.id}
                  className={`group flex flex-col justify-between rounded-xl border p-4 transition hover:shadow-md ${
                    isCurrent
                      ? 'border-emerald-400 bg-emerald-50/25 ring-1 ring-emerald-200'
                      : 'border-slate-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <div className="flex gap-3.5">
                    {/* 3:4 Mini Thumbnail */}
                    <div className="h-20 w-15 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center">
                      {cand.photoDataUrl ? (
                        <img
                          src={cand.photoDataUrl}
                          alt={cand.fullName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-lg font-extrabold text-slate-400">
                          {(cand.fullName || '?').slice(0, 1)}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          NO.{cand.candidateNo || '-'}
                        </span>
                        {cand.lpkSource && (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            {cand.lpkSource}
                          </span>
                        )}
                        {errors === 0 ? (
                          <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            {warnings > 0 ? `Siap (${warnings} saran)` : 'Siap Kirim'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                            <AlertCircle className="h-3 w-3" />
                            {errors} Error
                          </span>
                        )}
                      </div>

                      <h4 className="mt-1 truncate text-sm font-extrabold text-slate-900">
                        {cand.fullName || '(Kandidat Belum Bernama)'}
                      </h4>
                      <p className="truncate text-[11px] text-slate-500">
                        {cand.furigana || 'ふりがな未入力'} · {cand.gender}
                        {age !== null ? ` · ${age}歳` : ''}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-1.5 text-[10.5px]">
                        {field && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                            <Briefcase className="h-3 w-3 text-slate-500" />
                            {field.nameJp}
                          </span>
                        )}
                        {travel.hasJapanHistory && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-800 border border-blue-200/70">
                            <Plane className="h-3 w-3" />
                            Eks-Jepang
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                          <Award className="h-3 w-3 text-slate-400" />
                          {cand.certificates.length} Sertifikat
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onExportSingleExcel(cand)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition"
                        title="Langsung unduh Excel (.xlsx)"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        .xlsx
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate(cand)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                        title="Duplikasi Kandidat"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(cand.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 transition"
                        title="Hapus Kandidat"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenEditor(cand.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
                    >
                      Buka Editor
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Sample Loader Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3 text-xs">
          <span className="font-semibold text-slate-600">
            Ingin melihat contoh pengisian standar?
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onLoadSample('fresh')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-400 hover:text-emerald-800 transition"
            >
              + Tambah Contoh Fresh SSW
            </button>
            <button
              type="button"
              onClick={() => onLoadSample('exjapan')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-blue-400 hover:text-blue-800 transition"
            >
              + Tambah Contoh Eks-Jepang (GJ + TG1)
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
