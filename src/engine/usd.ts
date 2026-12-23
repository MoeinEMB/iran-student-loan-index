export interface InverseOhlc {
  open: number;
  high: number;
  low: number;
  close: number;
}

/**
 * Computes inverse OHLC for LOAN_IR / USD:
 * When USD rises, the USD value of a fixed Toman loan falls.
 * Therefore: High = Loan / USD_Low, Low = Loan / USD_High.
 */
export function computeInverseOhlc(
  loanToman: number,
  usdOpen: number,
  usdHigh: number,
  usdLow: number,
  usdClose: number
): InverseOhlc {
  const open = Number((loanToman / usdOpen).toFixed(2));
  const close = Number((loanToman / usdClose).toFixed(2));
  const rawHigh = Number((loanToman / usdLow).toFixed(2));
  const rawLow = Number((loanToman / usdHigh).toFixed(2));

  return {
    open,
    high: Math.max(open, close, rawHigh),
    low: Math.min(open, close, rawLow),
    close,
  };
}
