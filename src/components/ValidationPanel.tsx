import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { ValidationIssue } from '../types/rirekisho';

interface ValidationPanelProps {
  issues: ValidationIssue[];
  onAutoFix: (fixKey: NonNullable<ValidationIssue['autoFixKey']>) => void;
  onJumpToSection: (section: ValidationIssue['section']) => void;
}

const SECTION_LABELS: Record<ValidationIssue['section'], string> = {
  profile: 'Data Diri',
  travel: 'Riwayat Jepang & Sisa TG',
  education: 'Pendidikan',
  work: 'Riwayat Kerja & Visa',
  certificates: 'Sertifikat',
  family: 'Keluarga',
  goal: 'Tujuan ke Jepang',
  additional: 'Keterangan Tambahan',
};

export const ValidationPanel: React.FC<ValidationPanelProps> = ({
  issues,
  onAutoFix,
  onJumpToSection,
}) => {
  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');

  const readinessScore = Math.max(
    0,
    Math.min(100, 100 - errors.length * 14 - warnings.length * 5)
  );

  return (
    <div className="space-y-4">
      {/* Score Summary Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pre-Flight Quality Check (品質チェック)
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-slate-900">
              {errors.length === 0 && warnings.length === 0
                ? 'Siap Kirim ke Perusahaan Jepang!'
                : errors.length === 0
                ? 'Hampir Sempurna — Cek Peringatan Ringan'
                : `${errors.length} Kesalahan Wajib Diperbaiki`}
            </h3>
          </div>
          <div className="flex flex-col items-end">
            <span
              className={`text-2xl font-extrabold tabular-nums ${
                readinessScore >= 90
                  ? 'text-emerald-600'
                  : readinessScore >= 70
                  ? 'text-amber-600'
                  : 'text-rose-600'
              }`}
            >
              {readinessScore}%
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              {errors.length} Error · {warnings.length} Peringatan
            </span>
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              readinessScore >= 90
                ? 'bg-emerald-500'
                : readinessScore >= 70
                ? 'bg-amber-500'
                : 'bg-rose-500'
            }`}
            style={{ width: `${readinessScore}%` }}
          />
        </div>
      </div>

      {issues.length === 0 ? (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div className="text-sm">
            <p className="font-semibold">Semua data terstandarisasi dan valid!</p>
            <p className="mt-1 text-xs text-emerald-800">
              Prefektur Jepang, jenis visa (在留資格), usia otomatis, format tanggal, tanda baca Jepang, dan kelengkapan dokumen sudah lolos pemeriksaan. Anda dapat langsung ekspor ke PDF atau Excel (.xlsx).
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {issues.map((issue) => {
            const isError = issue.severity === 'error';
            return (
              <div
                key={issue.id}
                className={`rounded-xl border p-3.5 transition ${
                  isError
                    ? 'border-rose-200 bg-rose-50/60'
                    : 'border-amber-200 bg-amber-50/60'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {isError ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onJumpToSection(issue.section)}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                          isError
                            ? 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                        }`}
                      >
                        {SECTION_LABELS[issue.section]}
                      </button>
                      <span
                        className={`text-xs font-semibold ${
                          isError ? 'text-rose-900' : 'text-amber-900'
                        }`}
                      >
                        {issue.message}
                      </span>
                    </div>
                    {issue.suggestion && (
                      <p className="mt-1 text-xs text-slate-600">
                        <Sparkles className="mr-1 inline h-3 w-3 text-emerald-600" />
                        {issue.suggestion}
                      </p>
                    )}
                    {issue.autoFixKey && (
                      <button
                        type="button"
                        onClick={() => onAutoFix(issue.autoFixKey!)}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
                      >
                        <Wrench className="h-3.5 w-3.5" />
                        Perbaiki Otomatis (1-Click Fix)
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
