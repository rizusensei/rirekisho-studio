import React, { useState } from 'react';
import {
  ArrowDownUp,
  Briefcase,
  Building2,
  CalendarClock,
  Globe2,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ID_STATUS_OPTIONS,
  INDUSTRY_FIELDS,
  JP_VISA_OPTIONS,
  OTHER_COUNTRY_OPTIONS,
  OTHER_COUNTRY_STATUS_OPTIONS,
  PREFECTURE_GROUPS,
} from '../data/masterData';
import { getDict } from '../i18n';
import type {
  JapanTripEntry,
  RirekishoData,
  UiLang,
  WorkCountry,
  WorkHistoryEntry,
} from '../types/rirekisho';
import { deriveJapanTravelSummary } from '../utils/calculations';
import { MonthYearInput } from './DateInputs';

interface WorkHistorySectionProps {
  data: RirekishoData;
  uiLang: UiLang;
  onChange: (updater: (prev: RirekishoData) => RirekishoData) => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const WorkHistorySection: React.FC<WorkHistorySectionProps> = ({
  data,
  uiLang,
  onChange,
}) => {
  const dict = getDict(uiLang);
  const wText = dict.work;
  const pText = dict.profile;
  const ja = uiLang === 'ja';

  const [presetPickerOpenFor, setPresetPickerOpenFor] = useState<string | null>(null);
  const [presetIndustryFilter, setPresetIndustryFilter] = useState<string>(
    data.targetFieldId || 'ssw_food_manufacturing'
  );

  const travelSummary = deriveJapanTravelSummary(data);

  const addWork = (country: WorkCountry) => {
    const newItem: WorkHistoryEntry = {
      id: `work_${uid()}`,
      startDate: '',
      endDate: '',
      isCurrent: false,
      companyName: '',
      country,
      prefecture: country === 'JP' ? '東京都' : '',
      localLocation: country === 'OTHER' ? '台湾' : '',
      visaOrStatus:
        country === 'JP'
          ? '技能実習2号'
          : country === 'ID'
          ? '正社員'
          : '海外就労（正社員）',
      jobTitleJp: '',
      jobDescriptionJp: '',
    };
    onChange((prev) => ({
      ...prev,
      workHistory: [...prev.workHistory, newItem],
    }));
  };

  const updateWork = (id: string, patch: Partial<WorkHistoryEntry>) => {
    onChange((prev) => ({
      ...prev,
      workHistory: prev.workHistory.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const removeWork = (id: string) => {
    onChange((prev) => ({
      ...prev,
      workHistory: prev.workHistory.filter((item) => item.id !== id),
    }));
  };

  const sortWorkChronologically = () => {
    onChange((prev) => ({
      ...prev,
      workHistory: [...prev.workHistory].sort((a, b) =>
        (a.startDate || '9999').localeCompare(b.startDate || '9999')
      ),
    }));
  };

  const addExtraTrip = () => {
    const newTrip: JapanTripEntry = {
      id: `trip_${uid()}`,
      startDate: '',
      endDate: '',
      purpose: '留学',
      prefecture: '東京都',
    };
    onChange((prev) => ({
      ...prev,
      extraJapanTrips: [...prev.extraJapanTrips, newTrip],
    }));
  };

  const updateExtraTrip = (id: string, patch: Partial<JapanTripEntry>) => {
    onChange((prev) => ({
      ...prev,
      extraJapanTrips: prev.extraJapanTrips.map((t) =>
        t.id === id ? { ...t, ...patch } : t
      ),
    }));
  };

  const removeExtraTrip = (id: string) => {
    onChange((prev) => ({
      ...prev,
      extraJapanTrips: prev.extraJapanTrips.filter((t) => t.id !== id),
    }));
  };

  const selectedIndustry =
    INDUSTRY_FIELDS.find((f) => f.id === presetIndustryFilter) || INDUSTRY_FIELDS[0];

  const regionLabel = (r: string) => (ja ? r.split(' (')[0] : r);

  return (
    <div className="space-y-5">
      {/* Auto-Synced Japan Travel & Remaining Tokutei Ginou Summary */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-emerald-700" />
            <h3 className="text-sm font-bold text-emerald-950">{wText.syncTitle}</h3>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-emerald-900 cursor-pointer">
            <input
              type="checkbox"
              checked={data.autoSyncTravelFromWork}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  autoSyncTravelFromWork: e.target.checked,
                }))
              }
              className="h-3.5 w-3.5 rounded accent-emerald-600"
            />
            {wText.syncCheckbox}
          </label>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg bg-white/90 p-2.5 border border-emerald-100">
            <p className="text-[11px] font-semibold text-slate-500">{wText.periodLabel}</p>
            <p className="mt-0.5 text-xs font-bold text-slate-900 break-words">
              {travelSummary.periodDisplay}
            </p>
          </div>
          <div className="rounded-lg bg-white/90 p-2.5 border border-emerald-100">
            <p className="text-[11px] font-semibold text-slate-500">{wText.purposeLabel}</p>
            <p className="mt-0.5 text-xs font-bold text-slate-900 break-words">
              {travelSummary.purposeDisplay}
            </p>
          </div>
          <div className="rounded-lg bg-white/90 p-2.5 border border-emerald-100">
            <p className="text-[11px] font-semibold text-slate-500">{wText.remainingLabel}</p>
            <p
              className={`mt-0.5 text-xs font-bold break-words ${
                travelSummary.ssw1Exceeded ? 'text-rose-600' : 'text-emerald-800'
              }`}
            >
              {travelSummary.ssw1RemainingDisplay}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {wText.overrideLabel}
            </label>
            <input
              type="text"
              value={data.manualSswRemainingOverride}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  manualSswRemainingOverride: e.target.value,
                }))
              }
              placeholder={wText.overridePh}
              className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="flex items-end justify-end">
            <button
              type="button"
              onClick={addExtraTrip}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/70 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              {wText.addExtraTrip}
            </button>
          </div>
        </div>

        {data.extraJapanTrips.length > 0 && (
          <div className="mt-3 space-y-2 border-t border-emerald-200 pt-3">
            <p className="text-[11px] font-bold text-emerald-900">{wText.extraTripHeader}</p>
            {data.extraJapanTrips.map((trip) => (
              <div
                key={trip.id}
                className="grid grid-cols-1 gap-2 rounded-lg border border-emerald-200 bg-white p-2.5 sm:grid-cols-12"
              >
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                    {wText.tripStart}
                  </label>
                  <MonthYearInput
                    uiLang={uiLang}
                    value={trip.startDate}
                    onChange={(val) => updateExtraTrip(trip.id, { startDate: val })}
                    placeholder="mm/yyyy"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                    {wText.tripEnd}
                  </label>
                  <MonthYearInput
                    uiLang={uiLang}
                    value={trip.endDate}
                    onChange={(val) => updateExtraTrip(trip.id, { endDate: val })}
                    placeholder="mm/yyyy"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                    {wText.tripPurpose}
                  </label>
                  <select
                    value={trip.purpose}
                    onChange={(e) => updateExtraTrip(trip.id, { purpose: e.target.value })}
                    className="w-full rounded border border-slate-200 px-2 py-1.5 text-xs"
                  >
                    <option value="留学">{ja ? '留学' : '留学 (Sekolah / Kuliah)'}</option>
                    <option value="短期滞在（観光）">
                      {ja ? '短期滞在（観光）' : '短期滞在（観光）(Wisata)'}
                    </option>
                    <option value="短期滞在（親族訪問）">
                      {ja ? '短期滞在（親族訪問）' : '短期滞在（親族訪問）(Keluarga)'}
                    </option>
                    <option value="技能実習">技能実習</option>
                    <option value="特定技能1号">特定技能1号</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                    {wText.tripPref}
                  </label>
                  <select
                    value={trip.prefecture}
                    onChange={(e) => updateExtraTrip(trip.id, { prefecture: e.target.value })}
                    className="w-full rounded border border-slate-200 px-2 py-1.5 text-xs"
                  >
                    <option value="">{wText.selectPlaceholder}</option>
                    {PREFECTURE_GROUPS.map((g) => (
                      <optgroup key={g.region} label={regionLabel(g.region)}>
                        {g.items.map((p) => (
                          <option key={p.jp} value={p.jp}>
                            {p.jp}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div className="flex items-end justify-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeExtraTrip(trip.id)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    title={wText.delete}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Work History Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{wText.sectionTitle}</h3>
          <p className="text-xs text-slate-500">{wText.sectionDesc}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {data.workHistory.length > 1 && (
            <button
              type="button"
              onClick={sortWorkChronologically}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <ArrowDownUp className="h-3.5 w-3.5" />
              {wText.sortBtn}
            </button>
          )}
          <button
            type="button"
            onClick={() => addWork('JP')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            {wText.addJp}
          </button>
          <button
            type="button"
            onClick={() => addWork('ID')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            {wText.addId}
          </button>
          <button
            type="button"
            onClick={() => addWork('OTHER')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            {wText.addOther}
          </button>
        </div>
      </div>

      {/* Work Entries List */}
      {data.workHistory.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
          <Briefcase className="mx-auto h-7 w-7 text-slate-400" />
          <p className="mt-2 text-sm font-semibold text-slate-700">{wText.emptyTitle}</p>
          <p className="mt-1 text-xs text-slate-500">{wText.emptyDesc}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.workHistory.map((item, idx) => {
            const isJP = item.country === 'JP';
            const isOther = item.country === 'OTHER';
            const isPickerOpen = presetPickerOpenFor === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 shadow-xs transition ${
                  isJP
                    ? 'border-emerald-200 bg-white ring-1 ring-emerald-100'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        isJP ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
                      {(
                        [
                          { id: 'JP', label: wText.countryJp },
                          { id: 'ID', label: wText.countryId },
                          { id: 'OTHER', label: wText.countryOther },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() =>
                            updateWork(item.id, {
                              country: tab.id,
                              prefecture: tab.id === 'JP' ? item.prefecture || '東京都' : '',
                              localLocation:
                                tab.id === 'OTHER'
                                  ? item.localLocation || '台湾'
                                  : tab.id === 'ID'
                                  ? item.localLocation
                                  : '',
                              visaOrStatus:
                                tab.id === 'JP'
                                  ? '技能実習2号'
                                  : tab.id === 'ID'
                                  ? '正社員'
                                  : '海外就労（正社員）',
                            })
                          }
                          className={`rounded-md px-2.5 py-1 transition ${
                            item.country === tab.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeWork(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {wText.delete}
                  </button>
                </div>

                {/* Row 1: Dates (mm/yyyy) & Company */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {wText.startDate} <span className="text-rose-500">*</span>
                    </label>
                    <MonthYearInput
                      uiLang={uiLang}
                      value={item.startDate}
                      onChange={(val) => updateWork(item.id, { startDate: val })}
                      placeholder={wText.startDatePh}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-600">
                        {wText.endDate}
                      </label>
                      <label className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.isCurrent}
                          onChange={(e) =>
                            updateWork(item.id, {
                              isCurrent: e.target.checked,
                              endDate: e.target.checked ? '' : item.endDate,
                            })
                          }
                          className="h-3 w-3 accent-emerald-600"
                        />
                        {wText.current}
                      </label>
                    </div>
                    <MonthYearInput
                      uiLang={uiLang}
                      disabled={item.isCurrent}
                      value={item.endDate}
                      onChange={(val) => updateWork(item.id, { endDate: val })}
                      placeholder={item.isCurrent ? wText.current : wText.endDatePh}
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      <Building2 className="mr-1 inline h-3 w-3" />
                      {wText.companyName} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={item.companyName}
                      onChange={(e) => updateWork(item.id, { companyName: e.target.value })}
                      placeholder={isJP ? wText.companyNameJpPh : wText.companyNameIdPh}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Row 2: Explicit Location (勤務地) & Visa/Status (在留資格・区分) */}
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-lg bg-slate-50/90 p-3 border border-slate-200/70">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      <MapPin className="mr-1 inline h-3.5 w-3.5 text-emerald-600" />
                      {isJP ? wText.locationJp : isOther ? wText.locationOther : wText.locationId}
                      {isJP && <span className="text-rose-500"> *</span>}
                    </label>
                    {isJP ? (
                      <select
                        value={item.prefecture}
                        onChange={(e) => updateWork(item.id, { prefecture: e.target.value })}
                        className="w-full rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="">{wText.locationPrefPh}</option>
                        {PREFECTURE_GROUPS.map((g) => (
                          <optgroup key={g.region} label={regionLabel(g.region)}>
                            {g.items.map((p) => (
                              <option key={p.jp} value={p.jp}>
                                {ja ? p.jp : `${p.jp} (${p.id})`}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    ) : isOther ? (
                      <div className="flex gap-2">
                        <select
                          value={
                            OTHER_COUNTRY_OPTIONS.some((c) => c.jp === item.localLocation)
                              ? item.localLocation
                              : ''
                          }
                          onChange={(e) => updateWork(item.id, { localLocation: e.target.value })}
                          className="w-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">{wText.locationCountryPh}</option>
                          {OTHER_COUNTRY_OPTIONS.map((c) => (
                            <option key={c.jp} value={c.jp}>
                              {ja ? c.jp : `${c.jp} (${c.id})`}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={item.localLocation}
                          onChange={(e) => updateWork(item.id, { localLocation: e.target.value })}
                          placeholder={wText.locationOtherPh}
                          className="w-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={item.localLocation}
                        onChange={(e) => updateWork(item.id, { localLocation: e.target.value })}
                        placeholder={wText.locationIdPh}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-emerald-600" />
                      {isJP ? wText.visaJp : wText.visaOther}
                      <span className="text-rose-500"> *</span>
                    </label>
                    <select
                      value={item.visaOrStatus}
                      onChange={(e) => updateWork(item.id, { visaOrStatus: e.target.value })}
                      className={`w-full rounded-lg border bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none ${
                        isJP ? 'border-emerald-300' : 'border-slate-200'
                      }`}
                    >
                      <option value="">{wText.visaPh}</option>
                      {isJP
                        ? JP_VISA_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {ja ? opt.labelJa : opt.label}
                            </option>
                          ))
                        : isOther
                        ? OTHER_COUNTRY_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {ja ? opt.labelJa : opt.label}
                            </option>
                          ))
                        : ID_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {ja ? opt.labelJa : opt.label}
                            </option>
                          ))}
                    </select>
                  </div>
                </div>

                {/* Row 3: Job Title & Job Description + Offline Preset Picker */}
                <div className="mt-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-600">
                      {wText.jobHeader}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPresetPickerOpenFor(isPickerOpen ? null : item.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition"
                    >
                      <Sparkles className="h-3 w-3" />
                      {isPickerOpen ? wText.closePresets : wText.openPresets}
                    </button>
                  </div>

                  {isPickerOpen && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Globe2 className="h-3.5 w-3.5 text-emerald-700" />
                        <span className="text-[11px] font-bold text-emerald-950">
                          {wText.chooseField}
                        </span>
                        <select
                          value={presetIndustryFilter}
                          onChange={(e) => setPresetIndustryFilter(e.target.value)}
                          className="flex-1 min-w-[200px] rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-medium"
                        >
                          <optgroup label={pText.optgroupSsw}>
                            {INDUSTRY_FIELDS.filter((f) => f.program === 'ssw').map((f) => (
                              <option key={f.id} value={f.id}>
                                {ja ? f.nameJp : `${f.nameJp} — ${f.nameId}`}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label={pText.optgroupGj}>
                            {INDUSTRY_FIELDS.filter((f) => f.program === 'ginou_jisshuu').map((f) => (
                              <option key={f.id} value={f.id}>
                                {ja ? f.nameJp : `${f.nameJp} — ${f.nameId}`}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 gap-2">
                        {selectedIndustry.jobPresets.map((p) => (
                          <button
                            key={p.titleJp}
                            type="button"
                            onClick={() => {
                              updateWork(item.id, {
                                jobTitleJp: p.titleJp,
                                jobDescriptionJp: p.descJp,
                              });
                              setPresetPickerOpenFor(null);
                            }}
                            className="rounded-lg border border-emerald-200 bg-white p-2.5 text-left hover:border-emerald-500 hover:bg-emerald-50/50 transition"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">{p.titleJp}</span>
                              {!ja && (
                                <span className="text-[11px] font-medium text-emerald-700">
                                  {p.titleId}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-[11px] text-slate-700">{p.descJp}</p>
                            {!ja && <p className="text-[10px] text-slate-400">{p.descId}</p>}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-4">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {wText.jobTitle}
                      </label>
                      <input
                        type="text"
                        value={item.jobTitleJp}
                        onChange={(e) => updateWork(item.id, { jobTitleJp: e.target.value })}
                        placeholder={wText.jobTitlePh}
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-8">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {wText.jobDesc}
                      </label>
                      <input
                        type="text"
                        value={item.jobDescriptionJp}
                        onChange={(e) => updateWork(item.id, { jobDescriptionJp: e.target.value })}
                        placeholder={wText.jobDescPh}
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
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
