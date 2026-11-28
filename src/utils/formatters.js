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
 * Format angka bulat ke mata uang Rupiah Indonesia tanpa desimal (contoh: Rp 150.000).
 */
export const formatRupiah = (number) => {
  const num = Number(number);
  if (isNaN(num)) return 'Rp 0';
  const isNegative = num < 0;
  const formatted = formatNumber(Math.abs(num));
  return isNegative ? '-Rp ' + formatted : 'Rp ' + formatted;
};

export const formatDateIndo = (date = new Date()) => {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const months = [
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
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};
