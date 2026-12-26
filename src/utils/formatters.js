const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agt',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const DAYS_INDO = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/**
 * Format angka bulat Indonesia dengan titik ribuan tanpa awalan Rp (contoh: 150.000).
 */
export const formatNumber = (number) => {
  const num = Number(number);
  if (isNaN(num)) return '0';
  const isNegative = num < 0;
  const rounded = Math.round(Math.abs(num));
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return isNegative ? '-' + formatted : formatted;
};

/**
 * Format deretan digit ketikan input nominal Rupiah dengan pemisah titik ribuan otomatis.
 * Contoh: "888000" -> "888.000", "2400" -> "2.400", "" -> "".
 */
export const formatDigitsWithDots = (rawValue) => {
  const digits = String(rawValue ?? '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  const normalized = digits.replace(/^0+(?=\d)/, '');
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

/**
 * Bersihkan ketikan angka stok desimal (mendukung tanda koma/titik, contoh: "4.5", "0,8" -> "0.8").
 */
export const sanitizeDecimalInput = (rawValue, maxDecimals = 1, maxIntDigits = 4) => {
  const normalized = String(rawValue ?? '').replace(/,/g, '.').replace(/[^0-9.]/g, '');
  if (!normalized) return '';
  const dotIdx = normalized.indexOf('.');
  if (dotIdx === -1) {
    return normalized.slice(0, maxIntDigits);
  }
  const rawInt = normalized.slice(0, dotIdx).slice(0, maxIntDigits);
  const intPart = rawInt === '' ? '0' : rawInt;
  const decPart = normalized
    .slice(dotIdx + 1)
    .replace(/\./g, '')
    .slice(0, maxDecimals);
  return `${intPart}.${decPart}`;
};

/**
 * Format angka bulat ke mata uang Rupiah Indonesia tanpa desimal (contoh: Rp 150.000).
 */
export const formatRupiah = (number) => {
  const num = Number(number);
  if (isNaN(num)) return 'Rp 0';
  const isNegative = num < 0;
  const formatted = formatNumber(Math.abs(num));
  return isNegative ? '-Rp ' + formatted : 'Rp ' + formatted;
};

/**
 * Format nominal Rupiah besar agar rapi di kartu KPI 2 kolom tanpa terpotong (...).
 * Contoh: Rp 888.000, Rp 1,25 jt, Rp 12,5 jt, Rp 1,11 M.
 */
export const formatRupiahCompact = (number, threshold = 1000000) => {
  const num = Number(number);
  if (isNaN(num)) return 'Rp 0';
  const isNegative = num < 0;
  const abs = Math.round(Math.abs(num));
  const prefix = isNegative ? '-Rp ' : 'Rp ';

  if (abs < threshold) {
    return formatRupiah(num);
  }

  const formatTrimmed = (value, decimals) =>
    value
      .toFixed(decimals)
      .replace(/\.0+$/, '')
      .replace(/(\.\d*[1-9])0+$/, '$1')
      .replace('.', ',');

  if (abs >= 1000000000) {
    const billions = abs / 1000000000;
    const decimals = billions >= 100 ? 1 : 2;
    return `${prefix}${formatTrimmed(billions, decimals)} M`;
  }

  const millions = abs / 1000000;
  const decimals = millions >= 10 ? 1 : 2;
  return `${prefix}${formatTrimmed(millions, decimals)} jt`;
};

export const isCompactedRupiah = (number, threshold = 1000000) => {
  const num = Number(number);
  if (isNaN(num)) return false;
  return Math.round(Math.abs(num)) >= threshold;
};

export const formatDateIndo = (date = new Date()) => {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  return `${DAYS_INDO[d.getDay()]}, ${d.getDate()} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatShortDateIndo = (date = new Date()) => {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const toDateKeyLocal = (dateInput = new Date()) => {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/**
 * Format jam seragam 24 jam (HH:mm), deterministik lintas perangkat Android/iOS/Web.
 */
export const formatTime24 = (dateInput = new Date()) => {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return '00:00';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/**
 * Normalisasi berbagai format jam lama ("11:40 PM", "12:05 AM", "16.15", "Hari ini • 16.15")
 * menjadi format 24 jam seragam "HH:mm".
 */
export const normalizeTime24 = (timeValue, fallbackDateISO = null) => {
  if (timeValue instanceof Date) {
    return formatTime24(timeValue);
  }
  const raw = String(timeValue || '')
    .replace(/^Hari ini\s*[•·,-]?\s*/i, '')
    .replace(/\s*WIB\s*$/i, '')
    .trim();

  if (raw) {
    const amPmMatch = raw.match(/^(\d{1,2})[:.](\d{1,2})(?::\d{1,2})?\s*(AM|PM)$/i);
    if (amPmMatch) {
      let hours = parseInt(amPmMatch[1], 10);
      const minutes = Math.min(59, Math.max(0, parseInt(amPmMatch[2], 10)));
      const period = amPmMatch[3].toUpperCase();
      if (period === 'PM' && hours < 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;
      hours = hours % 24;
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }

    const hmMatch = raw.match(/^(\d{1,2})[:.](\d{1,2})(?::\d{1,2})?$/);
    if (hmMatch) {
      const hours = parseInt(hmMatch[1], 10) % 24;
      const minutes = Math.min(59, Math.max(0, parseInt(hmMatch[2], 10)));
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }
  }

  if (fallbackDateISO) {
    const fallback = new Date(fallbackDateISO);
    if (!isNaN(fallback.getTime())) {
      return formatTime24(fallback);
    }
  }

  return '';
};

/**
 * Label grup tanggal bersih ala Finora: "Hari Ini", "Kemarin", atau "27 Nov".
 */
export const getDateGroupLabel = (dateISO, referenceDate = new Date()) => {
  const target = dateISO instanceof Date ? dateISO : new Date(dateISO);
  if (isNaN(target.getTime())) return 'Hari Ini';
  const ref = referenceDate instanceof Date ? referenceDate : new Date(referenceDate);

  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const today = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const diffDays = Math.round((today.getTime() - targetDay.getTime()) / (24 * 60 * 60 * 1000));

  if (diffDays === 0) return 'Hari Ini';
  if (diffDays === 1) return 'Kemarin';
  if (targetDay.getFullYear() !== today.getFullYear()) {
    return `${targetDay.getDate()} ${SHORT_MONTHS[targetDay.getMonth()]} ${targetDay.getFullYear()}`;
  }
  return `${targetDay.getDate()} ${SHORT_MONTHS[targetDay.getMonth()]}`;
};

/**
 * Kelompokkan daftar transaksi per tanggal untuk tampilan riwayat yang bersih.
 */
export const groupActivitiesByDate = (activities = [], referenceDate = new Date()) => {
  const sorted = [...(activities || [])].sort((a, b) => {
    const ta = new Date(a?.dateISO || 0).getTime();
    const tb = new Date(b?.dateISO || 0).getTime();
    return tb - ta;
  });

  const groupsMap = new Map();
  for (const act of sorted) {
    if (!act) continue;
    const key = toDateKeyLocal(act.dateISO || referenceDate) || 'unknown';
    if (!groupsMap.has(key)) {
      groupsMap.set(key, {
        dateKey: key,
        label: getDateGroupLabel(act.dateISO || referenceDate, referenceDate),
        items: [],
      });
    }
    groupsMap.get(key).items.push(act);
  }

  return Array.from(groupsMap.values());
};
