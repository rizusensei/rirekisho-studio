import React, { useEffect, useRef, useState } from 'react';
import { Calendar } from 'lucide-react';
import { getDict } from '../i18n';
import type { UiLang } from '../types/rirekisho';

const MONTHS = [
  { value: '01', labelId: '01 - Jan (1月)', labelJa: '01月' },
  { value: '02', labelId: '02 - Feb (2月)', labelJa: '02月' },
  { value: '03', labelId: '03 - Mar (3月)', labelJa: '03月' },
  { value: '04', labelId: '04 - Apr (4月)', labelJa: '04月' },
  { value: '05', labelId: '05 - Mei (5月)', labelJa: '05月' },
  { value: '06', labelId: '06 - Jun (6月)', labelJa: '06月' },
  { value: '07', labelId: '07 - Jul (7月)', labelJa: '07月' },
  { value: '08', labelId: '08 - Agu (8月)', labelJa: '08月' },
  { value: '09', labelId: '09 - Sep (9月)', labelJa: '09月' },
  { value: '10', labelId: '10 - Okt (10月)', labelJa: '10月' },
  { value: '11', labelId: '11 - Nov (11月)', labelJa: '11月' },
  { value: '12', labelId: '12 - Des (12月)', labelJa: '12月' },
];

function getYearOptions(min = 1960, max = 2032): number[] {
  const arr: number[] = [];
  for (let y = max; y >= min; y--) arr.push(y);
  return arr;
}

const YEAR_OPTIONS = getYearOptions(1960, 2032);

function isoToDMY(iso: string): string {
  const m = iso.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) return '';
  return `${m[3].padStart(2, '0')}/${m[2].padStart(2, '0')}/${m[1]}`;
}

function dmyToIso(dmy: string): string | null {
  const m = dmy.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]);
  const yyyy = Number(m[3]);
  if (yyyy < 1900 || yyyy > 2100 || mm < 1 || mm > 12 || dd < 1 || dd > 31) {
    return null;
  }
  const dt = new Date(Date.UTC(yyyy, mm - 1, dd));
  if (
    dt.getUTCFullYear() !== yyyy ||
    dt.getUTCMonth() !== mm - 1 ||
    dt.getUTCDate() !== dd
  ) {
    return null;
  }
  return `${yyyy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
}

interface DateInputDMYProps {
  value: string;
  onChange: (isoValue: string) => void;
  uiLang?: UiLang;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const DateInputDMY: React.FC<DateInputDMYProps> = ({
  value,
  onChange,
  uiLang = 'id',
  placeholder = 'dd/mm/yyyy',
  disabled = false,
  className = '',
}) => {
  const d = getDict(uiLang).dateInputs;
  const [text, setText] = useState(() => isoToDMY(value));
  const [open, setOpen] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setText(isoToDMY(value));
    setInvalid(false);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const parsedParts = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const curYear = parsedParts ? parsedParts[1] : '2000';
  const curMonth = parsedParts ? parsedParts[2].padStart(2, '0') : '01';
  const curDay = parsedParts ? parsedParts[3].padStart(2, '0') : '01';
  const maxDayInMonth = new Date(Number(curYear), Number(curMonth), 0).getDate();

  const handleTextChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    setText(formatted);

    if (digits.length === 0) {
      setInvalid(false);
      onChange('');
      return;
    }

    if (digits.length === 8) {
      const iso = dmyToIso(formatted);
      if (iso) {
        setInvalid(false);
        onChange(iso);
      } else {
        setInvalid(true);
      }
    } else {
      setInvalid(false);
    }
  };

  const handleBlur = () => {
    if (!text.trim()) {
      setInvalid(false);
      return;
    }
    if (!dmyToIso(text)) {
      setInvalid(true);
    }
  };

  const applyParts = (dd: string, mm: string, yyyy: string) => {
    const maxD = new Date(Number(yyyy), Number(mm), 0).getDate();
    const safeDay = String(Math.min(Number(dd), maxD)).padStart(2, '0');
    const iso = `${yyyy}-${mm}-${safeDay}`;
    onChange(iso);
    setText(`${safeDay}/${mm}/${yyyy}`);
    setInvalid(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          disabled={disabled}
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          maxLength={10}
          className={`w-full rounded-lg border px-2.5 py-2 pr-8 text-xs font-medium text-slate-900 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 ${
            invalid
              ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
              : 'border-slate-200 bg-white focus:border-emerald-500'
          } ${className}`}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((o) => !o)}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-emerald-700 disabled:opacity-40"
          title={d.dmyBtnTitle}
        >
          <Calendar className="h-3.5 w-3.5" />
        </button>
      </div>

      {invalid && <p className="mt-0.5 text-[10px] font-medium text-rose-600">{d.dmyInvalid}</p>}

      {open && !disabled && (
        <div className="absolute left-0 z-30 mt-1 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
          <p className="mb-2 text-[11px] font-bold text-slate-700">{d.dmyTitle}</p>
          <div className="grid grid-cols-3 gap-1.5">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">{d.day}</label>
              <select
                value={curDay}
                onChange={(e) => applyParts(e.target.value, curMonth, curYear)}
                className="w-full rounded-md border border-slate-200 px-1.5 py-1 text-xs"
              >
                {Array.from({ length: maxDayInMonth }, (_, i) =>
                  String(i + 1).padStart(2, '0')
                ).map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">{d.month}</label>
              <select
                value={curMonth}
                onChange={(e) => applyParts(curDay, e.target.value, curYear)}
                className="w-full rounded-md border border-slate-200 px-1 py-1 text-xs"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.value}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">{d.year}</label>
              <select
                value={curYear}
                onChange={(e) => applyParts(curDay, curMonth, e.target.value)}
                className="w-full rounded-md border border-slate-200 px-1 py-1 text-xs"
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (!value) applyParts(curDay, curMonth, curYear);
                setOpen(false);
              }}
              className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
            >
              {d.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

function isoToMY(iso: string): string {
  const m = iso.trim().match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (!m) return '';
  return `${m[2].padStart(2, '0')}/${m[1]}`;
}

function myToIso(my: string): string | null {
  const m = my.trim().match(/^(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const mm = Number(m[1]);
  const yyyy = Number(m[2]);
  if (mm < 1 || mm > 12 || yyyy < 1950 || yyyy > 2099) return null;
  return `${yyyy}-${String(mm).padStart(2, '0')}`;
}

interface MonthYearInputProps {
  value: string;
  onChange: (ymValue: string) => void;
  uiLang?: UiLang;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const MonthYearInput: React.FC<MonthYearInputProps> = ({
  value,
  onChange,
  uiLang = 'id',
  placeholder = 'mm/yyyy',
  disabled = false,
  className = '',
}) => {
  const d = getDict(uiLang).dateInputs;
  const [text, setText] = useState(() => isoToMY(value));
  const [open, setOpen] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setText(isoToMY(value));
    setInvalid(false);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const parsedParts = value.match(/^(\d{4})-(\d{1,2})/);
  const curYear = parsedParts ? parsedParts[1] : String(new Date().getFullYear());
  const curMonth = parsedParts ? parsedParts[2].padStart(2, '0') : '07';

  const handleTextChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 6);
    let formatted = digits;
    if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    setText(formatted);

    if (digits.length === 0) {
      setInvalid(false);
      onChange('');
      return;
    }

    if (digits.length === 6) {
      const iso = myToIso(formatted);
      if (iso) {
        setInvalid(false);
        onChange(iso);
      } else {
        setInvalid(true);
      }
    } else {
      setInvalid(false);
    }
  };

  const handleBlur = () => {
    if (!text.trim()) {
      setInvalid(false);
      return;
    }
    if (!myToIso(text)) {
      setInvalid(true);
    }
  };

  const applyParts = (mm: string, yyyy: string) => {
    const iso = `${yyyy}-${mm}`;
    onChange(iso);
    setText(`${mm}/${yyyy}`);
    setInvalid(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          disabled={disabled}
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          maxLength={7}
          className={`w-full rounded-lg border px-2.5 py-1.5 pr-8 text-xs font-medium text-slate-900 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 ${
            invalid
              ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
              : 'border-slate-200 bg-white focus:border-emerald-500'
          } ${className}`}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((o) => !o)}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-emerald-700 disabled:opacity-40"
          title={d.myBtnTitle}
        >
          <Calendar className="h-3.5 w-3.5" />
        </button>
      </div>

      {invalid && <p className="mt-0.5 text-[10px] font-medium text-rose-600">{d.myInvalid}</p>}

      {open && !disabled && (
        <div className="absolute left-0 z-30 mt-1 w-56 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
          <p className="mb-2 text-[11px] font-bold text-slate-700">{d.myTitle}</p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">
                {d.monthFull}
              </label>
              <select
                value={curMonth}
                onChange={(e) => applyParts(e.target.value, curYear)}
                className="w-full rounded-md border border-slate-200 px-1.5 py-1 text-xs"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {uiLang === 'ja' ? m.labelJa : m.labelId}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">
                {d.yearFull}
              </label>
              <select
                value={curYear}
                onChange={(e) => applyParts(curMonth, e.target.value)}
                className="w-full rounded-md border border-slate-200 px-1.5 py-1 text-xs"
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (!value) applyParts(curMonth, curYear);
                setOpen(false);
              }}
              className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
            >
              {d.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
