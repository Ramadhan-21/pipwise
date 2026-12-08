import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

const fmt = (n) => (n >= 0 ? '+' : '') + n.toFixed(2);
const unreal = (o, price) => (o.side === 'BUY' ? price - o.entryPrice : o.entryPrice - price) * o.lots * 100000;

function Auth({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const go = async () => {
    try { setErr(''); onAuth(await api(`/auth/${mode}`, { method: 'POST', body: f })); }
    catch (e) { setErr(e.message); }
  };
  return (
    <div className="card auth">
      <h1>Pip<span>Wise</span></h1>
      <p className="muted">Practise forex with virtual money. Learn risk. Lose nothing.</p>
      <label>Email<input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Password (6+ characters)<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      {err && <p className="err">{err}</p>}
      <button onClick={go}>{mode === 'login' ? 'Log in' : 'Create account'}</button>
      <p className="muted link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
      </p>
      <p className="note">Why PipWise? Many young Kenyans lose savings to forex scams. PipWise gives free, safe practice that supports SDG 4 (Quality Education), SDG 8 (Decent Work) and SDG 10 (Reduced Inequalities).</p>
    </div>
  );
}

function Trade({ token, prices, orders, refresh }) {
  const [q, setQ] = useState('');
  const [o, setO] = useState({ symbol: 'EUR/USD', side: 'BUY', lots: 0.1, leverage: 30, stopLoss: '' });
  const [msg, setMsg] = useState({ text: '', bad: false });
  const place = async () => {
    try {
      await api('/orders', { method: 'POST', token, body: { symbol: o.symbol, side: o.side, lots: +o.lots, leverage: +o.leverage, ...(o.stopLoss !== '' && { stopLoss: +o.stopLoss }) } });
      setMsg({ text: 'Order opened', bad: false });
      refresh();
    } catch (e) { setMsg({ text: e.message, bad: true }); }
  };
  const close = async (id) => { await api(`/orders/${id}/close`, { method: 'POST', token }); refresh(); };
  const priceOf = (s) => prices.find((p) => p.symbol === s)?.price;
  const open = orders.filter((x) => x.status === 'OPEN');
  return (
    <>
      <div className="grid">
        <div className="card">
          <h2>Live market</h2>
          <input placeholder="Search pairs, e.g. KES" value={q} onChange={(e) => setQ(e.target.value)} />
          <table><tbody>
            {prices.filter((p) => p.symbol.toLowerCase().includes(q.toLowerCase())).map((p) => (
              <tr key={p.symbol} className={'pick ' + (o.symbol === p.symbol ? 'sel' : '')} onClick={() => setO({ ...o, symbol: p.symbol })}>
                <td>{p.symbol}</td><td className="num">{p.price}</td>
              </tr>
            ))}
          </tbody></table>
        </div>
        <div className="card">
          <h2>Trade {o.symbol}</h2>
          <div className="row">
            <button className={'buy' + (o.side === 'BUY' ? ' on' : '')} onClick={() => setO({ ...o, side: 'BUY' })}>BUY</button>
            <button className={'sell' + (o.side === 'SELL' ? ' on' : '')} onClick={() => setO({ ...o, side: 'SELL' })}>SELL</button>
          </div>
          <label>Lots<input type="number" step="0.01" value={o.lots} onChange={(e) => setO({ ...o, lots: e.target.value })} /></label>
          <label>Leverage (1-500)<input type="number" value={o.leverage} onChange={(e) => setO({ ...o, leverage: e.target.value })} /></label>
          <label>Stop-loss price (recommended)<input type="number" step="0.0001" value={o.stopLoss} onChange={(e) => setO({ ...o, stopLoss: e.target.value })} /></label>
          <button onClick={place}>Place order</button>
          {msg.text && <p className={msg.bad ? 'err' : 'up'}>{msg.text}</p>}
        </div>
      </div>
      <div className="card">
        <h2>Open positions</h2>
        {open.length === 0 && <p className="muted">No open trades yet. Place one above.</p>}
        <div className="scroll"><table><tbody>
          {open.map((x) => {
            const pnl = unreal(x, priceOf(x.pair.symbol) ?? x.entryPrice);
            return (
              <tr key={x.id}>
                <td>{x.pair.symbol}</td><td className={x.side === 'BUY' ? 'up' : 'down'}>{x.side}</td>
                <td>{x.lots} lots</td><td className="num">@ {x.entryPrice}</td>
                <td className={pnl >= 0 ? 'up' : 'down'}>{fmt(pnl)}</td>
                <td><button onClick={() => close(x.id)}>Close</button></td>
              </tr>
            );
          })}
        </tbody></table></div>
      </div>
    </>
  );
}

function History({ orders }) {
  const done = orders.filter((x) => x.status === 'CLOSED');
  return (
    <div className="card">
      <h2>Trade history</h2>
      {done.length === 0 && <p className="muted">Closed trades appear here.</p>}
      <div className="scroll"><table><tbody>
        {done.map((x) => (
          <tr key={x.id}>
            <td>{x.pair.symbol}</td><td className={x.side === 'BUY' ? 'up' : 'down'}>{x.side}</td>
            <td>{x.lots} lots</td><td className="num">{x.entryPrice} to {x.exitPrice}</td>
            <td className={x.pnl >= 0 ? 'up' : 'down'}>{fmt(x.pnl)}</td>
          </tr>
        ))}
      </tbody></table></div>
    </div>
  );
}

function Coach({ token, orders }) {
  const [r, setR] = useState(null);
  useEffect(() => { api('/orders/coach/report', { token }).then(setR); }, [orders]);
  if (!r) return <div className="card"><p className="muted">Loading...</p></div>;
  return (
    <div className="card">
      <h2>Risk Coach <span className={'score ' + (r.riskScore >= 75 ? 'up' : 'down')}>{r.riskScore}/100</span></h2>
      <p className="muted">Close a few trades and the coach reviews your habits and teaches you why they matter.</p>
      {r.reviews.map((x) => (
        <div key={x.orderId} className="review">
          <b>{x.symbol}</b> <span className={x.pnl >= 0 ? 'up' : 'down'}>({fmt(x.pnl)})</span>
          {x.flags.length === 0
            ? <p className="up">Disciplined trade. Well done.</p>
            : x.flags.map((f) => <p key={f.code}><b>{f.code.replace(/_/g, ' ')}:</b> {f.lesson}</p>)}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [auth, setAuth] = useState(() => JSON.parse(sessionStorage.getItem('pw') || 'null'));
  const [tab, setTab] = useState('trade');
  const [prices, setPrices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [balance, setBalance] = useState(0);
  const token = auth?.token;

  const logout = () => { sessionStorage.clear(); setAuth(null); };
  const refresh = useCallback(() => {
    api('/orders', { token }).then(setOrders).catch(logout);
    api('/auth/me', { token }).then((m) => setBalance(m.balance)).catch(() => {});
  }, [token]);

  useEffect(() => { if (token) refresh(); }, [token]);
  useEffect(() => {
    if (!token) return;
    const t = () => api('/market').then(setPrices).catch(() => {});
    t();
    const i = setInterval(t, 2000);
    return () => clearInterval(i);
  }, [token]);

  if (!auth) return <Auth onAuth={(a) => { sessionStorage.setItem('pw', JSON.stringify(a)); setAuth(a); }} />;
  return (
    <div className="wrap">
      <header>
        <h1>Pip<span>Wise</span></h1>
        <div><span className="pill">Balance: ${balance.toFixed(2)}</span> <button onClick={logout}>Log out</button></div>
      </header>
      <p className="note">Simulation only. Not financial advice. No real money is used.</p>
      <nav>{['trade', 'history', 'coach'].map((t) => (
        <button key={t} className={tab === t ? 'tab on' : 'tab'} onClick={() => setTab(t)}>{t === 'coach' ? 'Risk Coach' : t[0].toUpperCase() + t.slice(1)}</button>
      ))}</nav>
      {tab === 'trade' && <Trade token={token} prices={prices} orders={orders} refresh={refresh} />}
      {tab === 'history' && <History orders={orders} />}
      {tab === 'coach' && <Coach token={token} orders={orders} />}
    </div>
  );
}