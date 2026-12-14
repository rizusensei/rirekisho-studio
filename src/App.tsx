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
  Globe,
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
import { fmt, getDict } from './i18n';
import type { OutputMode, RirekishoData, UiLang, ValidationIssue } from './types/rirekisho';
import { fixJapanesePunctuationInText, validateRirekisho } from './utils/validator';

const STORAGE_KEY = 'rirekisho_studio_candidates_v1';
const UI_LANG_STORAGE_KEY = 'rirekisho_studio_ui_lang_v1';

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

function loadInitialUiLang(): UiLang {
  try {
    const saved = localStorage.getItem(UI_LANG_STORAGE_KEY);
    if (saved === 'ja' || saved === 'id') return saved;
  } catch {
    // ignore
  }
  return 'id';
}

export function App() {
  const [candidates, setCandidates] = useState<RirekishoData[]>(loadInitialCandidates);
  const [activeId, setActiveId] = useState<string>(() => loadInitialCandidates()[0].id);
  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [uiLang, setUiLang] = useState<UiLang>(loadInitialUiLang);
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

  const dict = getDict(uiLang);
  const a = dict.app;
  const r = dict.roster;
  const tt = dict.toasts;

  useEffect(() => {
    try {
      localStorage.setItem(UI_LANG_STORAGE_KEY, uiLang);
      document.documentElement.lang = uiLang;
    } catch {
      // ignore
    }
  }, [uiLang]);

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

  const issues = useMemo(() => validateRirekisho(activeData, uiLang), [activeData, uiLang]);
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
      showToast(tt.upperName);
    } else if (fixKey === 'sort_work_history') {
      updateActive((prev) => ({
        ...prev,
        workHistory: [...prev.workHistory].sort((aItem, bItem) =>
          (aItem.startDate || '9999').localeCompare(bItem.startDate || '9999')
        ),
      }));
      showToast(tt.sortedWork);
    } else if (fixKey === 'fix_japanese_punctuation') {
      updateActive((prev) => ({
        ...prev,
        goalInJapanJp: fixJapanesePunctuationInText(prev.goalInJapanJp),
        workHistory: prev.workHistory.map((w) => ({
          ...w,
          jobDescriptionJp: fixJapanesePunctuationInText(w.jobDescriptionJp),
        })),
      }));
      showToast(tt.fixedPunct);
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
    showToast(tt.created);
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
    showToast(tt.duplicated);
  };

  const handleDeleteCandidate = (id: string) => {
    if (candidates.length <= 1) {
      showToast(tt.minOne);
      return;
    }
    const remaining = candidates.filter((c) => c.id !== id);
    setCandidates(remaining);
    if (activeId === id) {
      setActiveId(remaining[0].id);
    }
    showToast(tt.deleted);
  };

  const handleExportExcel = async (target: RirekishoData = activeData) => {
    try {
      setExportingXlsx(true);
      const { exportRirekishoToExcel } = await import('./utils/exportExcel');
      await exportRirekishoToExcel(target, outputMode);
      showToast(outputMode === 'japanese' ? tt.exportedXlsxJa : tt.exportedXlsxBi);
    } catch (err) {
      console.error(err);
      showToast(tt.exportXlsxErr);
    } finally {
      setExportingXlsx(false);
    }
  };

  const handleExportCandidateList = async () => {
    try {
      const { exportCandidateListExcel } = await import('./utils/exportExcel');
      await exportCandidateListExcel(candidates);
      showToast(fmt(tt.exportedList, { count: candidates.length }));
    } catch (err) {
      console.error(err);
      showToast(tt.exportListErr);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(activeData.fullName || 'rirekisho').replace(/[^A-Za-z0-9]+/g, '_')}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(tt.backupJson);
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
          showToast(fmt(tt.importedJson, { name: imported.fullName || a.candidateNew }));
        } else {
          showToast(tt.invalidJson);
        }
      } catch {
        showToast(tt.readJsonErr);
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
    showToast(kind === 'fresh' ? tt.sampleFreshLoaded : tt.sampleExJapanLoaded);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-slate-100 text-slate-900 ${
        view === 'editor' ? 'lg:h-screen lg:overflow-hidden' : ''
      }`}
    >
      <input
        ref={jsonInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleImportJson}
      />

      {/* TOP COMMAND BAR (shrink-0 prevents any overlap with panes below!) */}
      <header
        className={`no-print shrink-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md ${
          view === 'dashboard' ? 'sticky top-0' : ''
        }`}
      >
        <div className="mx-auto flex flex-wrap items-center justify-between gap-2 px-3.5 py-2">
          {/* Left: Brand, View Switcher, & Candidate Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="flex items-center gap-2 text-left hover:opacity-90 transition"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold tracking-tight text-slate-900 leading-none">
                  Rirekisho Studio
                </h1>
                <p
                  className={`mt-0.5 text-[10px] font-medium text-slate-500 ${
                    view === 'editor' ? 'hidden 2xl:block' : 'block'
                  }`}
                >
                  {a.subtitle}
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
                {a.navDashboard}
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
                {a.navEditor}
              </button>
            </div>

            {view === 'editor' && (
              <button
                type="button"
                onClick={() => setRosterOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left hover:border-emerald-400 hover:bg-emerald-50/40 transition"
              >
                <FolderOpen className="h-4 w-4 text-emerald-700 shrink-0" />
                <div className="max-w-[130px] sm:max-w-[165px]">
                  <p className="truncate text-xs font-bold text-slate-900 leading-tight">
                    {activeData.candidateNo ? `#${activeData.candidateNo} ` : ''}
                    {activeData.fullName || a.candidateNew}
                  </p>
                  <p className="truncate text-[10px] text-slate-500 leading-tight">
                    {fmt(a.switchCandidate, { count: candidates.length })}
                  </p>
                </div>
              </button>
            )}
          </div>

          {/* Right: UI Language Switch, Output Mode Toggle, Hide/Show Preview, Validation, Export */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* UI LANGUAGE SWITCHER (ID vs 日本語のみ) */}
            <div
              className="inline-flex items-center rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-0.5"
              title={uiLang === 'ja' ? '画面の表示言語を切り替え' : 'Ganti bahasa antarmuka aplikasi (UI)'}
            >
              <span className="px-1.5 text-[11px] font-bold text-indigo-700 inline-flex items-center gap-1">
                <Globe className="h-3.5 w-3.5" />
                <span className="hidden 2xl:inline">{a.uiLabel}</span>
              </span>
              <button
                type="button"
                onClick={() => setUiLang('id')}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  uiLang === 'id'
                    ? 'bg-white text-indigo-800 shadow-xs'
                    : 'text-indigo-700/70 hover:text-indigo-900'
                }`}
              >
                {a.uiId}
              </button>
              <button
                type="button"
                onClick={() => setUiLang('ja')}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  uiLang === 'ja'
                    ? 'bg-white text-indigo-800 shadow-xs'
                    : 'text-indigo-700/70 hover:text-indigo-900'
                }`}
              >
                {a.uiJa}
              </button>
            </div>

            {/* CV OUTPUT LANGUAGE TOGGLE (Bilingual vs Full 日本語) */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5"
              title={a.outputTooltip}
            >
              <span className="px-1.5 text-[11px] font-bold text-slate-500 hidden 2xl:inline-flex items-center gap-1">
                <Languages className="h-3.5 w-3.5" />
                {a.outputLabel}
              </span>
              <button
                type="button"
                onClick={() => setOutputMode('bilingual')}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  outputMode === 'bilingual'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {a.outputBilingual}
              </button>
              <button
                type="button"
                onClick={() => setOutputMode('japanese')}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  outputMode === 'japanese'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {a.outputJapanese}
              </button>
            </div>

            {view === 'editor' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className={`hidden lg:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                    showPreview
                      ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                  title={showPreview ? a.hidePreviewTitle : a.showPreviewTitle}
                >
                  {showPreview ? (
                    <>
                      <PanelRightClose className="h-4 w-4 text-slate-500" />
                      {a.hidePreview}
                    </>
                  ) : (
                    <>
                      <PanelRightOpen className="h-4 w-4 text-emerald-700" />
                      {a.showPreview}
                    </>
                  )}
                </button>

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
                      {fmt(a.statusError, { count: errorCount })}
                    </>
                  ) : warningCount > 0 ? (
                    <>
                      <AlertCircle className="h-3.5 w-3.5" />
                      {fmt(a.statusWarn, { count: warningCount })}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {a.statusValid}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={exportingXlsx}
                  onClick={() => handleExportExcel(activeData)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 transition active:scale-[0.98]"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  {exportingXlsx ? a.exporting : a.exportXlsx}
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 transition active:scale-[0.98]"
                >
                  <Printer className="h-4 w-4" />
                  {a.printPdf}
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
                  mobilePane === 'form' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <PenSquare className="h-3.5 w-3.5" />
                {a.mobileForm}
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('preview')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                  mobilePane === 'preview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                {a.mobilePreview}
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
                <h2 className="text-base font-extrabold text-slate-900">{r.title}</h2>
                <p className="text-xs text-slate-500">{r.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setRosterOpen(false)}
                className="rounded-lg px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100"
              >
                {r.close}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 border-b border-slate-100 bg-slate-50 p-3">
              <button
                type="button"
                onClick={handleCreateCandidate}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800 transition"
              >
                <Plus className="h-4 w-4" />
                {r.newCandidate}
              </button>
              <button
                type="button"
                onClick={handleExportCandidateList}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition"
              >
                <Table2 className="h-4 w-4" />
                {r.exportList}
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                <Download className="h-3.5 w-3.5" />
                {r.backupJson}
              </button>
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                <Upload className="h-3.5 w-3.5" />
                {r.importJson}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {candidates.map((c) => {
                const isSelected = c.id === activeData.id;
                const candIssues = validateRirekisho(c, uiLang);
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
                            <span className="text-[10px] font-bold text-emerald-600">
                              {r.valid}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-rose-600">
                              {fmt(r.errors, { count: cErr })}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-sm font-bold text-slate-900">
                          {c.fullName || r.unnamed}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {c.furigana || r.noFurigana} ·{' '}
                          {fmt(r.metaSummary, {
                            work: c.workHistory.length,
                            cert: c.certificates.length,
                          })}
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
                          title={r.duplicateTitle}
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
                          title={r.deleteTitle}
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
              <p className="text-[11px] font-bold text-slate-600">{r.loadSampleLabel}</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleLoadSample('fresh')}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <FileJson className="h-3.5 w-3.5 text-emerald-600" />
                  {r.sampleFresh}
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadSample('exjapan')}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <FileJson className="h-3.5 w-3.5 text-blue-600" />
                  {r.sampleExJapan}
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
            uiLang={uiLang}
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
        <main className="no-print flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          {/* LEFT PANE: GUIDED FORM */}
          <section
            className={`${
              showPreview
                ? 'lg:col-span-6 xl:col-span-6 border-r border-slate-200 bg-white'
                : 'lg:col-span-12 bg-slate-100'
            } lg:h-full lg:min-h-0 lg:overflow-hidden ${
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
                uiLang={uiLang}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onChange={updateActive}
                onAutoFix={handleAutoFix}
              />
            </div>
          </section>

          {/* RIGHT PANE: LIVE 1:1 A4 PREVIEW */}
          <section
            className={`lg:col-span-6 xl:col-span-6 flex-col bg-slate-200/75 lg:h-full lg:min-h-0 lg:overflow-hidden ${
              mobilePane === 'preview' ? 'flex' : 'hidden'
            } ${showPreview ? 'lg:flex' : 'lg:hidden'}`}
          >
            <div className="flex items-center justify-between border-b border-slate-300/80 bg-slate-100/90 px-4 py-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                  {a.previewBadge}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  {outputMode === 'bilingual' ? a.previewModeBi : a.previewModeJa}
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
                  title={a.zoomOut}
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
                  title={a.zoomFitTitle}
                >
                  {previewZoom === 'fit'
                    ? fmt(a.zoomFit, { pct: Math.round(fitScale * 100) })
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
                  title={a.zoomIn}
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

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
