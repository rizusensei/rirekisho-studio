import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileJson,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Languages,
  LayoutDashboard,
  PanelRightClose,
  PanelRightOpen,
  PenSquare,
  Plus,
  Printer,
  Table2,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { RirekishoForm, type FormTabId } from './components/RirekishoForm';
import { RirekishoPreview } from './components/RirekishoPreview';
import {
  createBlankRirekisho,
  createSampleExJapanCandidate,
  createSampleFreshCandidate,
} from './data/samples';
import type { OutputMode, RirekishoData, ValidationIssue } from './types/rirekisho';
import { fixJapanesePunctuationInText, validateRirekisho } from './utils/validator';

const STORAGE_KEY = 'rirekisho_studio_candidates_v1';

function loadInitialCandidates(): RirekishoData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  return [createSampleFreshCandidate(), createSampleExJapanCandidate()];
}

export function App() {
  const [candidates, setCandidates] = useState<RirekishoData[]>(loadInitialCandidates);
  const [activeId, setActiveId] = useState<string>(() => loadInitialCandidates()[0].id);
  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [outputMode, setOutputMode] = useState<OutputMode>('bilingual');
  const [activeTab, setActiveTab] = useState<FormTabId>('profile');
  const [mobilePane, setMobilePane] = useState<'form' | 'preview'>('form');
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [previewZoom, setPreviewZoom] = useState<number | 'fit'>('fit');
  const [fitScale, setFitScale] = useState<number>(0.84);
  const [rosterOpen, setRosterOpen] = useState<boolean>(false);
  const [exportingXlsx, setExportingXlsx] = useState<boolean>(false);
  const [toast, setToast] = useState<string>('');
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el || !showPreview || view !== 'editor') return;
    const updateScale = () => {
      const avail = el.clientWidth - 36;
      if (avail > 200) {
        setFitScale(Math.max(0.45, Math.min(1, avail / 794)));
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mobilePane, showPreview, view]);

  const effectiveScale = previewZoom === 'fit' ? fitScale : previewZoom / 100;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates));
    } catch {
      // storage quota warning
    }
  }, [candidates]);

  const activeData = useMemo(
    () => candidates.find((c) => c.id === activeId) || candidates[0],
    [candidates, activeId]
  );

  const issues = useMemo(() => validateRirekisho(activeData), [activeData]);
  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 3200);
  };

  const updateActive = (updater: (prev: RirekishoData) => RirekishoData) => {
    setCandidates((list) =>
      list.map((item) =>
        item.id === activeData.id
          ? { ...updater(item), updatedAt: new Date().toISOString() }
          : item
      )
    );
  };

  const handleAutoFix = (fixKey: NonNullable<ValidationIssue['autoFixKey']>) => {
    if (fixKey === 'uppercase_name') {
      updateActive((prev) => ({ ...prev, fullName: prev.fullName.toUpperCase() }));
      showToast('Nama lengkap diubah ke HURUF KAPITAL.');
    } else if (fixKey === 'sort_work_history') {
      updateActive((prev) => ({
        ...prev,
        workHistory: [...prev.workHistory].sort((a, b) =>
          (a.startDate || '9999').localeCompare(b.startDate || '9999')
        ),
      }));
      showToast('Riwayat pekerjaan diurutkan secara kronologis.');
    } else if (fixKey === 'fix_japanese_punctuation') {
      updateActive((prev) => ({
        ...prev,
        goalInJapanJp: fixJapanesePunctuationInText(prev.goalInJapanJp),
        workHistory: prev.workHistory.map((w) => ({
          ...w,
          jobDescriptionJp: fixJapanesePunctuationInText(w.jobDescriptionJp),
        })),
      }));
      showToast('Tanda titik/koma Latin diperbaiki menjadi 「。」 dan 「、」.');
    }
  };

  const handleCreateCandidate = () => {
    const nextNo = String(candidates.length + 1);
    const created = createBlankRirekisho(nextNo);
    setCandidates((prev) => [created, ...prev]);
    setActiveId(created.id);
    setActiveTab('profile');
    setView('editor');
    setRosterOpen(false);
    showToast('Rirekisho kandidat baru dibuat.');
  };

  const handleOpenEditorFor = (id: string) => {
    setActiveId(id);
    setView('editor');
    setRosterOpen(false);
  };

  const handleDuplicateCandidate = (cand: RirekishoData) => {
    const copy: RirekishoData = {
      ...JSON.parse(JSON.stringify(cand)),
      id: `cand_${Math.random().toString(36).slice(2, 10)}`,
      fullName: `${cand.fullName} (COPY)`,
      updatedAt: new Date().toISOString(),
    };
    setCandidates((prev) => [copy, ...prev]);
    setActiveId(copy.id);
    setRosterOpen(false);
    showToast('Data kandidat berhasil diduplikasi.');
  };

  const handleDeleteCandidate = (id: string) => {
    if (candidates.length <= 1) {
      showToast('Minimal harus ada 1 data kandidat.');
      return;
    }
    const remaining = candidates.filter((c) => c.id !== id);
    setCandidates(remaining);
    if (activeId === id) {
      setActiveId(remaining[0].id);
    }
    showToast('Kandidat dihapus.');
  };

  const handleExportExcel = async (target: RirekishoData = activeData) => {
    try {
      setExportingXlsx(true);
      const { exportRirekishoToExcel } = await import('./utils/exportExcel');
      await exportRirekishoToExcel(target, outputMode);
      showToast(
        `Berhasil ekspor Excel (.xlsx) versi ${
          outputMode === 'japanese' ? 'Full Jepang' : 'Bilingual ID+JP'
        }!`
      );
    } catch (err) {
      console.error(err);
      showToast('Gagal mengekspor Excel. Coba ulangi.');
    } finally {
      setExportingXlsx(false);
    }
  };

  const handleExportCandidateList = async () => {
    try {
      const { exportCandidateListExcel } = await import('./utils/exportExcel');
      await exportCandidateListExcel(candidates);
      showToast(`Rekap 候補者リスト (${candidates.length} kandidat) berhasil diunduh!`);
    } catch (err) {
      console.error(err);
      showToast('Gagal mengekspor 候補者リスト.');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeData.fullName || 'rirekisho').replace(/[^A-Za-z0-9]+/g, '_')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup JSON kandidat diunduh.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && typeof parsed === 'object' && 'fullName' in parsed) {
          const imported: RirekishoData = {
            ...createBlankRirekisho(),
            ...parsed,
            id: `imp_${Math.random().toString(36).slice(2, 10)}`,
            updatedAt: new Date().toISOString(),
          };
          setCandidates((prev) => [imported, ...prev]);
          setActiveId(imported.id);
          setView('editor');
          setRosterOpen(false);
          showToast(`Berhasil impor JSON: ${imported.fullName || 'Kandidat'}`);
        } else {
          showToast('Format file JSON tidak dikenali.');
        }
      } catch {
        showToast('Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLoadSample = (kind: 'fresh' | 'exjapan') => {
    const base =
      kind === 'fresh' ? createSampleFreshCandidate() : createSampleExJapanCandidate();
    const created = { ...base, id: `s_${Date.now()}` };
    setCandidates((prev) => [created, ...prev]);
    setActiveId(created.id);
    setView('editor');
    setRosterOpen(false);
    showToast(
      kind === 'fresh'
        ? 'Contoh Kandidat Fresh SSW dimuat.'
        : 'Contoh Eks-Jepang (GJ + TG1) dimuat.'
    );
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Hidden JSON File Input */}
      <input
        ref={jsonInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleImportJson}
      />

      {/* TOP COMMAND BAR (hidden on print) */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5">
          {/* Left: Brand, View Switcher (Dashboard / Editor), & Candidate Selector */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="flex items-center gap-2.5 text-left hover:opacity-90 transition"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold tracking-tight text-slate-900 leading-none">
                  Rirekisho Studio
                </h1>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                  履歴書 Builder · 16 SSW &amp; 技能実習
                </p>
              </div>
            </button>

            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            {/* Dashboard <-> Editor Nav */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setView('dashboard')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  view === 'dashboard'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => setView('editor')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  view === 'editor'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PenSquare className="h-3.5 w-3.5" />
                Editor
              </button>
            </div>

            {view === 'editor' && (
              <button
                type="button"
                onClick={() => setRosterOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left hover:border-emerald-400 hover:bg-emerald-50/40 transition"
              >
                <FolderOpen className="h-4 w-4 text-emerald-700 shrink-0" />
                <div className="max-w-[140px] sm:max-w-[180px]">
                  <p className="truncate text-xs font-bold text-slate-900 leading-tight">
                    {activeData.candidateNo ? `#${activeData.candidateNo} ` : ''}
                    {activeData.fullName || 'Kandidat Baru'}
                  </p>
                  <p className="truncate text-[10px] text-slate-500 leading-tight">
                    Ganti kandidat ({candidates.length})
                  </p>
                </div>
              </button>
            )}
          </div>

          {/* Right: Output Mode Toggle, Hide/Unhide Preview, Validation, Export */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Bilingual vs Full Japanese Toggle */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5"
              title="Pilih bahasa label pada Preview, Excel (.xlsx), dan PDF"
            >
              <span className="px-2 text-[11px] font-bold text-slate-500 hidden xl:inline-flex items-center gap-1">
                <Languages className="h-3.5 w-3.5" />
                Output:
              </span>
              <button
                type="button"
                onClick={() => setOutputMode('bilingual')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  outputMode === 'bilingual'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bilingual (Sheet)
              </button>
              <button
                type="button"
                onClick={() => setOutputMode('japanese')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  outputMode === 'japanese'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Full 日本語
              </button>
            </div>

            {view === 'editor' && (
              <>
                {/* Hide / Unhide Live Preview Toggle (Desktop) */}
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className={`hidden lg:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                    showPreview
                      ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                  title={showPreview ? 'Sembunyikan panel Live Preview' : 'Tampilkan panel Live Preview'}
                >
                  {showPreview ? (
                    <>
                      <PanelRightClose className="h-4 w-4 text-slate-500" />
                      Hide Preview
                    </>
                  ) : (
                    <>
                      <PanelRightOpen className="h-4 w-4 text-emerald-700" />
                      Show Preview
                    </>
                  )}
                </button>

                {/* Validation Status Pill */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('validate');
                    setMobilePane('form');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold border transition ${
                    errorCount > 0
                      ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                      : warningCount > 0
                      ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {errorCount > 0 ? (
                    <>
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errorCount} Error
                    </>
                  ) : warningCount > 0 ? (
                    <>
                      <AlertCircle className="h-3.5 w-3.5" />
                      {warningCount} Cek
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Valid
                    </>
                  )}
                </button>

                {/* Export Excel */}
                <button
                  type="button"
                  disabled={exportingXlsx}
                  onClick={() => handleExportExcel(activeData)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 transition active:scale-[0.98]"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  {exportingXlsx ? 'Membuat...' : 'Export .xlsx'}
                </button>

                {/* Print / Save as PDF */}
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 transition active:scale-[0.98]"
                >
                  <Printer className="h-4 w-4" />
                  Cetak / PDF (A4)
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile View Switcher (only in editor) */}
        {view === 'editor' && (
          <div className="flex border-t border-slate-100 bg-slate-50 px-4 py-1.5 lg:hidden">
            <div className="grid w-full grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setMobilePane('form')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                  mobilePane === 'form'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                <PenSquare className="h-3.5 w-3.5" />
                Isi Formulir
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('preview')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                  mobilePane === 'preview'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Preview 履歴書
              </button>
            </div>
          </div>
        )}
      </header>

      {/* CANDIDATE ROSTER DRAWER OVERLAY */}
      {rosterOpen && (
        <div className="no-print fixed inset-0 z-40 flex bg-slate-900/40 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-r border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Daftar Kandidat (LocalStorage)
                </h2>
                <p className="text-xs text-slate-500">
                  Kelola banyak rirekisho &amp; ekspor rekap 候補者リスト sekaligus.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRosterOpen(false)}
                className="rounded-lg px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 border-b border-slate-100 bg-slate-50 p-3">
              <button
                type="button"
                onClick={handleCreateCandidate}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800 transition"
              >
                <Plus className="h-4 w-4" />
                Kandidat Baru
              </button>
              <button
                type="button"
                onClick={handleExportCandidateList}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition"
              >
                <Table2 className="h-4 w-4" />
                Export 候補者リスト
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                <Download className="h-3.5 w-3.5" />
                Backup JSON Aktif
              </button>
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                <Upload className="h-3.5 w-3.5" />
                Impor JSON
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {candidates.map((c) => {
                const isSelected = c.id === activeData.id;
                const candIssues = validateRirekisho(c);
                const cErr = candIssues.filter((i) => i.severity === 'error').length;
                return (
                  <div
                    key={c.id}
                    onClick={() => handleOpenEditorFor(c.id)}
                    className={`cursor-pointer rounded-xl border p-3 transition ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/60 ring-1 ring-emerald-200'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            NO.{c.candidateNo || '-'}
                          </span>
                          {c.lpkSource && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                              {c.lpkSource}
                            </span>
                          )}
                          {cErr === 0 ? (
                            <span className="text-[10px] font-bold text-emerald-600">✓ Valid</span>
                          ) : (
                            <span className="text-[10px] font-bold text-rose-600">
                              {cErr} Error
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-sm font-bold text-slate-900">
                          {c.fullName || '(Belum ada nama)'}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {c.furigana || 'ふりがな未入力'} · {c.workHistory.length} 職歴 ·{' '}
                          {c.certificates.length} 資格
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicateCandidate(c);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70"
                          title="Duplikasi"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCandidate(c.id);
                          }}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                          title="Hapus"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-200 bg-slate-50 p-3 space-y-1.5">
              <p className="text-[11px] font-bold text-slate-600">Muat Contoh Template:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleLoadSample('fresh')}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <FileJson className="h-3.5 w-3.5 text-emerald-600" />
                  Contoh Fresh SSW
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadSample('exjapan')}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <FileJson className="h-3.5 w-3.5 text-blue-600" />
                  Contoh Eks-Jepang
                </button>
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setRosterOpen(false)} />
        </div>
      )}

      {/* MAIN CONTENT: DASHBOARD OR SPLIT EDITOR */}
      {view === 'dashboard' ? (
        <main className="no-print flex-1 overflow-y-auto">
          <DashboardView
            candidates={candidates}
            activeId={activeData.id}
            outputMode={outputMode}
            onOpenEditor={handleOpenEditorFor}
            onCreateNew={handleCreateCandidate}
            onDuplicate={handleDuplicateCandidate}
            onDelete={handleDeleteCandidate}
            onExportSingleExcel={(cand) => handleExportExcel(cand)}
            onExportCandidateList={handleExportCandidateList}
            onImportJsonClick={() => jsonInputRef.current?.click()}
            onLoadSample={handleLoadSample}
          />
        </main>
      ) : (
        <main className="no-print flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
          {/* LEFT PANE: GUIDED FORM (expands cleanly when preview is hidden) */}
          <section
            className={`${
              showPreview
                ? 'lg:col-span-6 xl:col-span-6 border-r border-slate-200 bg-white'
                : 'lg:col-span-12 bg-slate-100'
            } lg:h-[calc(100vh-57px)] lg:overflow-hidden ${
              mobilePane === 'form' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div
              className={
                showPreview
                  ? 'h-full'
                  : 'mx-auto h-full max-w-4xl border-x border-slate-200 bg-white shadow-sm'
              }
            >
              <RirekishoForm
                data={activeData}
                issues={issues}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onChange={updateActive}
                onAutoFix={handleAutoFix}
              />
            </div>
          </section>

          {/* RIGHT PANE: LIVE 1:1 A4 PREVIEW (togglable on desktop, always accessible via mobile tab) */}
          <section
            className={`lg:col-span-6 xl:col-span-6 flex-col bg-slate-200/75 lg:h-[calc(100vh-57px)] ${
              mobilePane === 'preview' ? 'flex' : 'hidden'
            } ${showPreview ? 'lg:flex' : 'lg:hidden'}`}
          >
              {/* Preview Mini Toolbar */}
              <div className="flex items-center justify-between border-b border-slate-300/80 bg-slate-100/90 px-4 py-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                    Live Preview A4 (1:1 Sheet)
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Mode: {outputMode === 'bilingual' ? 'Bilingual (ID + JP)' : 'Full Jepang (日本語のみ)'}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewZoom((z) => {
                        const cur = z === 'fit' ? Math.round(fitScale * 100) : z;
                        return Math.max(55, cur - 10);
                      })
                    }
                    className="rounded-md p-1 text-slate-600 hover:bg-slate-200"
                    title="Perkecil"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewZoom('fit')}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                      previewZoom === 'fit'
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-700 hover:bg-slate-200'
                    }`}
                    title="Pas dengan lebar layar (Auto-Fit)"
                  >
                    {previewZoom === 'fit'
                      ? `Fit (${Math.round(fitScale * 100)}%)`
                      : `${previewZoom}%`}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewZoom((z) => {
                        const cur = z === 'fit' ? Math.round(fitScale * 100) : z;
                        return Math.min(125, cur + 10);
                      })
                    }
                    className="rounded-md p-1 text-slate-600 hover:bg-slate-200"
                    title="Perbesar"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Scrollable A4 Paper Canvas */}
              <div ref={previewContainerRef} className="flex-1 overflow-auto p-4">
                <div
                  className="mx-auto"
                  style={{
                    width: `${Math.round(794 * effectiveScale)}px`,
                  }}
                >
                  <div
                    className="bg-white shadow-xl ring-1 ring-slate-300/90 p-5 sm:p-6 transition-transform"
                    style={{
                      width: '794px',
                      minHeight: '1123px',
                      transform: `scale(${effectiveScale})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    <RirekishoPreview data={activeData} outputMode={outputMode} />
                  </div>
                </div>
              </div>
          </section>
        </main>
      )}

      {/* DEDICATED PRINT-ONLY A4 CONTAINER */}
      <div className="hidden print-only-container">
        <RirekishoPreview data={activeData} outputMode={outputMode} />
      </div>

      {/* TOAST FEEDBACK */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
