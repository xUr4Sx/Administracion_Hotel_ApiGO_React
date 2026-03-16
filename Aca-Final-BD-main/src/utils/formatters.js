/**
 * Formatters for currency and other types
 */

/**
 * Formats a number to Colombian Pesos (COP)
 * @param {number} value 
 * @returns {string}
 */
export const formatCOP = (value) => {
  if (value === null || value === undefined) return "N/A";
  
  // Colombian Peso format: $ 1.000,00 
  // Standard Intl.NumberFormat for es-CO
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};
