const formatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return 'Rp0';
  return formatter.format(amount);
};

export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return new Intl.NumberFormat('id-ID').format(num);
};

export const formatPercent = (num) => {
  if (num === null || num === undefined) return '0%';
  return `${num.toFixed(1)}%`;
};
