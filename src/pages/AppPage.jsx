import { useState, useRef, useCallback, useEffect } from "react";

// ============================================
// NEURAL NETWORK ENGINE (Pure JS)
// ============================================
function randn() {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}
function relu(x) {
  return Math.max(0, x);
}
function reluDeriv(x) {
  return x > 0 ? 1 : 0;
}
function softmax(arr) {
  const max = Math.max(...arr);
  const exps = arr.map((x) => Math.exp(x - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((x) => x / sum);
}

class NeuralNetwork {
  constructor(layerSizes) {
    this.layerSizes = layerSizes;
    this.weights = [];
    this.biases = [];
    this.activations = [];
    this.preActivations = [];
    this.epoch = 0;
    this.sampleIdx = 0;
    this.lossHistory = [];
    this.accHistory = [];
    for (let i = 0; i < layerSizes.length - 1; i++) {
      const fin = layerSizes[i],
        fout = layerSizes[i + 1];
      const scale = Math.sqrt(2.0 / fin);
      const w = [];
      for (let j = 0; j < fout; j++) {
        const row = [];
        for (let k = 0; k < fin; k++) row.push(randn() * scale);
        w.push(row);
      }
      this.weights.push(w);
      this.biases.push(new Array(fout).fill(0));
    }
  }
  forward(input) {
    this.activations = [input.slice()];
    this.preActivations = [];
    let cur = input.slice();
    for (let l = 0; l < this.weights.length; l++) {
      const w = this.weights[l],
        b = this.biases[l],
        z = [];
      for (let j = 0; j < w.length; j++) {
        let s = b[j];
        for (let k = 0; k < cur.length; k++) s += w[j][k] * cur[k];
        z.push(s);
      }
      this.preActivations.push(z);
      cur = l < this.weights.length - 1 ? z.map(relu) : softmax(z);
      this.activations.push(cur);
    }
    return cur;
  }
  backward(target, lr) {
    const L = this.weights.length;
    const deltas = new Array(L);
    const output = this.activations[L];
    deltas[L - 1] = output.map((o, i) => o - target[i]);
    for (let l = L - 2; l >= 0; l--) {
      const nd = deltas[l + 1],
        nw = this.weights[l + 1];
      deltas[l] = [];
      for (let j = 0; j < this.weights[l].length; j++) {
        let s = 0;
        for (let k = 0; k < nd.length; k++) s += nw[k][j] * nd[k];
        deltas[l].push(s * reluDeriv(this.preActivations[l][j]));
      }
    }
    for (let l = 0; l < L; l++) {
      const act = this.activations[l];
      for (let j = 0; j < this.weights[l].length; j++) {
        for (let k = 0; k < this.weights[l][j].length; k++)
          this.weights[l][j][k] -= lr * deltas[l][j] * act[k];
        this.biases[l][j] -= lr * deltas[l][j];
      }
    }
    let loss = 0;
    for (let i = 0; i < target.length; i++)
      if (target[i] === 1) loss -= Math.log(Math.max(output[i], 1e-10));
    return loss;
  }
}

// --- Dataset (binary-like, matching 8x8 grid drawing) ---
function generateDigitsDataset(count = 50) {
  const templates = [
    [
      [0, 0, 5, 13, 9, 1, 0, 0],
      [0, 0, 13, 15, 10, 15, 5, 0],
      [0, 3, 15, 2, 0, 11, 8, 0],
      [0, 4, 12, 0, 0, 8, 8, 0],
      [0, 5, 8, 0, 0, 9, 8, 0],
      [0, 4, 11, 0, 1, 12, 7, 0],
      [0, 2, 14, 5, 10, 12, 0, 0],
      [0, 0, 6, 13, 10, 0, 0, 0],
    ],
    [
      [0, 0, 0, 12, 4, 0, 0, 0],
      [0, 0, 3, 16, 12, 0, 0, 0],
      [0, 0, 1, 16, 12, 0, 0, 0],
      [0, 0, 0, 13, 12, 0, 0, 0],
      [0, 0, 0, 13, 11, 0, 0, 0],
      [0, 0, 0, 16, 10, 0, 0, 0],
      [0, 0, 0, 16, 12, 0, 0, 0],
      [0, 0, 0, 11, 8, 0, 0, 0],
    ],
    [
      [0, 0, 0, 4, 15, 12, 0, 0],
      [0, 0, 3, 16, 15, 14, 0, 0],
      [0, 0, 8, 13, 8, 16, 0, 0],
      [0, 0, 1, 6, 15, 11, 0, 0],
      [0, 1, 8, 13, 15, 1, 0, 0],
      [0, 9, 16, 16, 5, 0, 0, 0],
      [0, 3, 13, 16, 16, 11, 5, 0],
      [0, 0, 0, 3, 11, 16, 9, 0],
    ],
    [
      [0, 0, 7, 15, 13, 1, 0, 0],
      [0, 0, 12, 15, 16, 7, 0, 0],
      [0, 0, 0, 3, 16, 7, 0, 0],
      [0, 0, 0, 8, 16, 3, 0, 0],
      [0, 0, 5, 14, 16, 5, 0, 0],
      [0, 0, 0, 0, 13, 12, 0, 0],
      [0, 0, 3, 9, 16, 9, 0, 0],
      [0, 0, 7, 15, 12, 1, 0, 0],
    ],
    [
      [0, 0, 0, 1, 11, 0, 0, 0],
      [0, 0, 0, 7, 8, 0, 0, 0],
      [0, 0, 1, 13, 6, 2, 2, 0],
      [0, 0, 7, 15, 0, 9, 8, 0],
      [0, 5, 16, 10, 0, 16, 6, 0],
      [0, 4, 15, 16, 13, 16, 1, 0],
      [0, 0, 0, 3, 15, 10, 0, 0],
      [0, 0, 0, 2, 16, 4, 0, 0],
    ],
    [
      [0, 0, 12, 10, 0, 0, 0, 0],
      [0, 0, 14, 16, 16, 14, 0, 0],
      [0, 0, 13, 16, 15, 10, 1, 0],
      [0, 0, 11, 16, 16, 7, 0, 0],
      [0, 0, 0, 4, 7, 16, 7, 0],
      [0, 0, 0, 0, 4, 16, 9, 0],
      [0, 0, 5, 4, 12, 16, 4, 0],
      [0, 0, 9, 16, 16, 10, 0, 0],
    ],
    [
      [0, 0, 0, 12, 13, 0, 0, 0],
      [0, 0, 5, 16, 8, 0, 0, 0],
      [0, 0, 13, 16, 3, 0, 0, 0],
      [0, 0, 14, 13, 0, 0, 0, 0],
      [0, 0, 15, 12, 7, 2, 0, 0],
      [0, 0, 13, 16, 13, 16, 3, 0],
      [0, 0, 7, 16, 11, 15, 8, 0],
      [0, 0, 1, 9, 16, 13, 0, 0],
    ],
    [
      [0, 0, 7, 8, 13, 16, 15, 1],
      [0, 0, 7, 7, 4, 11, 12, 0],
      [0, 0, 0, 0, 8, 13, 1, 0],
      [0, 4, 8, 8, 15, 15, 6, 0],
      [0, 2, 11, 15, 15, 4, 0, 0],
      [0, 0, 0, 16, 5, 0, 0, 0],
      [0, 0, 9, 15, 1, 0, 0, 0],
      [0, 0, 13, 5, 0, 0, 0, 0],
    ],
    [
      [0, 0, 9, 14, 8, 1, 0, 0],
      [0, 0, 12, 14, 14, 12, 0, 0],
      [0, 0, 9, 10, 0, 15, 4, 0],
      [0, 0, 3, 16, 12, 14, 2, 0],
      [0, 0, 4, 16, 16, 2, 0, 0],
      [0, 3, 16, 8, 10, 13, 2, 0],
      [0, 1, 15, 1, 3, 16, 8, 0],
      [0, 0, 11, 16, 15, 11, 1, 0],
    ],
    [
      [0, 0, 11, 12, 0, 0, 0, 0],
      [0, 2, 16, 16, 16, 13, 0, 0],
      [0, 3, 16, 12, 10, 14, 0, 0],
      [0, 1, 16, 1, 12, 15, 0, 0],
      [0, 0, 13, 16, 9, 15, 2, 0],
      [0, 0, 0, 3, 0, 9, 11, 0],
      [0, 0, 0, 0, 9, 15, 4, 0],
      [0, 0, 9, 12, 13, 3, 0, 0],
    ],
  ];
  const data = [];
  for (let digit = 0; digit < 10; digit++) {
    for (let v = 0; v < count; v++) {
      const flat = [];
      for (let r = 0; r < 8; r++)
        for (let c = 0; c < 8; c++) {
          const raw = templates[digit][r][c] / 16;
          // Match drawing grid: strong → 1, edge → 0.4, off → 0
          let val;
          if (raw > 0.5) val = 1.0;
          else if (raw > 0.15) val = 0.4;
          else val = 0;
          // Small noise for variation
          val += (Math.random() - 0.5) * 0.15;
          flat.push(Math.max(0, Math.min(1, val)));
        }
      const label = new Array(10).fill(0);
      label[digit] = 1;
      data.push({ input: flat, label, digit });
    }
  }
  for (let i = data.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [data[i], data[j]] = [data[j], data[i]];
  }
  return data;
}

// ============================================
// NETWORK VISUALIZATION
// ============================================
function NetworkViz({ nn, width = 560, height = 190 }) {
  if (!nn) return null;
  const disp = nn.layerSizes.map((s) => Math.min(s, 10));
  const layers = nn.layerSizes;
  const px = 55,
    py = 16;
  const ls = (width - px * 2) / (layers.length - 1);
  const nodes = [];
  for (let l = 0; l < layers.length; l++) {
    const cnt = disp[l],
      x = px + l * ls;
    const th = height - py * 2 - 14;
    const sp = cnt > 1 ? th / (cnt - 1) : 0;
    const sy = cnt > 1 ? py : height / 2;
    for (let n = 0; n < cnt; n++) {
      let a = 0;
      if (nn.activations?.[l]) {
        const ri = Math.floor((n / cnt) * nn.activations[l].length);
        a = nn.activations[l][ri] || 0;
      }
      nodes.push({ l, n, x, y: sy + n * sp, a });
    }
  }
  const conns = [];
  for (let l = 0; l < layers.length - 1; l++) {
    const sc = disp[l],
      dc = disp[l + 1];
    for (let s = 0; s < sc; s++)
      for (let d = 0; d < dc; d++) {
        const rs = Math.floor((s / sc) * layers[l]);
        const rd = Math.floor((d / dc) * layers[l + 1]);
        let w = nn.weights[l]?.[rd]?.[rs] || 0;
        const sn = nodes.find((n) => n.l === l && n.n === s);
        const dn = nodes.find((n) => n.l === l + 1 && n.n === d);
        if (sn && dn) conns.push({ x1: sn.x, y1: sn.y, x2: dn.x, y2: dn.y, w });
      }
  }
  const mw = Math.max(...conns.map((c) => Math.abs(c.w)), 0.01);
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      {conns.map((c, i) => {
        const n = Math.abs(c.w) / mw;
        return (
          <line
            key={i}
            x1={c.x1}
            y1={c.y1}
            x2={c.x2}
            y2={c.y2}
            stroke={
              c.w > 0
                ? `rgba(0,255,170,${n * 0.5})`
                : `rgba(255,68,68,${n * 0.5})`
            }
            strokeWidth={Math.max(0.3, n * 2.5)}
          />
        );
      })}
      {nodes.map((n, i) => {
        const a = Math.min(1, Math.max(0, n.a));
        return (
          <g key={i}>
            <circle
              cx={n.x}
              cy={n.y}
              r={5}
              fill={`rgba(0,255,170,${0.1 + a * 0.9})`}
              stroke="#00ffaa"
              strokeWidth={0.5}
              strokeOpacity={0.3}
            />
            {a > 0.3 && (
              <circle
                cx={n.x}
                cy={n.y}
                r={5 + a * 4}
                fill="none"
                stroke="#00ffaa"
                strokeWidth={0.3}
                strokeOpacity={a * 0.3}
              />
            )}
          </g>
        );
      })}
      {layers.map((sz, l) => (
        <text
          key={l}
          x={px + l * ls}
          y={height - 2}
          textAnchor="middle"
          fill="#444"
          fontSize="8"
          fontFamily="inherit"
        >
          {l === 0
            ? `in[${sz}]`
            : l === layers.length - 1
              ? `out[${sz}]`
              : `h${l}[${sz}]`}
        </text>
      ))}
    </svg>
  );
}

// ============================================
// DRAW PAD - Direct 8x8 grid
// ============================================
function DrawPad({ nn, onPredict }) {
  const [grid, setGrid] = useState(() => new Array(64).fill(0));
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawMode, setDrawMode] = useState(1); // 1 = draw, 0 = erase
  const [result, setResult] = useState(null);

  const cellSize = 28;

  const handleCell = (idx) => {
    setGrid((prev) => {
      const next = [...prev];
      next[idx] = drawMode;
      // Also lightly fill neighbors for smoother strokes
      const row = Math.floor(idx / 8),
        col = idx % 8;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = row + dr,
            nc = col + dc;
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const ni = nr * 8 + nc;
            if (drawMode === 1) next[ni] = Math.max(next[ni], 0.4);
            else next[ni] = 0;
          }
        }
      return next;
    });
  };

  const handleMouseDown = (idx) => {
    setIsDrawing(true);
    handleCell(idx);
  };
  const handleMouseEnter = (idx) => {
    if (isDrawing) handleCell(idx);
  };
  const handleMouseUp = () => setIsDrawing(false);

  const clear = () => {
    setGrid(new Array(64).fill(0));
    setResult(null);
  };

  const predict = () => {
    if (!nn?.epoch) return;
    const probs = nn.forward(grid);
    const pred = probs.indexOf(Math.max(...probs));
    const res = {
      predicted: pred,
      confidence: (Math.max(...probs) * 100).toFixed(1),
      probs,
      input: grid,
    };
    setResult(res);
    if (onPredict) onPredict(res);
  };

  useEffect(() => {
    const up = () => setIsDrawing(false);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchend", up);
    };
  }, []);

  return (
    <div
      style={{
        display: "flex",
        gap: 24,
        alignItems: "flex-start",
        padding: "8px 0",
      }}
    >
      <div>
        <div
          style={{
            fontSize: 9,
            color: "#333",
            textTransform: "uppercase",
            letterSpacing: 2,
            marginBottom: 6,
          }}
        >
          Draw on 8×8 grid
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(8, ${cellSize}px)`,
            gap: 1,
            userSelect: "none",
            cursor: "crosshair",
          }}
          onMouseLeave={() => setIsDrawing(false)}
        >
          {grid.map((v, i) => (
            <div
              key={i}
              onMouseDown={(e) => {
                e.preventDefault();
                handleMouseDown(i);
              }}
              onMouseEnter={() => handleMouseEnter(i)}
              onTouchStart={(e) => {
                e.preventDefault();
                handleMouseDown(i);
              }}
              style={{
                width: cellSize,
                height: cellSize,
                background: v > 0 ? `rgba(255,255,255,${v})` : "#111",
                borderRadius: 2,
                transition: "background 0.05s",
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
          <button
            onClick={predict}
            style={{
              flex: 1,
              background: "#00ffaa",
              border: "none",
              borderRadius: 3,
              color: "#0c0c0c",
              padding: "6px 12px",
              fontFamily: "inherit",
              fontSize: 10,
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            predict
          </button>
          <button
            onClick={clear}
            style={{
              flex: 1,
              background: "#1a1a1a",
              border: "1px solid #222",
              borderRadius: 3,
              color: "#666",
              padding: "6px 12px",
              fontFamily: "inherit",
              fontSize: 10,
              cursor: "pointer",
            }}
          >
            clear
          </button>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
          <button
            onClick={() => setDrawMode(1)}
            style={{
              flex: 1,
              background: drawMode === 1 ? "#222" : "#1a1a1a",
              border: "1px solid #222",
              borderRadius: 3,
              color: drawMode === 1 ? "#00ffaa" : "#444",
              padding: "4px 8px",
              fontFamily: "inherit",
              fontSize: 9,
              cursor: "pointer",
            }}
          >
            draw
          </button>
          <button
            onClick={() => setDrawMode(0)}
            style={{
              flex: 1,
              background: drawMode === 0 ? "#222" : "#1a1a1a",
              border: "1px solid #222",
              borderRadius: 3,
              color: drawMode === 0 ? "#ff4444" : "#444",
              padding: "4px 8px",
              fontFamily: "inherit",
              fontSize: 9,
              cursor: "pointer",
            }}
          >
            erase
          </button>
        </div>
      </div>
      <div style={{ flex: 1 }}>
        {!nn?.epoch ? (
          <div style={{ color: "#444", fontSize: 11, padding: "20px 0" }}>
            Train the network first.
          </div>
        ) : !result ? (
          <div style={{ color: "#444", fontSize: 11, padding: "20px 0" }}>
            Draw a digit, then click{" "}
            <span style={{ color: "#00ffaa" }}>predict</span>.
          </div>
        ) : (
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  fontSize: 52,
                  fontWeight: 700,
                  color: "#00ffaa",
                  lineHeight: 1,
                }}
              >
                {result.predicted}
              </div>
              <div>
                <div style={{ fontSize: 12, color: "#00ffaa" }}>
                  {result.confidence}%
                </div>
                <div style={{ fontSize: 9, color: "#333" }}>confidence</div>
              </div>
            </div>
            <div
              style={{
                fontSize: 9,
                color: "#333",
                textTransform: "uppercase",
                letterSpacing: 2,
                marginBottom: 4,
              }}
            >
              Output Probabilities
            </div>
            <div style={{ display: "flex", gap: 3 }}>
              {result.probs.map((p, i) => (
                <div key={i} style={{ flex: 1, textAlign: "center" }}>
                  <div
                    style={{
                      height: 50,
                      background: "#111",
                      borderRadius: 2,
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        bottom: 0,
                        width: "100%",
                        height: `${p * 100}%`,
                        background: i === result.predicted ? "#00ffaa" : "#333",
                        borderRadius: 2,
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 9,
                      marginTop: 3,
                      color: i === result.predicted ? "#00ffaa" : "#444",
                      fontWeight: i === result.predicted ? 700 : 400,
                    }}
                  >
                    {i}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// DATA EXPLORER & TESTER
// ============================================
function DataExplorer({ nn, data, onTest }) {
  const [selectedDigit, setSelectedDigit] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [randomSample, setRandomSample] = useState(null);

  // Get examples per digit
  const examplesByDigit = {};
  if (data) {
    for (const s of data) {
      if (!examplesByDigit[s.digit]) examplesByDigit[s.digit] = [];
      if (examplesByDigit[s.digit].length < 5) examplesByDigit[s.digit].push(s);
    }
  }

  const testSample = (sample) => {
    if (!nn?.epoch) return;
    const probs = nn.forward(sample.input);
    const pred = probs.indexOf(Math.max(...probs));
    const res = {
      actual: sample.digit,
      predicted: pred,
      confidence: (Math.max(...probs) * 100).toFixed(1),
      probs,
      pixels: sample.input,
    };
    setTestResult(res);
    setRandomSample(sample);
    if (onTest) onTest(res);
  };

  const testRandomFromDigit = (digit) => {
    if (!data) return;
    const pool = data.filter((s) =>
      digit === null ? true : s.digit === digit,
    );
    const sample = pool[Math.floor(Math.random() * pool.length)];
    testSample(sample);
  };

  const testFullRandom = () => {
    if (!data) return;
    const sample = data[Math.floor(Math.random() * data.length)];
    testSample(sample);
  };

  const MiniGrid = ({ pixels, size = 6, onClick, highlight }) => (
    <div
      onClick={onClick}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(8, ${size}px)`,
        gap: 1,
        cursor: onClick ? "pointer" : "default",
        border: highlight ? "1px solid #00ffaa" : "1px solid transparent",
        borderRadius: 3,
        padding: 2,
      }}
    >
      {pixels.map((p, i) => (
        <div
          key={i}
          style={{
            width: size,
            height: size,
            background: `rgba(0,255,170,${p})`,
            borderRadius: 1,
          }}
        />
      ))}
    </div>
  );

  return (
    <div style={{ padding: "8px 0" }}>
      {/* Training examples grid */}
      <div
        style={{
          fontSize: 9,
          color: "#333",
          textTransform: "uppercase",
          letterSpacing: 2,
          marginBottom: 8,
        }}
      >
        Training Examples (click to test)
      </div>
      <div
        style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
          <div key={digit}>
            <div
              style={{
                fontSize: 11,
                color: "#00ffaa",
                fontWeight: 700,
                marginBottom: 4,
                textAlign: "center",
              }}
            >
              {digit}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {(examplesByDigit[digit] || []).slice(0, 3).map((s, i) => (
                <MiniGrid
                  key={i}
                  pixels={s.input}
                  size={5}
                  onClick={() => testSample(s)}
                  highlight={randomSample === s}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Random test buttons */}
      <div
        style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}
      >
        <button
          onClick={testFullRandom}
          style={{
            background: "#00ffaa",
            border: "none",
            borderRadius: 3,
            color: "#0c0c0c",
            padding: "6px 14px",
            fontFamily: "inherit",
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 700,
          }}
        >
          Random Sample
        </button>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <button
            key={d}
            onClick={() => testRandomFromDigit(d)}
            style={{
              background: "#1a1a1a",
              border: "1px solid #222",
              borderRadius: 3,
              color: "#888",
              padding: "4px 8px",
              fontFamily: "inherit",
              fontSize: 10,
              cursor: "pointer",
              minWidth: 28,
            }}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Test result */}
      {testResult && (
        <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
          {/* Input image */}
          <div>
            <div
              style={{
                fontSize: 9,
                color: "#333",
                textTransform: "uppercase",
                letterSpacing: 2,
                marginBottom: 4,
              }}
            >
              Input
            </div>
            <MiniGrid pixels={testResult.pixels} size={12} />
            <div
              style={{
                fontSize: 10,
                color: "#555",
                marginTop: 4,
                textAlign: "center",
              }}
            >
              label: {testResult.actual}
            </div>
          </div>

          {/* Prediction */}
          <div>
            <div
              style={{
                fontSize: 9,
                color: "#333",
                textTransform: "uppercase",
                letterSpacing: 2,
                marginBottom: 4,
              }}
            >
              Prediction
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 8,
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 700,
                  lineHeight: 1,
                  color:
                    testResult.actual === testResult.predicted
                      ? "#00ffaa"
                      : "#ff4444",
                }}
              >
                {testResult.predicted}
              </div>
              <div>
                <div
                  style={{
                    fontSize: 11,
                    color:
                      testResult.actual === testResult.predicted
                        ? "#00ffaa"
                        : "#ff4444",
                  }}
                >
                  {testResult.confidence}%
                </div>
                <div
                  style={{
                    fontSize: 9,
                    color:
                      testResult.actual === testResult.predicted
                        ? "#00ffaa55"
                        : "#ff444455",
                  }}
                >
                  {testResult.actual === testResult.predicted
                    ? "CORRECT"
                    : "WRONG"}
                </div>
              </div>
            </div>

            {/* Prob bars */}
            <div style={{ display: "flex", gap: 3, width: 220 }}>
              {testResult.probs.map((p, i) => (
                <div key={i} style={{ flex: 1, textAlign: "center" }}>
                  <div
                    style={{
                      height: 40,
                      background: "#111",
                      borderRadius: 2,
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        bottom: 0,
                        width: "100%",
                        height: `${p * 100}%`,
                        background:
                          i === testResult.predicted
                            ? "#00ffaa"
                            : i === testResult.actual
                              ? "#ffaa00"
                              : "#333",
                        borderRadius: 2,
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 8,
                      marginTop: 2,
                      color:
                        i === testResult.predicted
                          ? "#00ffaa"
                          : i === testResult.actual
                            ? "#ffaa00"
                            : "#444",
                      fontWeight: i === testResult.predicted ? 700 : 400,
                    }}
                  >
                    {i}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!nn?.epoch && (
        <div style={{ color: "#444", fontSize: 11, marginTop: 8 }}>
          Train the network first to test predictions.
        </div>
      )}
    </div>
  );
}
export default function NeuralNetTerminal() {
  const nnRef = useRef(null);
  const dataRef = useRef(null);
  const trainingRef = useRef(false);
  const logEndRef = useRef(null);
  const inputRef = useRef(null);

  const [logs, setLogs] = useState([]);
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [status, setStatus] = useState("idle");
  const [tick, setTick] = useState(0);
  const [testResult, setTestResult] = useState(null);
  const [cmdInput, setCmdInput] = useState("");
  const [activeTab, setActiveTab] = useState("network");
  const [currentSample, setCurrentSample] = useState(null);
  const [sampleProgress, setSampleProgress] = useState({
    current: 0,
    total: 0,
  });

  // Settings
  const [lr, setLr] = useState(0.005);
  const [arch, setArch] = useState("64,32,16,10");
  const [speed, setSpeed] = useState(20); // ms per sample
  const [samplesPerDigit, setSamplesPerDigit] = useState(50);
  const [showSettings, setShowSettings] = useState(false);

  const addLog = useCallback((text, type = "info") => {
    const ts = new Date().toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setLogs((prev) => [...prev.slice(-40), { text, type, ts }]);
  }, []);

  const initNetwork = useCallback(
    (archStr, spd) => {
      const sizes = (archStr || arch)
        .split(",")
        .map((s) => parseInt(s.trim()))
        .filter((n) => !isNaN(n) && n > 0);
      if (
        sizes.length < 2 ||
        sizes[0] !== 64 ||
        sizes[sizes.length - 1] !== 10
      ) {
        addLog("Architecture must start with 64 and end with 10.", "error");
        return;
      }
      const nn = new NeuralNetwork(sizes);
      nnRef.current = nn;
      dataRef.current = generateDigitsDataset(spd || samplesPerDigit);
      trainingRef.current = false;
      setEpoch(0);
      setLoss(null);
      setAccuracy(null);
      setTestResult(null);
      setCurrentSample(null);
      setSampleProgress({ current: 0, total: 0 });
      setStatus("ready");
      setTick((t) => t + 1);
      const totalParams = nn.weights.reduce(
        (a, l) => a + l.reduce((b, r) => b + r.length, 0),
        0,
      );
      addLog(`Network: [${sizes.join(" → ")}]`, "success");
      addLog(
        `${totalParams} weights | ${dataRef.current.length} samples | lr=${lr}`,
        "info",
      );
    },
    [arch, samplesPerDigit, lr, addLog],
  );

  useEffect(() => {
    addLog("OMBNet v2.0 — Real Neural Network Engine", "header");
    addLog("Pure JavaScript. No frameworks. Watch it learn.", "dim");
    addLog("", "dim");
    initNetwork("64,32,16,10", 50);
    addLog("", "dim");
    addLog(
      "Commands: train | stop | test | draw | reset | settings | help",
      "dim",
    );
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // === SLOW TRAINING: one sample at a time ===
  const startTraining = useCallback(() => {
    if (trainingRef.current) return;
    if (nnRef.current?.epoch > 0 && status !== "paused") {
      addLog('Already trained. Type "reset" to retrain.', "warn");
      return;
    }
    trainingRef.current = true;
    setStatus("training");
    setActiveTab("network");
    addLog(
      `Training started (lr=${lr}, speed=${speed}ms/sample)...`,
      "success",
    );

    const nn = nnRef.current;
    const data = dataRef.current;
    let epochLoss = 0,
      epochCorrect = 0,
      sIdx = 0;
    const shuffled = [...data].sort(() => Math.random() - 0.5);

    const stepSample = () => {
      if (!trainingRef.current) return;

      const sample = shuffled[sIdx];
      // Forward
      nn.forward(sample.input);
      // Show current sample
      setCurrentSample({
        digit: sample.digit,
        pixels: sample.input,
        idx: sIdx,
      });
      setSampleProgress({ current: sIdx + 1, total: shuffled.length });
      setTick((t) => t + 1);

      // Backward
      const sampleLoss = nn.backward(sample.label, lr);
      epochLoss += sampleLoss;
      const pred = nn.activations[nn.activations.length - 1];
      if (pred.indexOf(Math.max(...pred)) === sample.digit) epochCorrect++;

      sIdx++;

      if (sIdx >= shuffled.length) {
        // Epoch complete
        nn.epoch++;
        const avgLoss = epochLoss / shuffled.length;
        const acc = epochCorrect / shuffled.length;
        nn.lossHistory.push(avgLoss);
        nn.accHistory.push(acc);
        setEpoch(nn.epoch);
        setLoss(avgLoss);
        setAccuracy(acc);
        addLog(
          `epoch ${nn.epoch} complete │ loss: ${avgLoss.toFixed(4)} │ acc: ${(acc * 100).toFixed(1)}%`,
          "data",
        );

        if (acc >= 0.99 || nn.epoch >= 50) {
          trainingRef.current = false;
          setStatus("trained");
          setCurrentSample(null);
          addLog(
            `Training finished! Accuracy: ${(acc * 100).toFixed(1)}%`,
            "success",
          );
          addLog('Type "draw" to classify your own digit.', "dim");
        } else {
          // Next epoch
          epochLoss = 0;
          epochCorrect = 0;
          sIdx = 0;
          const newShuffled = [...data].sort(() => Math.random() - 0.5);
          shuffled.length = 0;
          shuffled.push(...newShuffled);
          setTimeout(stepSample, speed);
        }
      } else {
        // Log every 100 samples
        if (sIdx % 100 === 0) {
          const runAcc = epochCorrect / sIdx;
          addLog(
            `  sample ${sIdx}/${shuffled.length} │ acc: ${(runAcc * 100).toFixed(1)}%`,
            "dim",
          );
        }
        setTimeout(stepSample, speed);
      }
    };

    stepSample();
  }, [lr, speed, status, addLog]);

  const stopTraining = useCallback(() => {
    trainingRef.current = false;
    setStatus("paused");
    setCurrentSample(null);
    addLog("Training paused.", "warn");
  }, [addLog]);

  const testRandom = useCallback(() => {
    const nn = nnRef.current,
      data = dataRef.current;
    if (!nn || !data) return;
    const s = data[Math.floor(Math.random() * data.length)];
    const probs = nn.forward(s.input);
    const pred = probs.indexOf(Math.max(...probs));
    const conf = (Math.max(...probs) * 100).toFixed(1);
    const ok = pred === s.digit;
    setTestResult({
      actual: s.digit,
      predicted: pred,
      confidence: conf,
      pixels: s.input,
      probs,
    });
    setTick((t) => t + 1);
    addLog(
      `predict(digit) → ${pred} (${conf}%) ${ok ? "✓" : `✗ (actual: ${s.digit})`}`,
      ok ? "success" : "error",
    );
  }, [addLog]);

  const handleCmd = useCallback(
    (cmd) => {
      const c = cmd.trim().toLowerCase();
      if (!c) return;
      addLog(`$ ${cmd}`, "cmd");
      if (c === "train" || c === "start") startTraining();
      else if (c === "stop" || c === "pause") stopTraining();
      else if (c === "test") testRandom();
      else if (c === "draw") {
        setActiveTab("draw");
        addLog("Draw mode.", "info");
      } else if (c === "data") {
        setActiveTab("data");
        addLog("Data explorer.", "info");
      } else if (c === "network") {
        setActiveTab("network");
        addLog("Network view.", "info");
      } else if (c === "settings") {
        setShowSettings((s) => !s);
        addLog("Toggled settings.", "info");
      } else if (c === "reset") {
        initNetwork(arch, samplesPerDigit);
        addLog("Network reset.", "warn");
      } else if (c === "clear") setLogs([]);
      else if (c === "help") {
        addLog("train     — train (watch each sample)", "dim");
        addLog("stop      — pause training", "dim");
        addLog("test      — classify random sample", "dim");
        addLog("data      — browse training data & test", "dim");
        addLog("draw      — draw your own digit", "dim");
        addLog("network   — network visualization", "dim");
        addLog("settings  — toggle settings panel", "dim");
        addLog("reset     — reinitialize weights", "dim");
        addLog("clear     — clear logs", "dim");
      } else addLog(`not found: ${c}`, "error");
    },
    [
      addLog,
      startTraining,
      stopTraining,
      testRandom,
      initNetwork,
      arch,
      samplesPerDigit,
    ],
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleCmd(cmdInput);
      setCmdInput("");
    }
  };

  const logColor = {
    header: "#00ffaa",
    success: "#00ffaa",
    info: "#8a8a9a",
    dim: "#3a3a4a",
    data: "#44aaff",
    warn: "#ffaa00",
    error: "#ff4444",
    cmd: "#aa88ff",
  };

  const sparkline = (hist, h = 28) => {
    if (!hist || hist.length < 2) return null;
    const mx = Math.max(...hist),
      mn = Math.min(...hist),
      rng = mx - mn || 1,
      w = 210;
    const pts = hist
      .map(
        (v, i) =>
          `${(i / (hist.length - 1)) * w},${h - ((v - mn) / rng) * (h - 4) - 2}`,
      )
      .join(" ");
    return (
      <svg width={w} height={h} style={{ display: "block", marginTop: 4 }}>
        <polyline
          points={pts}
          fill="none"
          stroke="#00ffaa"
          strokeWidth="1.2"
          opacity={0.7}
        />
      </svg>
    );
  };

  const tabStyle = (on) => ({
    background: on ? "#0c0c0c" : "transparent",
    border: "none",
    borderBottom: on ? "1px solid #00ffaa" : "1px solid transparent",
    color: on ? "#00ffaa" : "#444",
    padding: "6px 16px",
    fontFamily: "inherit",
    fontSize: 10,
    cursor: "pointer",
    textTransform: "uppercase",
    letterSpacing: 1,
  });

  const settingInput = (label, value, onChange, type = "text", w = 70) => (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        lineHeight: 2.2,
      }}
    >
      <span style={{ color: "#444" }}>{label}</span>
      <input
        value={value}
        onChange={onChange}
        type={type}
        style={{
          width: w,
          background: "#111",
          border: "1px solid #222",
          borderRadius: 3,
          color: "#e0e0e8",
          padding: "2px 6px",
          fontFamily: "inherit",
          fontSize: 11,
          textAlign: "right",
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0c0c0c",
        fontFamily: "'IBM Plex Mono', 'SF Mono', 'Fira Code', monospace",
        fontSize: 12,
        color: "#8a8a9a",
        display: "flex",
        flexDirection: "column",
      }}
      onClick={(e) => {
        if (
          ["INPUT", "BUTTON", "DIV"].includes(e.target.tagName) &&
          e.target.style?.cursor !== "crosshair"
        )
          inputRef.current?.focus();
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;700&display=swap');
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #222; border-radius: 2px; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes pulse { 0%,100%{opacity:0.4} 50%{opacity:1} }
        input[type=number]::-webkit-inner-spin-button { opacity: 0.3; }
      `}</style>

      {/* Title bar */}
      <div
        style={{
          background: "#1a1a1a",
          borderBottom: "1px solid #222",
          padding: "8px 16px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          userSelect: "none",
        }}
      >
        <a
          href="#/"
          style={{
            display: "flex",
            gap: 6,
            alignItems: "center",
            textDecoration: "none",
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#ff5f57",
            }}
          />
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#febc2e",
            }}
          />
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#28c840",
            }}
          />
        </a>
        <div
          style={{
            marginLeft: 8,
            color: "#555",
            fontSize: 11,
            flex: 1,
            textAlign: "center",
          }}
        >
          OMBNet — Neural Network Terminal
        </div>
        <a
          href="#/"
          style={{
            color: "#444",
            fontSize: 10,
            textDecoration: "none",
            marginRight: 12,
          }}
        >
          Home
        </a>
        <a
          href="#/docs"
          style={{
            color: "#444",
            fontSize: 10,
            textDecoration: "none",
            marginRight: 12,
          }}
        >
          Docs
        </a>
        <div
          style={{
            fontSize: 9,
            color: status === "training" ? "#00ffaa" : "#444",
            animation: status === "training" ? "pulse 1s infinite" : "none",
          }}
        >
          {status === "training"
            ? "● TRAINING"
            : status === "trained"
              ? "● TRAINED"
              : "● IDLE"}
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* Sidebar */}
        <div
          style={{
            width: 250,
            borderRight: "1px solid #1a1a1a",
            background: "#0e0e0e",
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            overflowY: "auto",
          }}
        >
          <div>
            <div
              style={{
                fontSize: 9,
                color: "#333",
                textTransform: "uppercase",
                letterSpacing: 2,
                marginBottom: 4,
              }}
            >
              Network
            </div>
            {[
              [
                "arch",
                nnRef.current ? nnRef.current.layerSizes.join("→") : "—",
              ],
              ["activation", "ReLU + Softmax"],
              [
                "params",
                nnRef.current
                  ? nnRef.current.weights.reduce(
                      (a, l) => a + l.reduce((b, r) => b + r.length, 0),
                      0,
                    )
                  : "—",
              ],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  lineHeight: 1.9,
                }}
              >
                <span style={{ color: "#444" }}>{k}</span>
                <span style={{ color: "#e0e0e8", fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>

          <div>
            <div
              style={{
                fontSize: 9,
                color: "#333",
                textTransform: "uppercase",
                letterSpacing: 2,
                marginBottom: 4,
              }}
            >
              Training
            </div>
            {[
              ["epoch", epoch, "#00ffaa"],
              ["loss", loss !== null ? loss.toFixed(4) : "—", "#ffaa00"],
              [
                "accuracy",
                accuracy !== null ? (accuracy * 100).toFixed(1) + "%" : "—",
                "#44aaff",
              ],
            ].map(([k, v, c]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  lineHeight: 1.9,
                }}
              >
                <span style={{ color: "#444" }}>{k}</span>
                <span style={{ color: c, fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            {sampleProgress.total > 0 && status === "training" && (
              <div style={{ marginTop: 4 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 9,
                    color: "#444",
                  }}
                >
                  <span>sample</span>
                  <span>
                    {sampleProgress.current}/{sampleProgress.total}
                  </span>
                </div>
                <div
                  style={{
                    height: 3,
                    background: "#1a1a1a",
                    borderRadius: 2,
                    marginTop: 3,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${(sampleProgress.current / sampleProgress.total) * 100}%`,
                      background: "#00ffaa",
                      borderRadius: 2,
                      transition: "width 0.1s",
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Current sample being trained */}
          {currentSample && (
            <div>
              <div
                style={{
                  fontSize: 9,
                  color: "#333",
                  textTransform: "uppercase",
                  letterSpacing: 2,
                  marginBottom: 4,
                }}
              >
                Current Sample
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(8, 1fr)",
                    gap: 1,
                  }}
                >
                  {currentSample.pixels.map((p, i) => (
                    <div
                      key={i}
                      style={{
                        width: 6,
                        height: 6,
                        background: `rgba(0,255,170,${p})`,
                        borderRadius: 1,
                      }}
                    />
                  ))}
                </div>
                <div
                  style={{ fontSize: 18, fontWeight: 700, color: "#00ffaa" }}
                >
                  "{currentSample.digit}"
                </div>
              </div>
            </div>
          )}

          {nnRef.current?.lossHistory?.length > 1 && (
            <div>
              <div
                style={{
                  fontSize: 9,
                  color: "#333",
                  textTransform: "uppercase",
                  letterSpacing: 2,
                  marginBottom: 4,
                }}
              >
                Loss Curve
              </div>
              {sparkline(nnRef.current.lossHistory)}
            </div>
          )}

          {testResult && (
            <div>
              <div
                style={{
                  fontSize: 9,
                  color: "#333",
                  textTransform: "uppercase",
                  letterSpacing: 2,
                  marginBottom: 4,
                }}
              >
                Last Test
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(8, 1fr)",
                    gap: 1,
                  }}
                >
                  {testResult.pixels.map((p, i) => (
                    <div
                      key={i}
                      style={{
                        width: 6,
                        height: 6,
                        background: `rgba(0,255,170,${p})`,
                        borderRadius: 1,
                      }}
                    />
                  ))}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color:
                        testResult.actual === testResult.predicted
                          ? "#00ffaa"
                          : "#ff4444",
                    }}
                  >
                    {testResult.predicted}
                  </div>
                  <div style={{ fontSize: 8, color: "#444" }}>
                    {testResult.confidence}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings */}
          {showSettings && (
            <div>
              <div
                style={{
                  fontSize: 9,
                  color: "#333",
                  textTransform: "uppercase",
                  letterSpacing: 2,
                  marginBottom: 4,
                }}
              >
                Settings
              </div>
              {settingInput(
                "learning rate",
                lr,
                (e) => setLr(parseFloat(e.target.value) || 0.005),
                "number",
                70,
              )}
              {settingInput(
                "speed (ms)",
                speed,
                (e) => setSpeed(parseInt(e.target.value) || 20),
                "number",
                70,
              )}
              {settingInput(
                "samples/digit",
                samplesPerDigit,
                (e) => setSamplesPerDigit(parseInt(e.target.value) || 50),
                "number",
                70,
              )}
              {settingInput(
                "architecture",
                arch,
                (e) => setArch(e.target.value),
                "text",
                100,
              )}
              <button
                onClick={() => {
                  initNetwork(arch, samplesPerDigit);
                }}
                style={{
                  marginTop: 6,
                  width: "100%",
                  background: "#1a1a1a",
                  border: "1px solid #00ffaa33",
                  borderRadius: 3,
                  color: "#00ffaa",
                  padding: "5px",
                  fontFamily: "inherit",
                  fontSize: 10,
                  cursor: "pointer",
                }}
              >
                Apply & Reset
              </button>
              <div
                style={{
                  fontSize: 8,
                  color: "#333",
                  marginTop: 4,
                  lineHeight: 1.4,
                }}
              >
                Architecture: comma-separated layer sizes.
                <br />
                Must start with 64, end with 10.
                <br />
                Example: 64,48,32,10
              </div>
            </div>
          )}

          <div
            style={{
              display: "flex",
              gap: 5,
              flexWrap: "wrap",
              marginTop: "auto",
            }}
          >
            {["train", "stop", "test", "data", "draw", "settings", "reset"].map(
              (cmd) => (
                <button
                  key={cmd}
                  onClick={() => handleCmd(cmd)}
                  style={{
                    background: "#1a1a1a",
                    border: "1px solid #222",
                    borderRadius: 3,
                    color:
                      cmd === "train"
                        ? "#00ffaa"
                        : cmd === "stop"
                          ? "#ff4444"
                          : cmd === "draw" || cmd === "data"
                            ? "#aa88ff"
                            : "#555",
                    padding: "3px 8px",
                    fontFamily: "inherit",
                    fontSize: 9,
                    cursor: "pointer",
                  }}
                >
                  {cmd}
                </button>
              ),
            )}
          </div>
        </div>

        {/* Main */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            height: "calc(100vh - 34px)",
          }}
        >
          {/* Tabs - fixed */}
          <div
            style={{
              borderBottom: "1px solid #1a1a1a",
              display: "flex",
              background: "#0e0e0e",
              flexShrink: 0,
            }}
          >
            <button
              onClick={() => setActiveTab("network")}
              style={tabStyle(activeTab === "network")}
            >
              Network
            </button>
            <button
              onClick={() => setActiveTab("data")}
              style={tabStyle(activeTab === "data")}
            >
              Data & Test
            </button>
            <button
              onClick={() => setActiveTab("draw")}
              style={tabStyle(activeTab === "draw")}
            >
              Draw
            </button>
          </div>

          {/* Content - fixed */}
          <div
            style={{
              borderBottom: "1px solid #1a1a1a",
              padding: "8px 16px",
              background: "#0a0a0a",
              overflow: "auto",
              flexShrink: 0,
            }}
          >
            {activeTab === "network" ? (
              <div style={{ minWidth: 560 }}>
                <NetworkViz
                  nn={nnRef.current}
                  width={560}
                  height={190}
                  key={tick}
                />
              </div>
            ) : activeTab === "data" ? (
              <DataExplorer
                nn={nnRef.current}
                data={dataRef.current}
                onTest={(res) => {
                  setTestResult(res);
                  setTick((t) => t + 1);
                  const ok = res.actual === res.predicted;
                  addLog(
                    `test digit ${res.actual} → ${res.predicted} (${res.confidence}%) ${ok ? "✓" : "✗"}`,
                    ok ? "success" : "error",
                  );
                }}
              />
            ) : (
              <DrawPad
                nn={nnRef.current}
                onPredict={() => setTick((t) => t + 1)}
              />
            )}
          </div>

          {/* Logs - scrolls independently */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "10px 16px",
              minHeight: 80,
            }}
          >
            {logs.map((log, i) => (
              <div
                key={i}
                style={{
                  color: logColor[log.type] || "#8a8a9a",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                  fontWeight: log.type === "header" ? 700 : 400,
                  fontSize: log.type === "header" ? 13 : 12,
                }}
              >
                {log.type === "cmd" ? "" : log.ts ? `[${log.ts}] ` : ""}
                {log.text}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          {/* Input - fixed at bottom */}
          <div
            style={{
              borderTop: "1px solid #1a1a1a",
              padding: "10px 16px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "#0e0e0e",
              flexShrink: 0,
            }}
          >
            <span style={{ color: "#00ffaa" }}>❯</span>
            <input
              ref={inputRef}
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#e0e0e8",
                fontFamily: "inherit",
                fontSize: 12,
                caretColor: "#00ffaa",
              }}
              placeholder="type a command..."
              spellCheck={false}
              autoFocus
            />
            <span
              style={{
                width: 7,
                height: 14,
                background: "#00ffaa",
                animation: "blink 1s step-end infinite",
                marginLeft: -4,
                opacity: 0.7,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
