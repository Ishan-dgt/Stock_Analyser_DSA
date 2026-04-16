# QuantStream — Real-time Stock Analyzer

A live stock market simulator with **Data Structures & Algorithms** powering every feature under the hood. Built with **React** and **Recharts**.

---

## 🚀 Features

| Feature | DSA Used | Complexity |
|---|---|---|
| Moving Average (MA5 / MA10) | Sliding Window | O(1) per tick |
| Top-K Highest Prices | Max Heap | O(K log n) |
| Optimal Buy Price Lookup | Min Heap | O(1) peek |
| Range Min / Max / Avg Query | Segment Tree | O(log n) |
| Price Spike / Drop Alerts | Priority Queue (Heap) | O(log n) insert |
| Single-transaction Max Profit | Greedy (Kadane variant) | O(n) |
| Multi-transaction Max Profit | Greedy | O(n) |
| Trend Detection | Sliding Window | O(w) |

---

## 📊 Tickers Simulated

`AAPL` · `TSLA` · `GOOG` · `MSFT` · `NVDA`

Each ticker has its own configured volatility and streams live price ticks at configurable speed (200ms – 2000ms).

---

## 🛠️ Tech Stack

- **React 18** — UI & state management
- **Recharts** — Area chart & sparklines
- **Pure JS DSA** — All data structures implemented from scratch (no external lib)

---

## ⚡ Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
quantstream/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   └── StockAnalyzer.jsx   ← Main component + all DSA logic
│   ├── App.jsx
│   └── index.jsx
├── .gitignore
├── package.json
└── README.md
```

---

## 📐 DSA Implementation Details

### Min / Max Heap
Custom binary heap implementations with `push`, `pop`, `peek`, and `topK` operations. The **MaxHeap** drives the Top-K price display; the **MinHeap** exposes the all-time lowest price in O(1).

### Segment Tree
A range query tree built over the rolling 120-tick price history. Supports simultaneous `min`, `max`, `sum`, and `count` queries over any index range in **O(log n)**.

### Sliding Window
Moving averages (MA5, MA10) are computed each tick by slicing the last *w* prices — effectively a sliding window over the stream.

### Priority Queue (Alert System)
Price threshold crossings, spikes (>+1.5%), and drops (<-1.5%) are inserted into an alert queue ordered by recency. Backed by the same heap structure.

---

## 👤 Author

**Ishan Dasgupta**  
BCA Graduate · Data Analytics · Kolkata, India  
[Portfolio](https://ishandasgupta.dev) · [LinkedIn](https://linkedin.com/in/ishandasgupta)

---

## 📄 License

MIT
