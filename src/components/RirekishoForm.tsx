import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
  Users,
  Wand2,
} from 'lucide-react';
import {
  CERTIFICATE_PRESETS,
  FAMILY_OCCUPATION_PRESETS,
  FAMILY_RELATIONS,
  GOAL_TEMPLATES,
  HOBBY_PRESETS,
  INDUSTRY_FIELDS,
  JP_VISA_OPTIONS,
  OTHER_COUNTRY_OPTIONS,
  PREFECTURE_GROUPS,
  SCHOOL_MAJOR_PRESETS,
  SCHOOL_TYPE_OPTIONS,
  VISION_SCALE_OPTIONS,
} from '../data/masterData';
import type {
  BloodType,
  CertificateEntry,
  EducationEntry,
  FamilyMemberEntry,
  RirekishoData,
  SchoolType,
  ValidationIssue,
} from '../types/rirekisho';
import { calculateAge, formatAdditionalInfo } from '../utils/calculations';
import { romajiNameToKatakana } from '../utils/katakana';
import { fixJapanesePunctuationInText } from '../utils/validator';
import { DateInputDMY, MonthYearInput } from './DateInputs';
import { PhotoCropperModal } from './PhotoCropperModal';
import { ValidationPanel } from './ValidationPanel';
import { WorkHistorySection } from './WorkHistorySection';

export type FormTabId =
  | 'profile'
  | 'work'
  | 'education'
  | 'certificates'
  | 'family'
  | 'goal'
  | 'validate';

interface RirekishoFormProps {
  data: RirekishoData;
  issues: ValidationIssue[];
  activeTab: FormTabId;
  onTabChange: (tab: FormTabId) => void;
  onChange: (updater: (prev: RirekishoData) => RirekishoData) => void;
  onAutoFix: (fixKey: NonNullable<ValidationIssue['autoFixKey']>) => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const RirekishoForm: React.FC<RirekishoFormProps> = ({
  data,
  issues,
  activeTab,
  onTabChange,
  onChange,
  onAutoFix,
}) => {
  const [cropperOpen, setCropperOpen] = useState(false);
  const [certCategoryFilter, setCertCategoryFilter] = useState<string>('ALL');
  const [certSearch, setCertSearch] = useState('');

  const computedAge = calculateAge(data.birthDate, data.createdDate);

  const countIssuesForTab = (tab: FormTabId) => {
    const map: Record<FormTabId, ValidationIssue['section'][]> = {
      profile: ['profile'],
      work: ['work', 'travel'],
      education: ['education'],
      certificates: ['certificates'],
      family: ['family'],
      goal: ['goal', 'additional'],
      validate: ['profile', 'travel', 'education', 'work', 'certificates', 'family', 'goal', 'additional'],
    };
    const sections = map[tab];
    const matching = issues.filter((i) => sections.includes(i.section));
    return {
      errors: matching.filter((i) => i.severity === 'error').length,
      warnings: matching.filter((i) => i.severity === 'warning').length,
    };
  };

  const tabs: { id: FormTabId; label: string; sub: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Data Diri', sub: '基本情報', icon: <User className="h-4 w-4" /> },
    { id: 'work', label: 'Kerja & Visa', sub: '職歴・ビザ', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'education', label: 'Pendidikan', sub: '最終学歴', icon: <GraduationCap className="h-4 w-4" /> },
    { id: 'certificates', label: 'Sertifikat', sub: '資格・免許', icon: <Award className="h-4 w-4" /> },
    { id: 'family', label: 'Keluarga', sub: '家族構成', icon: <Users className="h-4 w-4" /> },
    { id: 'goal', label: 'Tujuan & Medis', sub: '目標・追加', icon: <HeartHandshake className="h-4 w-4" /> },
    { id: 'validate', label: 'Cek Validasi', sub: '品質チェック', icon: <ShieldAlert className="h-4 w-4" /> },
  ];

  // Helpers for education
  const addEducation = (schoolType: SchoolType = '高校') => {
    const item: EducationEntry = {
      id: `edu_${uid()}`,
      startDate: '',
      endDate: '',
      schoolName: '',
      schoolType,
      majorJp: '',
    };
    onChange((prev) => ({ ...prev, education: [...prev.education, item] }));
  };

  const updateEducation = (id: string, patch: Partial<EducationEntry>) => {
    onChange((prev) => ({
      ...prev,
      education: prev.education.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  };

  const removeEducation = (id: string) => {
    onChange((prev) => ({
      ...prev,
      education: prev.education.filter((e) => e.id !== id),
    }));
  };

  // Helpers for certificates
  const addCertificateFromPreset = (certNameJp: string, shortCode: string) => {
    const item: CertificateEntry = {
      id: `cert_${uid()}`,
      acquiredDate: '',
      certNameJp,
      shortCode,
    };
    onChange((prev) => ({ ...prev, certificates: [...prev.certificates, item] }));
  };

  const updateCertificate = (id: string, patch: Partial<CertificateEntry>) => {
    onChange((prev) => ({
      ...prev,
      certificates: prev.certificates.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const removeCertificate = (id: string) => {
    onChange((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((c) => c.id !== id),
    }));
  };

  // Helpers for family
  const addFamily = () => {
    const item: FamilyMemberEntry = {
      id: `fam_${uid()}`,
      relation: '兄',
      name: '',
      age: '',
      isDeceased: false,
      occupationMode: 'standard',
      occupationJp: '',
      overseasVisa: '特定技能1号',
      overseasField: '',
      overseasLocation: '',
    };
    onChange((prev) => ({ ...prev, family: [...prev.family, item] }));
  };

  const updateFamily = (id: string, patch: Partial<FamilyMemberEntry>) => {
    onChange((prev) => ({
      ...prev,
      family: prev.family.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  };

  const removeFamily = (id: string) => {
    onChange((prev) => ({
      ...prev,
      family: prev.family.filter((f) => f.id !== id),
    }));
  };

  const filteredCertPresets = CERTIFICATE_PRESETS.filter((p) => {
    const catMatch = certCategoryFilter === 'ALL' || p.category === certCategoryFilter;
    const q = certSearch.trim().toLowerCase();
    const searchMatch =
      !q ||
      p.certNameJp.toLowerCase().includes(q) ||
      p.shortCode.toLowerCase().includes(q) ||
      p.labelId.toLowerCase().includes(q);
    return catMatch && searchMatch;
  });

  const handleJumpSection = (section: ValidationIssue['section']) => {
    const map: Record<ValidationIssue['section'], FormTabId> = {
      profile: 'profile',
      travel: 'work',
      work: 'work',
      education: 'education',
      certificates: 'certificates',
      family: 'family',
      goal: 'goal',
      additional: 'goal',
    };
    onTabChange(map[section]);
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Section Tabs (wraps cleanly so all 7 tabs remain visible without hidden overflow) */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-3 py-2">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const counts = countIssuesForTab(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`group relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left transition ${
                  active
                    ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-emerald-200'
                    : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                }`}
              >
                <span className={active ? 'text-emerald-600' : 'text-slate-400 group-hover:text-slate-600'}>
                  {tab.icon}
                </span>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-bold leading-none">{tab.label}</span>
                    {counts.errors > 0 && (
                      <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                        {counts.errors}
                      </span>
                    )}
                    {counts.errors === 0 && counts.warnings > 0 && (
                      <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-amber-950">
                        {counts.warnings}
                      </span>
                    )}
                    {tab.id === 'validate' && counts.errors === 0 && counts.warnings === 0 && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                  </div>
                  <span className="mt-0.5 block text-[9.5px] font-medium text-slate-400 leading-none">
                    {tab.sub}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">
        {/* TAB 1: PROFILE */}
        {activeTab === 'profile' && (
          <div className="space-y-5">
            {/* Target Field & Header Meta */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Bidang Target (16 SSW 特定技能 / 技能実習)
                  </label>
                  <select
                    value={data.targetFieldId}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, targetFieldId: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    <optgroup label="── 16 Bidang Tokutei Ginou (特定技能) ──">
                      {INDUSTRY_FIELDS.filter((f) => f.program === 'ssw').map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.nameJp} — {f.nameId}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="── Bidang 技能実習 (Ginou Jisshuu) ──">
                      {INDUSTRY_FIELDS.filter((f) => f.program === 'ginou_jisshuu').map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.nameJp} — {f.nameId}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    NO Urut
                  </label>
                  <input
                    type="text"
                    value={data.candidateNo}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, candidateNo: e.target.value }))
                    }
                    placeholder="contoh : 24"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    LPK / Sumber
                  </label>
                  <input
                    type="text"
                    value={data.lpkSource}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, lpkSource: e.target.value.toUpperCase() }))
                    }
                    placeholder="contoh : AMANAH"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    作成日 (dd/mm/yyyy)
                  </label>
                  <DateInputDMY
                    value={data.createdDate}
                    onChange={(iso) => onChange((prev) => ({ ...prev, createdDate: iso }))}
                    placeholder="dd/mm/yyyy"
                  />
                </div>
              </div>
            </div>

            {/* Identity + Photo */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-8 space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    氏名 (Nama Lengkap Sesuai Paspor — Kapital) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={data.fullName}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, fullName: e.target.value.toUpperCase() }))
                    }
                    placeholder="contoh : YAMADA TARO"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold tracking-wide text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      ふりがな (Katakana + 「・」) <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (!data.fullName.trim()) return;
                        onChange((prev) => ({
                          ...prev,
                          furigana: romajiNameToKatakana(prev.fullName),
                        }));
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition"
                    >
                      <Wand2 className="h-3 w-3" />
                      Auto Katakana
                    </button>
                  </div>
                  <input
                    type="text"
                    value={data.furigana}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, furigana: e.target.value }))
                    }
                    placeholder="contoh : ヤマダ・タロウ"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        生年月日 (dd/mm/yyyy) <span className="text-rose-500">*</span>
                      </label>
                      {computedAge !== null && (
                        <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          Auto: {computedAge}歳
                        </span>
                      )}
                    </div>
                    <DateInputDMY
                      value={data.birthDate}
                      onChange={(iso) => onChange((prev) => ({ ...prev, birthDate: iso }))}
                      placeholder="contoh : 20/09/2006"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      出身地 (Kota Lahir)
                    </label>
                    <input
                      type="text"
                      value={data.birthPlace}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, birthPlace: e.target.value.toUpperCase() }))
                      }
                      placeholder="contoh : PONOROGO"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Passport Photo Upload Box */}
              <div className="sm:col-span-4 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                {data.photoDataUrl ? (
                  <div className="relative group">
                    <img
                      src={data.photoDataUrl}
                      alt="Pas Foto"
                      className="h-40 w-30 rounded-lg border border-slate-300 object-cover shadow-xs"
                    />
                    <div className="mt-2 flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCropperOpen(true)}
                        className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                      >
                        Ganti
                      </button>
                      <button
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, photoDataUrl: '' }))}
                        className="rounded-md bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-100"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCropperOpen(true)}
                    className="flex h-40 w-30 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-slate-300 bg-white text-slate-500 hover:border-emerald-500 hover:text-emerald-700 transition cursor-pointer"
                  >
                    <Camera className="h-6 w-6" />
                    <span className="text-xs font-bold">Pas Foto 3:4</span>
                    <span className="text-[10px] text-slate-400">Crop &amp; Kompres</span>
                  </button>
                )}
              </div>
            </div>

            {/* Physical & Personal Attributes */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  性別 (Kelamin)
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['男性', '女性'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, gender: g }))}
                      className={`rounded-md py-1.5 text-xs font-bold transition ${
                        data.gender === g
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {g === '男性' ? '男性 (L)' : '女性 (P)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  利き手 (Tangan)
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['右', '左'] as const).map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, dominantHand: h }))}
                      className={`rounded-md py-1.5 text-xs font-bold transition ${
                        data.dominantHand === h
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {h === '右' ? '右 (Kanan)' : '左 (Kiri)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  身長 (Tinggi cm)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={data.heightCm}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        heightCm: e.target.value.replace(/[^\d.]/g, ''),
                      }))
                    }
                    placeholder="contoh : 165"
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 pr-9 text-xs font-bold focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                    cm
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  体重 (Berat kg)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={data.weightKg}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        weightKg: e.target.value.replace(/[^\d.]/g, ''),
                      }))
                    }
                    placeholder="contoh : 58"
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 pr-9 text-xs font-bold focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                    kg
                  </span>
                </div>
              </div>
            </div>

            {/* Vision (Japanese Scale) */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-slate-800">
                  視力 (Penglihatan — Skala Visus Jepang 0.1–2.0, BUKAN minus)
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.visionCorrected}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, visionCorrected: e.target.checked }))
                    }
                    className="h-3.5 w-3.5 accent-emerald-600"
                  />
                  Memakai Kacamata / Lensa Kontak (矯正)
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    右 (Mata Kanan)
                  </label>
                  <select
                    value={data.visionRight}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, visionRight: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                  >
                    {VISION_SCALE_OPTIONS.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    左 (Mata Kiri)
                  </label>
                  <select
                    value={data.visionLeft}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, visionLeft: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                  >
                    {VISION_SCALE_OPTIONS.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Marital, Smoking, Drinking, Blood Type */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  既婚・未婚 (Status)
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['未婚', '既婚'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, maritalStatus: m }))}
                      className={`rounded-md py-1.5 text-xs font-bold transition ${
                        data.maritalStatus === m
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {m === '未婚' ? '未婚' : '既婚'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  喫煙 (Merokok)
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['無', '有'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, smoking: v }))}
                      className={`rounded-md py-1.5 text-xs font-bold transition ${
                        data.smoking === v
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {v === '無' ? '無 (Tdk)' : '有 (Ya)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  飲酒 (Alkohol)
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['無', '有'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, drinking: v }))}
                      className={`rounded-md py-1.5 text-xs font-bold transition ${
                        data.drinking === v
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {v === '無' ? '無 (Tdk)' : '有 (Ya)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  血液型 (Gol Darah)
                </label>
                <select
                  value={data.bloodType}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, bloodType: e.target.value as BloodType }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold focus:border-emerald-500 focus:outline-none"
                >
                  <option value="A">A型</option>
                  <option value="B">B型</option>
                  <option value="O">O型</option>
                  <option value="AB">AB型</option>
                  <option value="不明">不明 (Tidak Tahu)</option>
                </select>
              </div>
            </div>

            {/* Address & Hobby */}
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  現住所 (Alamat Lengkap Saat Ini) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={data.address}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, address: e.target.value.toUpperCase() }))
                  }
                  placeholder="contoh : DESA NAMBANGREJO RT 03/RW 01, KEC. SUKOREJO, KAB. PONOROGO, JAWA TIMUR"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  趣味・特技 (Hobi &amp; Keahlian dalam Bahasa Jepang)
                </label>
                <input
                  type="text"
                  value={data.hobby}
                  onChange={(e) => onChange((prev) => ({ ...prev, hobby: e.target.value }))}
                  placeholder="contoh : 料理すること、バドミントン"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {HOBBY_PRESETS.map((h) => (
                    <button
                      key={h.jp}
                      type="button"
                      onClick={() =>
                        onChange((prev) => {
                          const existing = prev.hobby.trim();
                          if (existing.includes(h.jp)) return prev;
                          return {
                            ...prev,
                            hobby: existing ? `${existing}、${h.jp}` : h.jp,
                          };
                        })
                      }
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition"
                    >
                      + {h.jp} ({h.id})
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WORK HISTORY & VISA */}
        {activeTab === 'work' && <WorkHistorySection data={data} onChange={onChange} />}

        {/* TAB 3: EDUCATION */}
        {activeTab === 'education' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">最終学歴 (Riwayat Pendidikan)</h3>
                <p className="text-xs text-slate-500">
                  Jika SMK (専門高校) atau Universitas (大学), jurusan otomatis dibungkus 「〇〇」 sesuai format sheet.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['小学校', '中学校', '高校', '専門高校', '大学'] as SchoolType[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => addEducation(st)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 transition"
                  >
                    <Plus className="h-3 w-3" />
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {data.education.map((edu, idx) => {
                const needsMajor = ['専門高校', '短期大学', '大学', '大学院'].includes(edu.schoolType);
                return (
                  <div
                    key={edu.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">
                        Pendidikan #{idx + 1} — {edu.schoolType}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeEducation(edu.id)}
                        className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          入学年月 (mm/yyyy)
                        </label>
                        <MonthYearInput
                          value={edu.startDate}
                          onChange={(val) => updateEducation(edu.id, { startDate: val })}
                          placeholder="contoh : 07/2013"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          卒業年月 (mm/yyyy)
                        </label>
                        <MonthYearInput
                          value={edu.endDate}
                          onChange={(val) => updateEducation(edu.id, { endDate: val })}
                          placeholder="contoh : 06/2019"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          学歴 (Jenjang)
                        </label>
                        <select
                          value={edu.schoolType}
                          onChange={(e) =>
                            updateEducation(edu.id, { schoolType: e.target.value as SchoolType })
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                        >
                          {SCHOOL_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          学校名 (Nama Sekolah)
                        </label>
                        <input
                          type="text"
                          value={edu.schoolName}
                          onChange={(e) =>
                            updateEducation(edu.id, { schoolName: e.target.value.toUpperCase() })
                          }
                          placeholder="contoh : SMKN 1 PONOROGO"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                        />
                      </div>
                    </div>

                    {needsMajor && (
                      <div className="rounded-lg bg-emerald-50/60 border border-emerald-200/70 p-2.5 space-y-2">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div>
                            <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                              学科 (Jurusan Bahasa Jepang) <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={edu.majorJp}
                              onChange={(e) => updateEducation(edu.id, { majorJp: e.target.value })}
                              placeholder="Contoh: 自動車整備科 / オフィス管理"
                              className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-emerald-800 mb-1">
                              Preset Jurusan SMK/Universitas
                            </label>
                            <select
                              value=""
                              onChange={(e) => {
                                if (e.target.value) {
                                  updateEducation(edu.id, { majorJp: e.target.value });
                                }
                              }}
                              className="w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs"
                            >
                              <option value="">-- Pilih dari Kamus Jurusan --</option>
                              {SCHOOL_MAJOR_PRESETS.map((m) => (
                                <option key={m.jp} value={m.jp}>
                                  {m.jp} — {m.id}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: CERTIFICATES */}
        {activeTab === 'certificates' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-emerald-950">
                    Kamus Sertifikat Resmi (100% Penulisan Seragam — Bahasa, 16 SSW, 技能実習, SIM)
                  </h3>
                  <p className="text-[11px] text-emerald-800">
                    Klik sertifikat di bawah untuk langsung menambahkan dengan nama resmi Jepang &amp; kode standar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addCertificateFromPreset('', '')}
                  className="inline-flex items-center gap-1 rounded-lg bg-white border border-emerald-300 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/60"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Manual
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={certSearch}
                  onChange={(e) => setCertSearch(e.target.value)}
                  placeholder="Cari: JFT, JLPT, Kaigo, Pengolahan Makanan, Forklift..."
                  className="flex-1 min-w-[180px] rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                />
                <select
                  value={certCategoryFilter}
                  onChange={(e) => setCertCategoryFilter(e.target.value)}
                  className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="ALL">Semua Kategori</option>
                  <option value="Bahasa Jepang">Bahasa Jepang (JFT / JLPT / J.TEST)</option>
                  <option value="SSW (16 Bidang 特定技能)">16 Bidang SSW (特定技能)</option>
                  <option value="技能実習 (Evaluasi / Sertifikat Magang)">技能実習 (Evaluasi / 専門級)</option>
                  <option value="Lisensi & Lainnya">Lisensi / SIM / Forklift</option>
                </select>
              </div>

              <div className="grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredCertPresets.map((preset) => (
                  <button
                    key={`${preset.certNameJp}-${preset.shortCode}`}
                    type="button"
                    onClick={() =>
                      addCertificateFromPreset(preset.certNameJp, preset.shortCode)
                    }
                    className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200/80 bg-white px-2.5 py-2 text-left hover:border-emerald-500 hover:bg-emerald-50 transition"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {preset.shortCode}
                      </p>
                      <p className="truncate text-[10px] text-slate-500">{preset.certNameJp}</p>
                    </div>
                    <Plus className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  </button>
                ))}
              </div>
            </div>

            {/* Active Certificates */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-slate-700">
                Daftar Sertifikat Kandidat ({data.certificates.length})
              </h4>
              {data.certificates.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500">
                  Belum ada sertifikat. Pilih dari kamus di atas untuk menambahkan.
                </div>
              ) : (
                data.certificates.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-700">
                        Sertifikat #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCertificate(cert.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          取得年月 (dd/mm/yyyy)
                        </label>
                        <DateInputDMY
                          value={cert.acquiredDate}
                          onChange={(iso) =>
                            updateCertificate(cert.id, { acquiredDate: iso })
                          }
                          placeholder="dd/mm/yyyy"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          資格 (Nama Resmi Jepang)
                        </label>
                        <input
                          type="text"
                          value={cert.certNameJp}
                          onChange={(e) =>
                            updateCertificate(cert.id, { certNameJp: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          Kode Standar (Kolom Kanan)
                        </label>
                        <input
                          type="text"
                          value={cert.shortCode}
                          onChange={(e) =>
                            updateCertificate(cert.id, { shortCode: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold"
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: FAMILY */}
        {activeTab === 'family' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">家族構成 (Susunan Keluarga)</h3>
                <p className="text-xs text-slate-500">
                  Jika suami/istri/saudara bekerja di Jepang atau luar negeri, pilih mode &ldquo;Kerja di Jepang&rdquo; agar format visa &amp; prefektur seragam.
                </p>
              </div>
              <button
                type="button"
                onClick={addFamily}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Anggota Keluarga
              </button>
            </div>

            <div className="space-y-3">
              {data.family.map((fam, idx) => (
                <div
                  key={fam.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-[11px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={fam.isDeceased}
                          onChange={(e) =>
                            updateFamily(fam.id, { isDeceased: e.target.checked })
                          }
                          className="h-3.5 w-3.5 accent-slate-700"
                        />
                        Almarhum / Almarhumah (他界)
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFamily(fam.id)}
                      className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        続柄 (Hubungan)
                      </label>
                      <select
                        value={fam.relation}
                        onChange={(e) => updateFamily(fam.id, { relation: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                      >
                        {FAMILY_RELATIONS.map((r) => (
                          <option key={r.jp} value={r.jp}>
                            {r.jp} ({r.id})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        氏名 (Nama)
                      </label>
                      <input
                        type="text"
                        value={fam.name}
                        onChange={(e) =>
                          updateFamily(fam.id, { name: e.target.value.toUpperCase() })
                        }
                        placeholder="contoh : YAMADA ICHIRO"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        年齢 (Usia)
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={fam.age}
                          onChange={(e) =>
                            updateFamily(fam.id, {
                              age: e.target.value.replace(/[^\d]/g, ''),
                            })
                          }
                          placeholder="contoh : 55"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 pr-8 text-xs font-bold"
                        />
                        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">
                          歳
                        </span>
                      </div>
                    </div>
                  </div>

                  {!fam.isDeceased && (
                    <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-200/70 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-600">
                          Tipe Pekerjaan:
                        </span>
                        {(
                          [
                            { id: 'standard', label: 'Umum / Indonesia' },
                            { id: 'overseas_jp', label: 'Bekerja di Jepang (Visa + Prefektur)' },
                            { id: 'overseas_other', label: 'Luar Negeri Lain (Taiwan/dll.)' },
                          ] as const
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() =>
                              updateFamily(fam.id, { occupationMode: mode.id })
                            }
                            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                              fam.occupationMode === mode.id
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>

                      {fam.occupationMode === 'standard' && (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            value={fam.occupationJp}
                            onChange={(e) =>
                              updateFamily(fam.id, { occupationJp: e.target.value })
                            }
                            placeholder="例: 農家 / 主婦 / 会社員"
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <select
                            value=""
                            onChange={(e) => {
                              if (e.target.value) {
                                updateFamily(fam.id, { occupationJp: e.target.value });
                              }
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="">-- Pilih Preset Pekerjaan --</option>
                            {FAMILY_OCCUPATION_PRESETS.map((o) => (
                              <option key={o.jp} value={o.jp}>
                                {o.jp} ({o.id})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {fam.occupationMode === 'overseas_jp' && (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <select
                            value={fam.overseasVisa}
                            onChange={(e) =>
                              updateFamily(fam.id, { overseasVisa: e.target.value })
                            }
                            className="rounded-lg border border-emerald-200 bg-white px-2 py-1.5 text-xs"
                          >
                            <option value="">-- Jenis Visa --</option>
                            {JP_VISA_OPTIONS.map((v) => (
                              <option key={v.value} value={v.value}>
                                {v.value}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={fam.overseasField}
                            onChange={(e) =>
                              updateFamily(fam.id, { overseasField: e.target.value })
                            }
                            placeholder="Bidang (mis. 機械加工 / 食品加工)"
                            className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <select
                            value={fam.overseasLocation}
                            onChange={(e) =>
                              updateFamily(fam.id, { overseasLocation: e.target.value })
                            }
                            className="rounded-lg border border-emerald-200 bg-white px-2 py-1.5 text-xs"
                          >
                            <option value="">-- Prefektur --</option>
                            {PREFECTURE_GROUPS.map((g) => (
                              <optgroup key={g.region} label={g.region}>
                                {g.items.map((p) => (
                                  <option key={p.jp} value={p.jp}>
                                    {p.jp}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>
                      )}

                      {fam.occupationMode === 'overseas_other' && (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <select
                            value={fam.overseasLocation}
                            onChange={(e) =>
                              updateFamily(fam.id, { overseasLocation: e.target.value })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="">-- Negara --</option>
                            {OTHER_COUNTRY_OPTIONS.map((c) => (
                              <option key={c.jp} value={c.jp}>
                                {c.jp} ({c.id})
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={fam.overseasField}
                            onChange={(e) =>
                              updateFamily(fam.id, { overseasField: e.target.value })
                            }
                            placeholder="Bidang (mis. 介護 / 工場)"
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: GOAL, MEDICAL, COMMENT */}
        {activeTab === 'goal' && (
          <div className="space-y-5">
            {/* Goal in Japan */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    日本での目標 (Tujuan &amp; Motivasi Kerja di Jepang)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Gunakan Bahasa Jepang formal (です・ます調). Tersedia template siap pakai sesuai bidang.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      goalInJapanJp: fixJapanesePunctuationInText(prev.goalInJapanJp),
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Sparkles className="h-3 w-3 text-emerald-600" />
                  Rapikan Tanda Baca ( . → 。)
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {GOAL_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, goalInJapanJp: tpl.jp }))
                    }
                    className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 transition"
                  >
                    Template: {tpl.labelId}
                  </button>
                ))}
              </div>

              <textarea
                rows={5}
                value={data.goalInJapanJp}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, goalInJapanJp: e.target.value }))
                }
                placeholder="日本へ行く目的は..."
                className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Additional Info / Medical Checklist */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  追加情報 (Keterangan Tambahan &amp; Riwayat Medis)
                </h3>
                <p className="text-xs text-slate-500">
                  Jika semua kotak tidak dicentang dan catatan kosong, sistem otomatis mengisi{' '}
                  <strong className="text-slate-800">「特になし」</strong> (tanpa teks panduan Indonesia).
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(
                  [
                    ['hasChronicCondition', 'Memiliki penyakit bawaan / kronis (持病・既往症)'],
                    ['hasSurgeryHistory', 'Pernah menjalani operasi (手術歴)'],
                    ['takesRegularMedication', 'Sedang dalam pengobatan / minum obat rutin (定期通院・服薬)'],
                    ['hasAllergy', 'Memiliki alergi makanan / obat (アレルギー)'],
                    ['hasTattoo', 'Memiliki tato (タトゥー)'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 rounded-lg border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer hover:border-blue-300"
                  >
                    <input
                      type="checkbox"
                      checked={data.medical[key]}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          medical: { ...prev.medical, [key]: e.target.checked },
                        }))
                      }
                      className="h-3.5 w-3.5 accent-blue-600"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Detail Medis / Keterangan Lain dalam Bahasa Jepang (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={data.medical.detailJp}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      medical: { ...prev.medical, detailJp: e.target.value },
                    }))
                  }
                  placeholder="Contoh: 白内障の手術を受けたことがあります（現在は完治しており業務に支障はありません）。"
                  className="w-full rounded-lg border border-blue-200 bg-white p-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="rounded-lg bg-white/90 px-3 py-2 border border-blue-100 text-xs">
                <span className="font-semibold text-slate-500">Output di CV: </span>
                <span className="font-bold text-slate-900">
                  {formatAdditionalInfo(data.medical)}
                </span>
              </div>
            </div>

            {/* Staff Comment */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                コメント（候補者は書かない — Catatan Evaluator / Staff LPK, Opsional）
              </label>
              <textarea
                rows={2}
                value={data.staffComment}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, staffComment: e.target.value }))
                }
                placeholder="Kosongkan jika diisi oleh perusahaan Jepang saat mensetsu..."
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* TAB 7: PRE-FLIGHT VALIDATION */}
        {activeTab === 'validate' && (
          <ValidationPanel
            issues={issues}
            onAutoFix={onAutoFix}
            onJumpToSection={handleJumpSection}
          />
        )}
      </div>

      <PhotoCropperModal
        isOpen={cropperOpen}
        onClose={() => setCropperOpen(false)}
        onSave={(dataUrl) => onChange((prev) => ({ ...prev, photoDataUrl: dataUrl }))}
      />
    </div>
  );
};
