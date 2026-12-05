/** Redondea a la cantidad de decimales indicada (por defecto 2). */
export const roundTo = (value: number, decimals = 2): number => {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};

/** Cuenta los decimales de un número, por ejemplo 6.45 → 2. */
export const countDecimals = (value: number): number => {
  if (Number.isInteger(value)) return 0;
  const text = value.toString();
  if (text.includes('e-')) return Number(text.split('e-')[1]);
  return text.split('.')[1]?.length ?? 0;
};
