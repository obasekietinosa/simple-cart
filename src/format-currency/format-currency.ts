/**
 * formats the minor unit currency values as human readable amounts
 * we don't expect negative values or even decimal values, but
 * this utility handles them.
 */
export const formatCurrency = (amount: number): string => {
  if (!Number.isFinite(amount)) {
    throw new Error("Amount must be a finite number");
  }
  const absAmount = Math.abs(amount);
  return `${amount < 0 ? "-" : ""}$${(absAmount / 100).toFixed(2)}`;
};
