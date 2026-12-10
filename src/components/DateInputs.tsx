import React, { useEffect, useRef, useState } from 'react';
import { Calendar } from 'lucide-react';

const MONTHS_ID = [
  { value: '01', label: '01 - Jan (1月)' },
  { value: '02', label: '02 - Feb (2月)' },
  { value: '03', label: '03 - Mar (3月)' },
  { value: '04', label: '04 - Apr (4月)' },
  { value: '05', label: '05 - Mei (5月)' },
  { value: '06', label: '06 - Jun (6月)' },
  { value: '07', label: '07 - Jul (7月)' },
  { value: '08', label: '08 - Agu (8月)' },
  { value: '09', label: '09 - Sep (9月)' },
  { value: '10', label: '10 - Okt (10月)' },
  { value: '11', label: '11 - Nov (11月)' },
  { value: '12', label: '12 - Des (12月)' },
];

function getYearOptions(min = 1965, max = 2032): number[] {
  const arr: number[] = [];
  for (let y = max; y >= min; y--) arr.push(y);
  return arr;
}

const YEAR_OPTIONS = getYearOptions(1960, 2032);

/**
 * Convert ISO YYYY-MM-DD -> dd/mm/yyyy
 */
function isoToDMY(iso: string): string {
  const m = iso.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) return '';
  return `${m[3].padStart(2, '0')}/${m[2].padStart(2, '0')}/${m[1]}`;
}

/**
 * Convert dd/mm/yyyy -> ISO YYYY-MM-DD (validates real calendar day)
 */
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

/**
 * Locale-independent dd/mm/yyyy input with smart auto-slash typing + dropdown picker popover.
 * Stores normalized YYYY-MM-DD internally.
 */
interface DateInputDMYProps {
  value: string; // YYYY-MM-DD
  onChange: (isoValue: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const DateInputDMY: React.FC<DateInputDMYProps> = ({
  value,
  onChange,
  placeholder = 'dd/mm/yyyy',
  disabled = false,
  className = '',
}) => {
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
    // Allow digits & slashes, auto-format dd/mm/yyyy as user types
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
    const iso = dmyToIso(text);
    if (!iso) {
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
          title="Pilih Tanggal (dd/mm/yyyy)"
        >
          <Calendar className="h-3.5 w-3.5" />
        </button>
      </div>

      {invalid && (
        <p className="mt-0.5 text-[10px] font-medium text-rose-600">
          Format harus dd/mm/yyyy (mis. 20/09/2006)
        </p>
      )}

      {open && !disabled && (
        <div className="absolute left-0 z-30 mt-1 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
          <p className="mb-2 text-[11px] font-bold text-slate-700">
            Pilih Tanggal (dd / mm / yyyy)
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">Tgl</label>
              <select
                value={curDay}
                onChange={(e) => applyParts(e.target.value, curMonth, curYear)}
                className="w-full rounded-md border border-slate-200 px-1.5 py-1 text-xs"
              >
                {Array.from({ length: maxDayInMonth }, (_, i) =>
                  String(i + 1).padStart(2, '0')
                ).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">Bln</label>
              <select
                value={curMonth}
                onChange={(e) => applyParts(curDay, e.target.value, curYear)}
                className="w-full rounded-md border border-slate-200 px-1 py-1 text-xs"
              >
                {MONTHS_ID.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.value}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">Thn</label>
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
              Selesai
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Convert ISO YYYY-MM (or YYYY-MM-DD) -> mm/yyyy
 */
function isoToMY(iso: string): string {
  const m = iso.trim().match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (!m) return '';
  return `${m[2].padStart(2, '0')}/${m[1]}`;
}

/**
 * Convert mm/yyyy -> ISO YYYY-MM
 */
function myToIso(my: string): string | null {
  const m = my.trim().match(/^(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const mm = Number(m[1]);
  const yyyy = Number(m[2]);
  if (mm < 1 || mm > 12 || yyyy < 1950 || yyyy > 2099) return null;
  return `${yyyy}-${String(mm).padStart(2, '0')}`;
}

/**
 * Locale-independent mm/yyyy input (for Education & Work History).
 * Supports direct typing ("072013" -> "07/2013") AND a clean Month/Year dropdown picker!
 * Stores normalized YYYY-MM internally.
 */
interface MonthYearInputProps {
  value: string; // YYYY-MM or YYYY-MM-DD
  onChange: (ymValue: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const MonthYearInput: React.FC<MonthYearInputProps> = ({
  value,
  onChange,
  placeholder = 'mm/yyyy',
  disabled = false,
  className = '',
}) => {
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
          title="Pilih Bulan & Tahun (mm/yyyy)"
        >
          <Calendar className="h-3.5 w-3.5" />
        </button>
      </div>

      {invalid && (
        <p className="mt-0.5 text-[10px] font-medium text-rose-600">
          Format harus mm/yyyy (mis. 07/2022)
        </p>
      )}

      {open && !disabled && (
        <div className="absolute left-0 z-30 mt-1 w-56 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
          <p className="mb-2 text-[11px] font-bold text-slate-700">
            Pilih Bulan &amp; Tahun (mm / yyyy)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">Bulan</label>
              <select
                value={curMonth}
                onChange={(e) => applyParts(e.target.value, curYear)}
                className="w-full rounded-md border border-slate-200 px-1.5 py-1 text-xs"
              >
                {MONTHS_ID.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-0.5">Tahun</label>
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
              Selesai
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
