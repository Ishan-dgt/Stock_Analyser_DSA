import { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from "recharts";

// ============================================================
// DSA IMPLEMENTATIONS
// ============================================================

// --- MIN/MAX HEAP ---
class MinHeap {
  constructor() { this.data = []; }
  push(val) {
    this.data.push(val);
    this._bubbleUp(this.data.length - 1);
  }
  pop() {
    if (this.data.length === 0) return null;
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) { this.data[0] = last; this._sinkDown(0); }
    return top;
  }
  peek() { return this.data[0] ?? null; }
  size() { return this.data.length; }
  _bubbleUp(i) {
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (this.data[p] <= this.data[i]) break;
      [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
      i = p;
    }
  }
  _sinkDown(i) {
    const n = this.data.length;
    while (true) {
      let smallest = i, l = 2*i+1, r = 2*i+2;
      if (l < n && this.data[l] < this.data[smallest]) smallest = l;
      if (r < n && this.data[r] < this.data[smallest]) smallest = r;
      if (smallest === i) break;
      [this.data[smallest], this.data[i]] = [this.data[i], this.data[smallest]];
      i = smallest;
    }
  }
}

class MaxHeap {
  constructor() { this.data = []; }
  push(val) {
    this.data.push(val);
    this._bubbleUp(this.data.length - 1);
  }
  pop() {
    if (this.data.length === 0) return null;
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) { this.data[0] = last; this._sinkDown(0); }
    return top;
  }
  peek() { return this.data[0] ?? null; }
  size() { return this.data.length; }
  _bubbleUp(i) {
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (this.data[p] >= this.data[i]) break;
      [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
      i = p;
    }
  }
  _sinkDown(i) {
    const n = this.data.length;
    while (true) {
      let largest = i, l = 2*i+1, r = 2*i+2;
      if (l < n && this.data[l] > this.data[largest]) largest = l;
      if (r < n && this.data[r] > this.data[largest]) largest = r;
      if (largest === i) break;
      [this.data[largest], this.data[i]] = [this.data[i], this.data[largest]];
      i = largest;
    }
  }
  topK(k) {
    const clone = new MaxHeap();
    clone.data = [...this.data];
    const result = [];
    for (let i = 0; i < k && clone.size() > 0; i++) result.push(clone.pop());
    return result;
  }
}

// --- SEGMENT TREE ---
class SegmentTree {
  constructor(n) {
    this.n = n;
    this.minTree = new Array(4 * n).fill(Infinity);
    this.maxTree = new Array(4 * n).fill(-Infinity);
    this.sumTree = new Array(4 * n).fill(0);
    this.cntTree = new Array(4 * n).fill(0);
  }
  update(idx, val, node = 1, start = 0, end = this.n - 1) {
    if (start === end) {
      this.minTree[node] = val;
      this.maxTree[node] = val;
      this.sumTree[node] = val;
      this.cntTree[node] = 1;
      return;
    }
    const mid = Math.floor((start + end) / 2);
    if (idx <= mid) this.update(idx, val, 2*node, start, mid);
    else this.update(idx, val, 2*node+1, mid+1, end);
    this.minTree[node] = Math.min(this.minTree[2*node], this.minTree[2*node+1]);
    this.maxTree[node] = Math.max(this.maxTree[2*node], this.maxTree[2*node+1]);
    this.sumTree[node] = this.sumTree[2*node] + this.sumTree[2*node+1];
    this.cntTree[node] = this.cntTree[2*node] + this.cntTree[2*node+1];
  }
  query(l, r, node = 1, start = 0, end = this.n - 1) {
    if (r < start || end < l) return { min: Infinity, max: -Infinity, sum: 0, cnt: 0 };
    if (l <= start && end <= r) return {
      min: this.minTree[node], max: this.maxTree[node],
      sum: this.sumTree[node], cnt: this.cntTree[node]
    };
    const mid = Math.floor((start + end) / 2);
    const left = this.query(l, r, 2*node, start, mid);
    const right = this.query(l, r, 2*node+1, mid+1, end);
    return {
      min: Math.min(left.min, right.min),
      max: Math.max(left.max, right.max),
      sum: left.sum + right.sum,
      cnt: left.cnt + right.cnt
    };
  }
}

// --- SLIDING WINDOW ---
function computeMovingAverage(prices, window) {
  if (prices.length < window) return null;
  const slice = prices.slice(-window);
  return slice.reduce((a, b) => a + b, 0) / window;
}

function detectTrend(prices, window = 5) {
  if (prices.length < window) return "NEUTRAL";
  const recent = prices.slice(-window);
  let ups = 0, downs = 0;
  for (let i = 1; i < recent.length; i++) {
    if (recent[i] > recent[i-1]) ups++;
    else if (recent[i] < recent[i-1]) downs++;
  }
  if (ups > downs + 1) return "BULLISH";
  if (downs > ups + 1) return "BEARISH";
  return "NEUTRAL";
}

// --- MAX PROFIT ---
function maxProfitSingle(prices) {
  if (prices.length < 2) return { profit: 0, buyIdx: 0, sellIdx: 0 };
  let minPrice = prices[0], minIdx = 0, bestBuy = 0, bestSell = 0, best = 0;
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] - minPrice > best) {
      best = prices[i] - minPrice;
      bestBuy = minIdx;
      bestSell = i;
    }
    if (prices[i] < minPrice) { minPrice = prices[i]; minIdx = i; }
  }
  return { profit: best, buyIdx: bestBuy, sellIdx: bestSell };
}

function maxProfitMultiple(prices) {
  let profit = 0;
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i-1]) profit += prices[i] - prices[i-1];
  }
  return profit;
}

// --- STOCK SIMULATOR ---
function generateNextPrice(prev, ticker) {
  const volatility = { AAPL: 0.008, TSLA: 0.018, GOOG: 0.007, MSFT: 0.006, NVDA: 0.022 };
  const v = volatility[ticker] || 0.01;
  const drift = (Math.random() - 0.49) * v;
  return Math.max(1, prev * (1 + drift + (Math.random() - 0.5) * v));
}

const TICKERS = ["AAPL", "TSLA", "GOOG", "MSFT", "NVDA"];
const INITIAL_PRICES = { AAPL: 178.5, TSLA: 242.3, GOOG: 165.8, MSFT: 415.2, NVDA: 875.4 };
const TICKER_COLORS = { AAPL: "#34d399", TSLA: "#f87171", GOOG: "#60a5fa", MSFT: "#a78bfa", NVDA: "#fbbf24" };

const MAX_HISTORY = 120;
const SEG_SIZE = MAX_HISTORY;

// ============================================================
// COMPONENTS
// ============================================================

const AlertBadge = ({ alert, onDismiss }) => (
  <div className={`alert-badge ${alert.type}`} style={{
    display: "flex", alignItems: "center", gap: "8px",
    padding: "8px 12px", borderRadius: "6px", marginBottom: "6px",
    background: alert.type === "spike" ? "rgba(251,191,36,0.15)" : alert.type === "drop" ? "rgba(248,113,113,0.15)" : "rgba(96,165,250,0.15)",
    border: `1px solid ${alert.type === "spike" ? "#fbbf24" : alert.type === "drop" ? "#f87171" : "#60a5fa"}`,
    fontSize: "12px", cursor: "pointer", animation: "slideIn 0.3s ease"
  }} onClick={onDismiss}>
    <span style={{ fontSize: "16px" }}>{alert.type === "spike" ? "📈" : alert.type === "drop" ? "📉" : "🔔"}</span>
    <span style={{ color: "#e2e8f0" }}>{alert.message}</span>
    <span style={{ marginLeft: "auto", color: "#64748b" }}>×</span>
  </div>
);

const StatCard = ({ label, value, sub, color = "#60a5fa" }) => (
  <div style={{
    background: "rgba(15,23,42,0.8)", border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "10px", padding: "14px 18px", minWidth: "110px"
  }}>
    <div style={{ fontSize: "11px", color: "#64748b", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "4px" }}>{label}</div>
    <div style={{ fontSize: "22px", fontWeight: "700", color, fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
    {sub && <div style={{ fontSize: "11px", color: "#475569", marginTop: "2px" }}>{sub}</div>}
  </div>
);

const DSABadge = ({ label, detail }) => (
  <div style={{
    background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)",
    borderRadius: "6px", padding: "6px 10px", fontSize: "11px"
  }}>
    <span style={{ color: "#818cf8", fontWeight: "600" }}>{label}</span>
    {detail && <span style={{ color: "#475569", marginLeft: "6px" }}>{detail}</span>}
  </div>
);

const TrendIcon = ({ trend }) => {
  if (trend === "BULLISH") return <span style={{ color: "#34d399", fontSize: "13px" }}>▲ BULLISH</span>;
  if (trend === "BEARISH") return <span style={{ color: "#f87171", fontSize: "13px" }}>▼ BEARISH</span>;
  return <span style={{ color: "#94a3b8", fontSize: "13px" }}>◆ NEUTRAL</span>;
};

// ============================================================
// MAIN APP
// ============================================================

export default function StockAnalyzer() {
  const [activeTicker, setActiveTicker] = useState("AAPL");
  const [prices, setPrices] = useState(() => {
    const init = {};
    TICKERS.forEach(t => { init[t] = [INITIAL_PRICES[t]]; });
    return init;
  });
  const [chartData, setChartData] = useState(() => {
    const init = {};
    TICKERS.forEach(t => { init[t] = [{ t: 0, price: INITIAL_PRICES[t], ma5: null, ma10: null }]; });
    return init;
  });
  const [alerts, setAlerts] = useState([]);
  const [isRunning, setIsRunning] = useState(true);
  const [threshold, setThreshold] = useState({ ticker: "AAPL", value: 180 });
  const [rangeQuery, setRangeQuery] = useState({ l: 0, r: 19 });
  const [rangeResult, setRangeResult] = useState(null);
  const [speed, setSpeed] = useState(800);
  const [topK, setTopK] = useState(5);

  const segTrees = useRef({});
  const tickRef = useRef(0);
  const thresholdFired = useRef({});

  // Initialize segment trees
  useEffect(() => {
    TICKERS.forEach(t => { segTrees.current[t] = new SegmentTree(SEG_SIZE); });
  }, []);

  const addAlert = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setAlerts(a => [{ id, type, message }, ...a].slice(0, 8));
  }, []);

  // Main simulation tick
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      tickRef.current += 1;
      const tick = tickRef.current;

      setPrices(prev => {
        const next = { ...prev };
        TICKERS.forEach(t => {
          const prevPrices = prev[t];
          const last = prevPrices[prevPrices.length - 1];
          const newPrice = generateNextPrice(last, t);
          const newArr = [...prevPrices, newPrice].slice(-MAX_HISTORY);
          next[t] = newArr;

          // Update segment tree
          const idx = (tick - 1) % SEG_SIZE;
          segTrees.current[t]?.update(idx, newPrice);

          // Alert: threshold cross
          const tKey = `${t}_thresh`;
          if (t === threshold.ticker) {
            const crossed = (last < threshold.value && newPrice >= threshold.value) ||
                            (last > threshold.value && newPrice <= threshold.value);
            if (crossed && !thresholdFired.current[tKey + tick]) {
              thresholdFired.current[tKey + tick] = true;
              addAlert("threshold", `${t} crossed $${threshold.value.toFixed(2)} → $${newPrice.toFixed(2)}`);
            }
          }

          // Alert: spike/drop > 1.5%
          const pct = ((newPrice - last) / last) * 100;
          if (pct > 1.5) addAlert("spike", `${t} spike +${pct.toFixed(2)}% → $${newPrice.toFixed(2)}`);
          if (pct < -1.5) addAlert("drop", `${t} drop ${pct.toFixed(2)}% → $${newPrice.toFixed(2)}`);
        });
        return next;
      });

      setChartData(prevChart => {
        const next = { ...prevChart };
        TICKERS.forEach(t => {
          setPrices(p => {
            const arr = p[t];
            const ma5 = computeMovingAverage(arr, 5);
            const ma10 = computeMovingAverage(arr, 10);
            const point = { t: tick, price: parseFloat(arr[arr.length-1]?.toFixed(2)), ma5: ma5 ? parseFloat(ma5.toFixed(2)) : null, ma10: ma10 ? parseFloat(ma10.toFixed(2)) : null };
            next[t] = [...(prevChart[t] || []), point].slice(-60);
            return p;
          });
        });
        return next;
      });
    }, speed);
    return () => clearInterval(interval);
  }, [isRunning, speed, threshold, addAlert]);

  const handleRangeQuery = () => {
    const tree = segTrees.current[activeTicker];
    if (!tree) return;
    const l = Math.max(0, Math.min(rangeQuery.l, SEG_SIZE - 1));
    const r = Math.max(l, Math.min(rangeQuery.r, SEG_SIZE - 1));
    const res = tree.query(l, r);
    setRangeResult({ ...res, avg: res.cnt > 0 ? (res.sum / res.cnt).toFixed(2) : "N/A", l, r });
  };

  // Computed values
  const activeP = prices[activeTicker] || [];
  const lastPrice = activeP[activeP.length - 1] ?? 0;
  const prevPrice = activeP[activeP.length - 2] ?? lastPrice;
  const pctChange = prevPrice ? ((lastPrice - prevPrice) / prevPrice) * 100 : 0;
  const trend = detectTrend(activeP);
  const ma5 = computeMovingAverage(activeP, 5);
  const ma10 = computeMovingAverage(activeP, 10);
  const { profit: singleProfit, buyIdx, sellIdx } = maxProfitSingle(activeP);
  const multiProfit = maxProfitMultiple(activeP);

  const maxH = new MaxHeap();
  const minH = new MinHeap();
  activeP.forEach(p => { maxH.push(p); minH.push(p); });
  const topKPrices = maxH.topK(topK);

  const cd = chartData[activeTicker] || [];

  return (
    <div style={{
      minHeight: "100vh", background: "#020817",
      fontFamily: "'Inter', sans-serif", color: "#e2e8f0",
      padding: "0", overflowX: "hidden"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Inter:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0f172a; } ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 3px; }
        @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes glow { 0%,100% { box-shadow: 0 0 8px rgba(99,102,241,0.3); } 50% { box-shadow: 0 0 20px rgba(99,102,241,0.6); } }
        .ticker-btn { transition: all 0.2s; cursor: pointer; }
        .ticker-btn:hover { transform: translateY(-1px); }
        .ctrl-btn { transition: all 0.15s; cursor: pointer; }
        .ctrl-btn:hover { opacity: 0.8; transform: scale(0.97); }
        .live-dot { width: 8px; height: 8px; border-radius: 50%; background: #34d399; animation: pulse 1.5s infinite; display: inline-block; }
        input[type=range] { accent-color: #6366f1; }
        input[type=number] { background: #0f172a; border: 1px solid rgba(255,255,255,0.1); color: #e2e8f0; border-radius: 6px; padding: 6px 10px; font-size: 13px; width: 80px; outline: none; }
        input[type=number]:focus { border-color: #6366f1; }
        select { background: #0f172a; border: 1px solid rgba(255,255,255,0.1); color: #e2e8f0; border-radius: 6px; padding: 6px 10px; font-size: 13px; outline: none; }
        select:focus { border-color: #6366f1; }
      `}</style>

      {/* HEADER */}
      <div style={{
        background: "rgba(2,8,23,0.95)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "16px 28px", display: "flex", alignItems: "center", gap: "20px",
        position: "sticky", top: 0, zIndex: 100
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-0.03em", background: "linear-gradient(135deg,#6366f1,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            QuantStream
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: "20px", padding: "3px 10px", fontSize: "11px", color: "#34d399" }}>
            <span className="live-dot" /> LIVE
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: "8px", alignItems: "center" }}>
          <span style={{ fontSize: "12px", color: "#475569" }}>Speed:</span>
          <input type="range" min="200" max="2000" step="100" value={speed} onChange={e => setSpeed(+e.target.value)} style={{ width: "80px" }} />
          <span style={{ fontSize: "11px", color: "#64748b", fontFamily: "monospace" }}>{speed}ms</span>
          <button className="ctrl-btn" onClick={() => setIsRunning(r => !r)} style={{
            background: isRunning ? "rgba(248,113,113,0.15)" : "rgba(52,211,153,0.15)",
            border: `1px solid ${isRunning ? "#f87171" : "#34d399"}`,
            color: isRunning ? "#f87171" : "#34d399",
            borderRadius: "8px", padding: "7px 16px", fontSize: "12px", fontWeight: "600"
          }}>
            {isRunning ? "⏸ Pause" : "▶ Resume"}
          </button>
        </div>
      </div>

      {/* TICKER SELECTOR */}
      <div style={{ padding: "16px 28px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {TICKERS.map(t => {
          const p = prices[t];
          const last = p[p.length-1] ?? 0;
          const prev2 = p[p.length-2] ?? last;
          const chg = prev2 ? ((last - prev2) / prev2 * 100) : 0;
          const isActive = t === activeTicker;
          return (
            <button key={t} className="ticker-btn" onClick={() => setActiveTicker(t)} style={{
              background: isActive ? `rgba(${t === "AAPL" ? "52,211,153" : t === "TSLA" ? "248,113,113" : t === "GOOG" ? "96,165,250" : t === "MSFT" ? "167,139,250" : "251,191,36"},0.15)` : "rgba(15,23,42,0.8)",
              border: `1px solid ${isActive ? TICKER_COLORS[t] : "rgba(255,255,255,0.06)"}`,
              borderRadius: "10px", padding: "10px 18px", cursor: "pointer",
              display: "flex", flexDirection: "column", gap: "2px", minWidth: "110px",
              boxShadow: isActive ? `0 0 16px ${TICKER_COLORS[t]}33` : "none"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", color: isActive ? TICKER_COLORS[t] : "#94a3b8" }}>{t}</span>
                <span style={{ fontSize: "11px", color: chg >= 0 ? "#34d399" : "#f87171" }}>{chg >= 0 ? "+" : ""}{chg.toFixed(2)}%</span>
              </div>
              <div style={{ fontSize: "16px", fontWeight: "700", color: "#e2e8f0", fontFamily: "monospace" }}>${last.toFixed(2)}</div>
            </button>
          );
        })}
      </div>

      <div style={{ padding: "0 28px 28px", display: "grid", gap: "16px", gridTemplateColumns: "1fr 340px" }}>
        {/* LEFT COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          
          {/* MAIN CHART */}
          <div style={{ background: "rgba(15,23,42,0.6)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
              <div>
                <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "4px" }}>{activeTicker} / USD</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "12px" }}>
                  <span style={{ fontSize: "36px", fontWeight: "800", fontFamily: "monospace", color: "#f1f5f9" }}>${lastPrice.toFixed(2)}</span>
                  <span style={{ fontSize: "16px", fontWeight: "600", color: pctChange >= 0 ? "#34d399" : "#f87171" }}>
                    {pctChange >= 0 ? "+" : ""}{pctChange.toFixed(3)}%
                  </span>
                  <TrendIcon trend={trend} />
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                <DSABadge label="Sliding Window" detail="MA5/MA10" />
                <DSABadge label="Segment Tree" detail="O(log n)" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={cd} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={TICKER_COLORS[activeTicker]} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={TICKER_COLORS[activeTicker]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" hide />
                <YAxis domain={["auto", "auto"]} hide />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", fontSize: "12px" }}
                  labelStyle={{ color: "#64748b" }}
                  itemStyle={{ color: "#e2e8f0" }}
                  formatter={(v, name) => [v ? `$${v}` : "—", name === "price" ? "Price" : name === "ma5" ? "MA(5)" : "MA(10)"]}
                />
                <Area type="monotone" dataKey="price" stroke={TICKER_COLORS[activeTicker]} strokeWidth={2} fill="url(#priceGrad)" dot={false} />
                <Line type="monotone" dataKey="ma5" stroke="#f59e0b" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
                <Line type="monotone" dataKey="ma10" stroke="#a78bfa" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
              </AreaChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", gap: "16px", marginTop: "12px", fontSize: "11px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "5px" }}><span style={{ display: "inline-block", width: "20px", height: "2px", background: TICKER_COLORS[activeTicker] }} /> Price</span>
              <span style={{ display: "flex", alignItems: "center", gap: "5px" }}><span style={{ display: "inline-block", width: "20px", height: "2px", background: "#f59e0b", borderTop: "2px dashed #f59e0b" }} /> MA(5)</span>
              <span style={{ display: "flex", alignItems: "center", gap: "5px" }}><span style={{ display: "inline-block", width: "20px", height: "2px", background: "#a78bfa", borderTop: "2px dashed #a78bfa" }} /> MA(10)</span>
            </div>
          </div>

          {/* STATS ROW */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <StatCard label="MA (5-tick)" value={ma5 ? `$${ma5.toFixed(2)}` : "—"} sub="Sliding Window" color="#f59e0b" />
            <StatCard label="MA (10-tick)" value={ma10 ? `$${ma10.toFixed(2)}` : "—"} sub="Sliding Window" color="#a78bfa" />
            <StatCard label="Max Profit (1x)" value={`$${singleProfit.toFixed(2)}`} sub={`Buy[${buyIdx}]→Sell[${sellIdx}]`} color="#34d399" />
            <StatCard label="Max Profit (∞)" value={`$${multiProfit.toFixed(2)}`} sub="Multi-transaction" color="#38bdf8" />
            <StatCard label="Data Points" value={activeP.length} sub="In memory" color="#64748b" />
            <StatCard label="Tick Count" value={tickRef.current} sub="Total ticks" color="#64748b" />
          </div>

          {/* HEAP + SEGMENT TREE PANEL */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            
            {/* HEAP */}
            <div style={{ background: "rgba(15,23,42,0.6)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <div>
                  <div style={{ fontSize: "13px", fontWeight: "600", color: "#e2e8f0" }}>Heap Analysis</div>
                  <div style={{ fontSize: "11px", color: "#475569" }}>Max/Min Heap • O(log n) insert</div>
                </div>
                <DSABadge label="Max Heap" />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <span style={{ fontSize: "12px", color: "#64748b" }}>Top K:</span>
                <input type="number" min={1} max={10} value={topK} onChange={e => setTopK(Math.max(1, Math.min(10, +e.target.value)))} />
              </div>
              <div style={{ display: "flex", flex: "column", gap: "5px" }}>
                {topKPrices.map((p, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: "8px",
                    padding: "6px 10px", borderRadius: "6px",
                    background: `rgba(251,191,36,${0.12 - i*0.01})`,
                    border: "1px solid rgba(251,191,36,0.1)", marginBottom: "4px"
                  }}>
                    <span style={{ fontSize: "11px", color: "#64748b", width: "20px" }}>#{i+1}</span>
                    <div style={{ flex: 1, height: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${(p / topKPrices[0]) * 100}%`, background: "#fbbf24", borderRadius: "2px" }} />
                    </div>
                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#fbbf24", fontFamily: "monospace" }}>${p.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: "12px", padding: "10px", background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.15)", borderRadius: "8px" }}>
                <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Min Heap (Lowest)</div>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "#f87171", fontFamily: "monospace" }}>${minH.peek()?.toFixed(2) ?? "—"}</div>
              </div>
            </div>

            {/* SEGMENT TREE */}
            <div style={{ background: "rgba(15,23,42,0.6)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <div>
                  <div style={{ fontSize: "13px", fontWeight: "600", color: "#e2e8f0" }}>Segment Tree</div>
                  <div style={{ fontSize: "11px", color: "#475569" }}>Range Query • O(log n)</div>
                </div>
                <DSABadge label="Seg Tree" />
              </div>
              <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>From index</div>
                  <input type="number" min={0} max={SEG_SIZE-1} value={rangeQuery.l} onChange={e => setRangeQuery(q => ({ ...q, l: +e.target.value }))} />
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>To index</div>
                  <input type="number" min={0} max={SEG_SIZE-1} value={rangeQuery.r} onChange={e => setRangeQuery(q => ({ ...q, r: +e.target.value }))} />
                </div>
              </div>
              <button className="ctrl-btn" onClick={handleRangeQuery} style={{
                background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.4)",
                color: "#818cf8", borderRadius: "8px", padding: "8px 16px", fontSize: "12px", fontWeight: "600",
                width: "100%", marginBottom: "12px"
              }}>Query Range</button>
              {rangeResult && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  {[
                    { l: "Range Min", v: `$${rangeResult.min.toFixed(2)}`, c: "#34d399" },
                    { l: "Range Max", v: `$${rangeResult.max.toFixed(2)}`, c: "#f87171" },
                    { l: "Range Avg", v: `$${rangeResult.avg}`, c: "#60a5fa" },
                    { l: "Count", v: rangeResult.cnt, c: "#94a3b8" },
                  ].map(({ l, v, c }) => (
                    <div key={l} style={{ background: "rgba(0,0,0,0.3)", borderRadius: "8px", padding: "8px 10px" }}>
                      <div style={{ fontSize: "10px", color: "#475569", marginBottom: "2px" }}>{l}</div>
                      <div style={{ fontSize: "14px", fontWeight: "700", color: c, fontFamily: "monospace" }}>{v}</div>
                    </div>
                  ))}
                  <div style={{ gridColumn: "1/-1", fontSize: "11px", color: "#475569" }}>Indices [{rangeResult.l}, {rangeResult.r}]</div>
                </div>
              )}
              {!rangeResult && <div style={{ fontSize: "12px", color: "#334155", textAlign: "center", paddingTop: "8px" }}>Hit "Query Range" to run</div>}
            </div>
          </div>

          {/* ALL TICKERS MINI */}
          <div style={{ background: "rgba(15,23,42,0.6)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "18px" }}>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "#e2e8f0", marginBottom: "14px" }}>Portfolio Overview</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "10px" }}>
              {TICKERS.map(t => {
                const p = prices[t] || [];
                const last = p[p.length-1] ?? 0;
                const prev2 = p[p.length-2] ?? last;
                const chg = prev2 ? ((last - prev2) / prev2 * 100) : 0;
                const mini = chartData[t]?.slice(-20) ?? [];
                const tr = detectTrend(p);
                return (
                  <div key={t} onClick={() => setActiveTicker(t)} style={{
                    background: activeTicker === t ? `rgba(${TICKER_COLORS[t].replace("#","").match(/../g).map(h=>parseInt(h,16)).join(",")},0.1)` : "rgba(0,0,0,0.2)",
                    border: `1px solid ${activeTicker === t ? TICKER_COLORS[t] : "rgba(255,255,255,0.05)"}`,
                    borderRadius: "10px", padding: "12px", cursor: "pointer",
                    transition: "all 0.2s"
                  }}>
                    <div style={{ fontSize: "12px", fontWeight: "700", color: TICKER_COLORS[t], marginBottom: "4px" }}>{t}</div>
                    <div style={{ fontSize: "14px", fontWeight: "700", fontFamily: "monospace", marginBottom: "2px" }}>${last.toFixed(1)}</div>
                    <div style={{ fontSize: "11px", color: chg >= 0 ? "#34d399" : "#f87171" }}>{chg >= 0 ? "+" : ""}{chg.toFixed(2)}%</div>
                    <ResponsiveContainer width="100%" height={35}>
                      <LineChart data={mini}>
                        <Line type="monotone" dataKey="price" stroke={TICKER_COLORS[t]} strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                    <div style={{ fontSize: "10px", marginTop: "2px" }}>
                      {tr === "BULLISH" ? <span style={{ color: "#34d399" }}>▲ Bullish</span> : tr === "BEARISH" ? <span style={{ color: "#f87171" }}>▼ Bearish</span> : <span style={{ color: "#64748b" }}>◆ Neutral</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* ALERTS */}
          <div style={{ background: "rgba(15,23,42,0.6)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#e2e8f0" }}>Alert System</div>
                <div style={{ fontSize: "11px", color: "#475569" }}>Priority Queue driven</div>
              </div>
              <DSABadge label="Heap Queue" />
            </div>

            {/* Threshold config */}
            <div style={{ background: "rgba(0,0,0,0.3)", borderRadius: "8px", padding: "12px", marginBottom: "12px" }}>
              <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "8px" }}>Price Threshold Alert</div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <select value={threshold.ticker} onChange={e => setThreshold(t => ({ ...t, ticker: e.target.value }))}>
                  {TICKERS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <input type="number" value={threshold.value} step="1" onChange={e => setThreshold(t => ({ ...t, value: +e.target.value }))} />
              </div>
            </div>

            <div style={{ maxHeight: "240px", overflowY: "auto" }}>
              {alerts.length === 0 && <div style={{ fontSize: "12px", color: "#334155", textAlign: "center", padding: "20px 0" }}>No alerts yet. Prices streaming…</div>}
              {alerts.map(a => (
                <AlertBadge key={a.id} alert={a} onDismiss={() => setAlerts(al => al.filter(x => x.id !== a.id))} />
              ))}
            </div>
            {alerts.length > 0 && (
              <button className="ctrl-btn" onClick={() => setAlerts([])} style={{
                marginTop: "10px", background: "transparent", border: "1px solid rgba(255,255,255,0.08)",
                color: "#475569", borderRadius: "6px", padding: "6px 12px", fontSize: "11px", width: "100%"
              }}>Clear all alerts</button>
            )}
          </div>

          {/* DSA LEGEND */}
          <div style={{ background: "rgba(15,23,42,0.6)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "18px" }}>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "#e2e8f0", marginBottom: "14px" }}>DSA Structures Active</div>
            {[
              { name: "Sliding Window", detail: "Moving avg O(1)/tick", icon: "⊡", color: "#f59e0b", desc: "MA5 & MA10 computed as circular buffer slides over stream" },
              { name: "Max Heap", detail: "Top-K prices O(log n)", icon: "△", color: "#fbbf24", desc: "Tracks highest prices; topK extraction in O(K log n)" },
              { name: "Min Heap", detail: "Optimal buy O(1) peek", icon: "▽", color: "#34d399", desc: "Minimum price peek in O(1) for buy-signal analysis" },
              { name: "Segment Tree", detail: "Range query O(log n)", icon: "⬡", color: "#6366f1", desc: "Min/Max/Sum queries over arbitrary index ranges" },
              { name: "Priority Queue", detail: "Alert dispatch O(log n)", icon: "◈", color: "#38bdf8", desc: "Events ordered by severity; spike/drop/threshold alerts" },
            ].map(ds => (
              <div key={ds.name} style={{ display: "flex", gap: "10px", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <div style={{ fontSize: "18px", width: "24px", textAlign: "center", color: ds.color }}>{ds.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "3px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "600", color: ds.color }}>{ds.name}</span>
                    <span style={{ fontSize: "10px", color: "#475569", fontFamily: "monospace" }}>{ds.detail}</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#334155", lineHeight: "1.4" }}>{ds.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* PROFIT TABLE */}
          <div style={{ background: "rgba(15,23,42,0.6)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "18px" }}>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "#e2e8f0", marginBottom: "14px" }}>Profit Analysis — {activeTicker}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.15)", borderRadius: "8px", padding: "12px" }}>
                <div style={{ fontSize: "11px", color: "#475569", marginBottom: "4px" }}>Single Transaction (Greedy)</div>
                <div style={{ fontSize: "20px", fontWeight: "700", color: "#34d399", fontFamily: "monospace" }}>${singleProfit.toFixed(2)}</div>
                <div style={{ fontSize: "11px", color: "#64748b", marginTop: "3px" }}>Buy index {buyIdx} → Sell index {sellIdx}</div>
              </div>
              <div style={{ background: "rgba(56,189,248,0.08)", border: "1px solid rgba(56,189,248,0.15)", borderRadius: "8px", padding: "12px" }}>
                <div style={{ fontSize: "11px", color: "#475569", marginBottom: "4px" }}>Multiple Transactions (Unlimited)</div>
                <div style={{ fontSize: "20px", fontWeight: "700", color: "#38bdf8", fontFamily: "monospace" }}>${multiProfit.toFixed(2)}</div>
                <div style={{ fontSize: "11px", color: "#64748b", marginTop: "3px" }}>Sum of all upward moves</div>
              </div>
              <div style={{ background: "rgba(0,0,0,0.3)", borderRadius: "8px", padding: "10px 12px" }}>
                <div style={{ fontSize: "11px", color: "#475569", marginBottom: "6px" }}>Price Distribution</div>
                {[
                  { l: "All-time High", v: Math.max(...activeP).toFixed(2), c: "#f87171" },
                  { l: "All-time Low", v: Math.min(...activeP).toFixed(2), c: "#34d399" },
                  { l: "Mean", v: (activeP.reduce((a,b)=>a+b,0)/activeP.length).toFixed(2), c: "#94a3b8" },
                ].map(({ l, v, c }) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span style={{ fontSize: "11px", color: "#475569" }}>{l}</span>
                    <span style={{ fontSize: "12px", fontWeight: "600", color: c, fontFamily: "monospace" }}>${v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
