export const CONTRACT = 100000; // one standard lot = 100,000 units
export type Side = 'BUY' | 'SELL';

export const calcPnl = (side: Side, entry: number, exit: number, lots: number) =>
  +((side === 'BUY' ? exit - entry : entry - exit) * lots * CONTRACT).toFixed(2);

export const requiredMargin = (price: number, lots: number, leverage: number) =>
  +((price * lots * CONTRACT) / leverage).toFixed(2);

// Risk Coach: flags risky habits and gives a 0-100 discipline score.
export function coachTrade(
  o: { stopLoss?: number; leverage: number; lots: number },
  minutesSinceLastLoss?: number,
) {
  const flags: { code: string; lesson: string }[] = [];
  if (o.stopLoss == null) flags.push({ code: 'NO_STOP_LOSS', lesson: 'A stop-loss caps your loss before emotions take over. Always set one.' });
  if (o.leverage > 50) flags.push({ code: 'OVER_LEVERAGE', lesson: 'High leverage magnifies losses as fast as gains. Beginners should stay at 30x or below.' });
  if (o.lots > 1) flags.push({ code: 'OVERSIZED', lesson: 'Large positions can wipe an account on one bad move. Risk only 1-2% per trade.' });
  if (minutesSinceLastLoss != null && minutesSinceLastLoss < 5) flags.push({ code: 'REVENGE_TRADE', lesson: 'Trading right after a loss to win it back is revenge trading. Take a break first.' });
  return { flags, score: Math.max(0, 100 - flags.length * 25) };
}