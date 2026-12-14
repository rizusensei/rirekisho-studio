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
import { fmt, getDict } from '../i18n';
import type {
  BloodType,
  CertificateEntry,
  EducationEntry,
  FamilyMemberEntry,
  RirekishoData,
  SchoolType,
  UiLang,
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
  uiLang: UiLang;
  activeTab: FormTabId;
  onTabChange: (tab: FormTabId) => void;
  onChange: (updater: (prev: RirekishoData) => RirekishoData) => void;
  onAutoFix: (fixKey: NonNullable<ValidationIssue['autoFixKey']>) => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const RirekishoForm: React.FC<RirekishoFormProps> = ({
  data,
  issues,
  uiLang,
  activeTab,
  onTabChange,
  onChange,
  onAutoFix,
}) => {
  const dict = getDict(uiLang);
  const tTabs = dict.tabs;
  const p = dict.profile;
  const ed = dict.education;
  const ct = dict.certificates;
  const fm = dict.family;
  const gl = dict.goal;
  const ja = uiLang === 'ja';

  const [cropperOpen, setCropperOpen] = useState(false);
  const [certCategoryFilter, setCertCategoryFilter] = useState<string>('ALL');
  const [certSearch, setCertSearch] = useState('');

  const computedAge = calculateAge(data.birthDate, data.createdDate);
  const regionLabel = (r: string) => (ja ? r.split(' (')[0] : r);

  const countIssuesForTab = (tab: FormTabId) => {
    const map: Record<FormTabId, ValidationIssue['section'][]> = {
      profile: ['profile'],
      work: ['work', 'travel'],
      education: ['education'],
      certificates: ['certificates'],
      family: ['family'],
      goal: ['goal', 'additional'],
      validate: [
        'profile',
        'travel',
        'education',
        'work',
        'certificates',
        'family',
        'goal',
        'additional',
      ],
    };
    const sections = map[tab];
    const matching = issues.filter((i) => sections.includes(i.section));
    return {
      errors: matching.filter((i) => i.severity === 'error').length,
      warnings: matching.filter((i) => i.severity === 'warning').length,
    };
  };

  const tabs: { id: FormTabId; label: string; sub: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: tTabs.profile, sub: tTabs.profileSub, icon: <User className="h-4 w-4" /> },
    { id: 'work', label: tTabs.work, sub: tTabs.workSub, icon: <Briefcase className="h-4 w-4" /> },
    { id: 'education', label: tTabs.education, sub: tTabs.educationSub, icon: <GraduationCap className="h-4 w-4" /> },
    { id: 'certificates', label: tTabs.certificates, sub: tTabs.certificatesSub, icon: <Award className="h-4 w-4" /> },
    { id: 'family', label: tTabs.family, sub: tTabs.familySub, icon: <Users className="h-4 w-4" /> },
    { id: 'goal', label: tTabs.goal, sub: tTabs.goalSub, icon: <HeartHandshake className="h-4 w-4" /> },
    { id: 'validate', label: tTabs.validate, sub: tTabs.validateSub, icon: <ShieldAlert className="h-4 w-4" /> },
  ];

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

  const filteredCertPresets = CERTIFICATE_PRESETS.filter((preset) => {
    const catMatch = certCategoryFilter === 'ALL' || preset.category === certCategoryFilter;
    const q = certSearch.trim().toLowerCase();
    const searchMatch =
      !q ||
      preset.certNameJp.toLowerCase().includes(q) ||
      preset.shortCode.toLowerCase().includes(q) ||
      preset.labelId.toLowerCase().includes(q);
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

  const eduQuickButtons: { type: SchoolType; label: string }[] = [
    { type: '小学校', label: ed.btnSD },
    { type: '中学校', label: ed.btnSMP },
    { type: '高校', label: ed.btnSMA },
    { type: '専門高校', label: ed.btnSMK },
    { type: '大学', label: ed.btnUniv },
  ];

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Section Tabs */}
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
                <span
                  className={
                    active ? 'text-emerald-600' : 'text-slate-400 group-hover:text-slate-600'
                  }
                >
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
                    {p.targetField}
                  </label>
                  <select
                    value={data.targetFieldId}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, targetFieldId: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    <optgroup label={p.optgroupSsw}>
                      {INDUSTRY_FIELDS.filter((f) => f.program === 'ssw').map((f) => (
                        <option key={f.id} value={f.id}>
                          {ja ? f.nameJp : `${f.nameJp} — ${f.nameId}`}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={p.optgroupGj}>
                      {INDUSTRY_FIELDS.filter((f) => f.program === 'ginou_jisshuu').map((f) => (
                        <option key={f.id} value={f.id}>
                          {ja ? f.nameJp : `${f.nameJp} — ${f.nameId}`}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {p.candidateNo}
                  </label>
                  <input
                    type="text"
                    value={data.candidateNo}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, candidateNo: e.target.value }))
                    }
                    placeholder={p.candidateNoPh}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {p.lpkSource}
                  </label>
                  <input
                    type="text"
                    value={data.lpkSource}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, lpkSource: e.target.value.toUpperCase() }))
                    }
                    placeholder={p.lpkSourcePh}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {p.createdDate}
                  </label>
                  <DateInputDMY
                    uiLang={uiLang}
                    value={data.createdDate}
                    onChange={(iso) => onChange((prev) => ({ ...prev, createdDate: iso }))}
                    placeholder={p.createdDatePh}
                  />
                </div>
              </div>
            </div>

            {/* Identity + Photo */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-8 space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {p.fullName} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={data.fullName}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, fullName: e.target.value.toUpperCase() }))
                    }
                    placeholder={p.fullNamePh}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold tracking-wide text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      {p.furigana} <span className="text-rose-500">*</span>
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
                      {p.autoKatakana}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={data.furigana}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, furigana: e.target.value }))
                    }
                    placeholder={p.furiganaPh}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        {p.birthDate} <span className="text-rose-500">*</span>
                      </label>
                      {computedAge !== null && (
                        <span className="shrink-0 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          {fmt(p.autoAge, { age: computedAge })}
                        </span>
                      )}
                    </div>
                    <DateInputDMY
                      uiLang={uiLang}
                      value={data.birthDate}
                      onChange={(iso) => onChange((prev) => ({ ...prev, birthDate: iso }))}
                      placeholder={p.birthDatePh}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {p.birthPlace}
                    </label>
                    <input
                      type="text"
                      value={data.birthPlace}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, birthPlace: e.target.value.toUpperCase() }))
                      }
                      placeholder={p.birthPlacePh}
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
                        {p.photoChange}
                      </button>
                      <button
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, photoDataUrl: '' }))}
                        className="rounded-md bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-100"
                      >
                        {p.photoRemove}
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
                    <span className="text-xs font-bold">{p.photoBtn}</span>
                    <span className="text-[10px] text-slate-400">{p.photoSub}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Physical & Personal Attributes */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {p.gender}
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['男性', '女性'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, gender: g }))}
                      className={`rounded-md py-1.5 text-[11px] font-bold transition ${
                        data.gender === g
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {g === '男性' ? p.genderMale : p.genderFemale}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {p.dominantHand}
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['右', '左'] as const).map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, dominantHand: h }))}
                      className={`rounded-md py-1.5 text-[11px] font-bold transition ${
                        data.dominantHand === h
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {h === '右' ? p.handRight : p.handLeft}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {p.height}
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
                    placeholder={p.heightPh}
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 pr-9 text-xs font-bold focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                    cm
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {p.weight}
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
                    placeholder={p.weightPh}
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 pr-9 text-xs font-bold focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                    kg
                  </span>
                </div>
              </div>
            </div>

            {/* Vision */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-slate-800">{p.visionHeader}</span>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.visionCorrected}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, visionCorrected: e.target.checked }))
                    }
                    className="h-3.5 w-3.5 accent-emerald-600"
                  />
                  {p.visionCorrected}
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {p.visionRight}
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
                        {ja ? v.labelJa : v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {p.visionLeft}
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
                        {ja ? v.labelJa : v.label}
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
                  {p.marital}
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['未婚', '既婚'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, maritalStatus: m }))}
                      className={`rounded-md py-1.5 text-[11px] font-bold transition ${
                        data.maritalStatus === m
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {m === '未婚' ? p.maritalSingle : p.maritalMarried}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {p.smoking}
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['無', '有'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, smoking: v }))}
                      className={`rounded-md py-1.5 text-[11px] font-bold transition ${
                        data.smoking === v
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {v === '無' ? p.noLabel : p.yesLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {p.drinking}
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['無', '有'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, drinking: v }))}
                      className={`rounded-md py-1.5 text-[11px] font-bold transition ${
                        data.drinking === v
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {v === '無' ? p.noLabel : p.yesLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {p.bloodType}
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
                  <option value="不明">{p.bloodUnknown}</option>
                </select>
              </div>
            </div>

            {/* Address & Hobby */}
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {p.address} <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={data.address}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, address: e.target.value.toUpperCase() }))
                  }
                  placeholder={p.addressPh}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {p.hobby}
                </label>
                <input
                  type="text"
                  value={data.hobby}
                  onChange={(e) => onChange((prev) => ({ ...prev, hobby: e.target.value }))}
                  placeholder={p.hobbyPh}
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
                      + {ja ? h.jp : `${h.jp} (${h.id})`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WORK HISTORY & VISA */}
        {activeTab === 'work' && (
          <WorkHistorySection data={data} uiLang={uiLang} onChange={onChange} />
        )}

        {/* TAB 3: EDUCATION */}
        {activeTab === 'education' && (
          <div className="space-y-4">
            <div className="space-y-2.5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{ed.title}</h3>
                <p className="text-xs text-slate-500">{ed.desc}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {eduQuickButtons.map((btn) => (
                  <button
                    key={btn.type}
                    type="button"
                    onClick={() => addEducation(btn.type)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition"
                  >
                    <Plus className="h-3 w-3" />
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {data.education.map((edu, idx) => {
                const needsMajor = ['専門高校', '短期大学', '大学', '大学院'].includes(
                  edu.schoolType
                );
                const typeOpt = SCHOOL_TYPE_OPTIONS.find((o) => o.value === edu.schoolType);
                const typeDisplay = typeOpt ? (ja ? typeOpt.value : typeOpt.label.split(' —')[0]) : edu.schoolType;

                return (
                  <div
                    key={edu.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">
                        {fmt(ed.itemTitle, { idx: idx + 1, type: typeDisplay })}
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
                          {ed.startDate}
                        </label>
                        <MonthYearInput
                          uiLang={uiLang}
                          value={edu.startDate}
                          onChange={(val) => updateEducation(edu.id, { startDate: val })}
                          placeholder={ed.startDatePh}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {ed.endDate}
                        </label>
                        <MonthYearInput
                          uiLang={uiLang}
                          value={edu.endDate}
                          onChange={(val) => updateEducation(edu.id, { endDate: val })}
                          placeholder={ed.endDatePh}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {ed.schoolType}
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
                              {ja ? opt.labelJa : opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {ed.schoolName}
                        </label>
                        <input
                          type="text"
                          value={edu.schoolName}
                          onChange={(e) =>
                            updateEducation(edu.id, { schoolName: e.target.value.toUpperCase() })
                          }
                          placeholder={ed.schoolNamePh}
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                        />
                      </div>
                    </div>

                    {needsMajor && (
                      <div className="rounded-lg bg-emerald-50/60 border border-emerald-200/70 p-2.5 space-y-2">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div>
                            <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                              {ed.major} <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={edu.majorJp}
                              onChange={(e) => updateEducation(edu.id, { majorJp: e.target.value })}
                              placeholder={ed.majorPh}
                              className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-emerald-800 mb-1">
                              {ed.majorPresetLabel}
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
                              <option value="">{ed.majorPresetPh}</option>
                              {SCHOOL_MAJOR_PRESETS.map((m) => (
                                <option key={m.jp} value={m.jp}>
                                  {ja ? m.jp : `${m.jp} — ${m.id}`}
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
                  <h3 className="text-xs font-bold text-emerald-950">{ct.dictTitle}</h3>
                  <p className="text-[11px] text-emerald-800">{ct.dictDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => addCertificateFromPreset('', '')}
                  className="inline-flex items-center gap-1 rounded-lg bg-white border border-emerald-300 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/60"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {ct.addManual}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={certSearch}
                  onChange={(e) => setCertSearch(e.target.value)}
                  placeholder={ct.searchPh}
                  className="flex-1 min-w-[180px] rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                />
                <select
                  value={certCategoryFilter}
                  onChange={(e) => setCertCategoryFilter(e.target.value)}
                  className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="ALL">{ct.catAll}</option>
                  <option value="Bahasa Jepang">{ct.catJapanese}</option>
                  <option value="SSW (16 Bidang 特定技能)">{ct.catSsw}</option>
                  <option value="技能実習 (Evaluasi / Sertifikat Magang)">{ct.catGj}</option>
                  <option value="Lisensi & Lainnya">{ct.catLicense}</option>
                </select>
              </div>

              <div className="grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredCertPresets.map((preset) => (
                  <button
                    key={`${preset.certNameJp}-${preset.shortCode}`}
                    type="button"
                    onClick={() => addCertificateFromPreset(preset.certNameJp, preset.shortCode)}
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

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-slate-700">
                {fmt(ct.listTitle, { count: data.certificates.length })}
              </h4>
              {data.certificates.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500">
                  {ct.empty}
                </div>
              ) : (
                data.certificates.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-700">
                        {fmt(ct.itemTitle, { idx: idx + 1 })}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCertificate(cert.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {ct.delete}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          {ct.acquiredDate}
                        </label>
                        <DateInputDMY
                          uiLang={uiLang}
                          value={cert.acquiredDate}
                          onChange={(iso) =>
                            updateCertificate(cert.id, { acquiredDate: iso })
                          }
                          placeholder={ct.acquiredDatePh}
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          {ct.certName}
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
                          {ct.shortCode}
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
                <h3 className="text-sm font-bold text-slate-900">{fm.title}</h3>
                <p className="text-xs text-slate-500">{fm.desc}</p>
              </div>
              <button
                type="button"
                onClick={addFamily}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                {fm.addMember}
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
                        {fm.deceased}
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
                        {fm.relation}
                      </label>
                      <select
                        value={fam.relation}
                        onChange={(e) => updateFamily(fam.id, { relation: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                      >
                        {FAMILY_RELATIONS.map((r) => (
                          <option key={r.jp} value={r.jp}>
                            {ja ? r.jp : `${r.jp} (${r.id})`}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {fm.name}
                      </label>
                      <input
                        type="text"
                        value={fam.name}
                        onChange={(e) =>
                          updateFamily(fam.id, { name: e.target.value.toUpperCase() })
                        }
                        placeholder={fm.namePh}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {fm.age}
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
                          placeholder={fm.agePh}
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
                          {fm.occTypeLabel}
                        </span>
                        {(
                          [
                            { id: 'standard', label: fm.modeStandard },
                            { id: 'overseas_jp', label: fm.modeJp },
                            { id: 'overseas_other', label: fm.modeOther },
                          ] as const
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => updateFamily(fam.id, { occupationMode: mode.id })}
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
                            placeholder={fm.occPh}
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
                            <option value="">{fm.occPresetPh}</option>
                            {FAMILY_OCCUPATION_PRESETS.map((o) => (
                              <option key={o.jp} value={o.jp}>
                                {ja ? o.jp : `${o.jp} (${o.id})`}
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
                            <option value="">{fm.visaPh}</option>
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
                            placeholder={fm.fieldPh}
                            className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <select
                            value={fam.overseasLocation}
                            onChange={(e) =>
                              updateFamily(fam.id, { overseasLocation: e.target.value })
                            }
                            className="rounded-lg border border-emerald-200 bg-white px-2 py-1.5 text-xs"
                          >
                            <option value="">{fm.prefPh}</option>
                            {PREFECTURE_GROUPS.map((g) => (
                              <optgroup key={g.region} label={regionLabel(g.region)}>
                                {g.items.map((pref) => (
                                  <option key={pref.jp} value={pref.jp}>
                                    {pref.jp}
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
                            <option value="">{fm.countryPh}</option>
                            {OTHER_COUNTRY_OPTIONS.map((c) => (
                              <option key={c.jp} value={c.jp}>
                                {ja ? c.jp : `${c.jp} (${c.id})`}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={fam.overseasField}
                            onChange={(e) =>
                              updateFamily(fam.id, { overseasField: e.target.value })
                            }
                            placeholder={fm.otherFieldPh}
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
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{gl.title}</h3>
                  <p className="text-xs text-slate-500">{gl.desc}</p>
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
                  {gl.fixPunctBtn}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {GOAL_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onChange((prev) => ({ ...prev, goalInJapanJp: tpl.jp }))}
                    className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 transition"
                  >
                    {fmt(gl.templatePrefix, { label: ja ? tpl.labelJa : tpl.labelId })}
                  </button>
                ))}
              </div>

              <textarea
                rows={5}
                value={data.goalInJapanJp}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, goalInJapanJp: e.target.value }))
                }
                placeholder={gl.goalPh}
                className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{gl.medicalTitle}</h3>
                <p className="text-xs text-slate-500">{gl.medicalDesc}</p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(
                  [
                    ['hasChronicCondition', gl.medChronic],
                    ['hasSurgeryHistory', gl.medSurgery],
                    ['takesRegularMedication', gl.medMeds],
                    ['hasAllergy', gl.medAllergy],
                    ['hasTattoo', gl.medTattoo],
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
                  {gl.medDetailLabel}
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
                  placeholder={gl.medDetailPh}
                  className="w-full rounded-lg border border-blue-200 bg-white p-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="rounded-lg bg-white/90 px-3 py-2 border border-blue-100 text-xs">
                <span className="font-semibold text-slate-500">{gl.outputPreviewLabel}</span>
                <span className="font-bold text-slate-900">
                  {formatAdditionalInfo(data.medical)}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <label className="block text-xs font-bold text-slate-800">{gl.commentLabel}</label>
              <textarea
                rows={2}
                value={data.staffComment}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, staffComment: e.target.value }))
                }
                placeholder={gl.commentPh}
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* TAB 7: PRE-FLIGHT VALIDATION */}
        {activeTab === 'validate' && (
          <ValidationPanel
            issues={issues}
            uiLang={uiLang}
            onAutoFix={onAutoFix}
            onJumpToSection={handleJumpSection}
          />
        )}
      </div>

      <PhotoCropperModal
        isOpen={cropperOpen}
        uiLang={uiLang}
        onClose={() => setCropperOpen(false)}
        onSave={(dataUrl) => onChange((prev) => ({ ...prev, photoDataUrl: dataUrl }))}
      />
    </div>
  );
};
