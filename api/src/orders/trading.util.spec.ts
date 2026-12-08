import { calcPnl, coachTrade, requiredMargin } from './trading.util';

describe('trading maths', () => {
  it('BUY profits when price rises', () => expect(calcPnl('BUY', 1.08, 1.081, 1)).toBeCloseTo(100, 1));
  it('SELL profits when price falls', () => expect(calcPnl('SELL', 1.08, 1.079, 1)).toBeCloseTo(100, 1));
  it('a losing BUY is negative', () => expect(calcPnl('BUY', 1.08, 1.079, 0.1)).toBeCloseTo(-10, 1));
  it('margin = notional / leverage', () => expect(requiredMargin(1.1, 1, 100)).toBe(1100));
});

describe('Risk Coach rules', () => {
  it('flags every risky habit', () => {
    const r = coachTrade({ leverage: 200, lots: 5 }, 2);
    expect(r.flags.map((f) => f.code)).toEqual(['NO_STOP_LOSS', 'OVER_LEVERAGE', 'OVERSIZED', 'REVENGE_TRADE']);
    expect(r.score).toBe(0);
  });
  it('gives a disciplined trade 100', () => {
    expect(coachTrade({ stopLoss: 1.07, leverage: 20, lots: 0.1 }).score).toBe(100);
  });
});