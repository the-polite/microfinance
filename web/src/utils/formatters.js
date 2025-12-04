export const formatCurrency = (amount) => {
  const value = amount || 0;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(value);
};

export const formatPercentage = (value) => {
  const numValue = value || 0;
  return `${numValue.toFixed(2)}%`;
};
