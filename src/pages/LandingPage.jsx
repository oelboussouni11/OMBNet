import { useState, useEffect, useRef } from "react";

// ============================================
// ANIMATED NEURAL NETWORK BACKGROUND
// ============================================
function NeuralBg({ width = 800, height = 500 }) {
  const [tick, setTick] = useState(0);
  const nodesRef = useRef(null);
  const connRef = useRef(null);

  if (!nodesRef.current) {
    // Generate random node positions in layers
    const layers = [6, 10, 8, 10, 4];
    const nodes = [];
    const padX = 80;
    const ls = (width - padX * 2) / (layers.length - 1);
    layers.forEach((cnt, l) => {
      const x = padX + l * ls;
      const spacing = (height - 100) / (cnt + 1);
      for (let n = 0; n < cnt; n++) {
        nodes.push({
          x: x + (Math.random() - 0.5) * 20,
          y: spacing * (n + 1) + 50 + (Math.random() - 0.5) * 15,
          l,
          phase: Math.random() * Math.PI * 2,
        });
      }
    });
    nodesRef.current = nodes;

    // Generate connections
    const conns = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = 0; j < nodes.length; j++) {
        if (nodes[j].l === nodes[i].l + 1 && Math.random() > 0.3) {
          conns.push({ from: i, to: j, phase: Math.random() * Math.PI * 2 });
        }
      }
    }
    connRef.current = conns;
  }

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60);
    return () => clearInterval(id);
  }, []);

  const t = tick * 0.04;
  const nodes = nodesRef.current;
  const conns = connRef.current;

  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        top: 0,
        left: "50%",
        transform: "translateX(-50%)",
        opacity: 0.25,
        pointerEvents: "none",
      }}
    >
      {conns.map((c, i) => {
        const a = Math.sin(t + c.phase) * 0.5 + 0.5;
        const f = nodes[c.from],
          to = nodes[c.to];
        return (
          <line
            key={i}
            x1={f.x}
            y1={f.y}
            x2={to.x}
            y2={to.y}
            stroke={`rgba(0,255,170,${a * 0.3})`}
            strokeWidth={a * 1.5}
          />
        );
      })}
      {nodes.map((n, i) => {
        const a = Math.sin(t * 1.5 + n.phase) * 0.5 + 0.5;
        return (
          <g key={i}>
            <circle
              cx={n.x}
              cy={n.y}
              r={3 + a * 3}
              fill={`rgba(0,255,170,${0.15 + a * 0.6})`}
            />
            {a > 0.6 && (
              <circle
                cx={n.x}
                cy={n.y}
                r={6 + a * 8}
                fill="none"
                stroke={`rgba(0,255,170,${a * 0.15})`}
                strokeWidth={0.5}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ============================================
// TYPING ANIMATION
// ============================================
function TypeWriter({ text, speed = 40, delay = 0, color = "#8a8a9a" }) {
  const [shown, setShown] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const d = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(d);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    if (shown >= text.length) return;
    const id = setTimeout(() => setShown((s) => s + 1), speed);
    return () => clearTimeout(id);
  }, [shown, started, text, speed]);

  return (
    <span style={{ color }}>
      {text.slice(0, shown)}
      {shown < text.length && (
        <span style={{ opacity: 0.7, animation: "blink 1s step-end infinite" }}>
          ▌
        </span>
      )}
    </span>
  );
}

// ============================================
// FEATURE CARD
// ============================================
function FeatureCard({ icon, title, desc, delay }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      style={{
        background: "#111114",
        border: "1px solid #1a1a22",
        borderRadius: 8,
        padding: "24px 20px",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      <div
        style={{
          fontSize: 22,
          marginBottom: 12,
          color: "#00ffaa",
          fontFamily: "var(--font-mono, monospace)",
          fontWeight: 700,
          opacity: 0.5,
        }}
      >
        {icon}
      </div>
      <div
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: "#00ffaa",
          marginBottom: 8,
          fontFamily: "var(--font-display)",
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: 12, color: "#555", lineHeight: 1.7 }}>{desc}</div>
    </div>
  );
}

// ============================================
// LANDING PAGE
// ============================================
export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#08080c",
        color: "#8a8a9a",
        "--font-mono": "'IBM Plex Mono', 'SF Mono', monospace",
        "--font-display": "'Instrument Sans', 'DM Sans', sans-serif",
        fontFamily: "var(--font-mono)",
        fontSize: 13,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;700&family=Instrument+Sans:wght@400;500;600;700&display=swap');
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes fadeUp { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:translateY(0); } }
        @keyframes glow { 0%,100%{text-shadow:0 0 20px rgba(0,255,170,0.3)} 50%{text-shadow:0 0 40px rgba(0,255,170,0.6)} }
        @keyframes scanline { 0%{top:-100%} 100%{top:200%} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::selection { background: #00ffaa33; color: #00ffaa; }
        html { scroll-behavior: smooth; }
        nav a { transition: color 0.2s; }
        nav a:hover { color: #00ffaa !important; }
        .nav-link { transition: color 0.2s; }
        .nav-link:hover { color: #00ffaa !important; }
      `}</style>

      {/* NAV */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: scrollY > 50 ? "rgba(8,8,12,0.9)" : "transparent",
          backdropFilter: scrollY > 50 ? "blur(12px)" : "none",
          borderBottom:
            scrollY > 50 ? "1px solid #1a1a22" : "1px solid transparent",
          transition: "all 0.3s",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#00ffaa",
              boxShadow: "0 0 8px #00ffaa66",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 16,
              color: "#e0e0e8",
              letterSpacing: -0.5,
            }}
          >
            OMBNet
          </span>
        </div>
        <div
          className="nav-links"
          style={{ display: "flex", gap: 28, fontSize: 11, color: "#555" }}
        >
          <span
            className="nav-link"
            onClick={() =>
              document
                .getElementById("features")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            style={{ color: "inherit", cursor: "pointer" }}
          >
            Features
          </span>
          <span
            className="nav-link"
            onClick={() =>
              document
                .getElementById("how")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            style={{ color: "inherit", cursor: "pointer" }}
          >
            How It Works
          </span>
          <a
            className="nav-link"
            href="#/docs"
            style={{
              color: "inherit",
              cursor: "pointer",
              textDecoration: "none",
            }}
          >
            Docs
          </a>
          <a
            className="nav-link"
            href="#/app"
            style={{
              color: "inherit",
              cursor: "pointer",
              textDecoration: "none",
            }}
          >
            Try It
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          padding: "120px 32px 80px",
        }}
      >
        {/* Animated background */}
        <NeuralBg width={900} height={600} />

        {/* Scanline effect */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,170,0.015) 2px, rgba(0,255,170,0.015) 4px)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 1,
            textAlign: "center",
            maxWidth: 700,
          }}
        >
          {/* Terminal-style intro */}
          <div
            style={{
              background: "#0c0c10",
              border: "1px solid #1a1a22",
              borderRadius: 8,
              padding: "16px 24px",
              marginBottom: 40,
              textAlign: "left",
              fontSize: 12,
              display: "inline-block",
            }}
          >
            <div style={{ color: "#333", marginBottom: 4 }}>
              $ ./ombnet --init
            </div>
            <div>
              <TypeWriter
                text="Initializing neural network..."
                speed={30}
                delay={300}
                color="#555"
              />
            </div>
            <div>
              <TypeWriter
                text="Architecture: [64] → [32] → [16] → [10]"
                speed={25}
                delay={1500}
                color="#00ffaa"
              />
            </div>
            <div>
              <TypeWriter
                text="Ready. Real math. No libraries. Pure JavaScript."
                speed={25}
                delay={3200}
                color="#444"
              />
            </div>
          </div>

          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 64,
              fontWeight: 700,
              color: "#e0e0e8",
              lineHeight: 1.1,
              letterSpacing: -2,
              marginBottom: 20,
              animation: "fadeUp 1s cubic-bezier(0.16, 1, 0.3, 1) 0.5s both",
            }}
          >
            Watch a Neural Network
            <br />
            <span
              style={{
                color: "#00ffaa",
                animation: "glow 3s ease-in-out infinite",
              }}
            >
              Learn to See
            </span>
          </h1>

          <p
            style={{
              fontSize: 15,
              color: "#555",
              lineHeight: 1.8,
              maxWidth: 520,
              margin: "0 auto 40px",
              animation: "fadeUp 1s cubic-bezier(0.16, 1, 0.3, 1) 0.8s both",
            }}
          >
            A 4-layer neural network that classifies handwritten digits, built
            entirely from scratch in JavaScript. No TensorFlow. No PyTorch. Real
            forward propagation, real backpropagation, real gradient descent —
            running live in your browser.
          </p>

          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "center",
              animation: "fadeUp 1s cubic-bezier(0.16, 1, 0.3, 1) 1.1s both",
            }}
          >
            <a
              href="#/app"
              style={{
                background: "#00ffaa",
                color: "#08080c",
                padding: "12px 32px",
                borderRadius: 6,
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 14,
                textDecoration: "none",
                display: "inline-block",
                transition: "transform 0.2s, box-shadow 0.2s",
                boxShadow: "0 0 20px rgba(0,255,170,0.2)",
              }}
            >
              Launch Terminal →
            </a>
            <a
              href="#/docs"
              style={{
                background: "transparent",
                color: "#00ffaa",
                padding: "12px 32px",
                borderRadius: 6,
                border: "1px solid #00ffaa33",
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              Documentation
            </a>
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          style={{
            position: "absolute",
            bottom: 32,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            animation: "fadeUp 1s 2s both",
          }}
        >
          <div
            style={{
              fontSize: 9,
              color: "#333",
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            scroll
          </div>
          <div
            style={{
              width: 1,
              height: 24,
              background: "linear-gradient(to bottom, #333, transparent)",
            }}
          />
        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        style={{ padding: "100px 32px", maxWidth: 900, margin: "0 auto" }}
      >
        <div
          style={{
            fontSize: 9,
            color: "#333",
            textTransform: "uppercase",
            letterSpacing: 3,
            marginBottom: 12,
          }}
        >
          // features
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 36,
            fontWeight: 700,
            color: "#e0e0e8",
            letterSpacing: -1,
            marginBottom: 48,
          }}
        >
          Everything is <span style={{ color: "#00ffaa" }}>real</span>
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 16,
          }}
        >
          <FeatureCard
            delay={200}
            icon=">"
            title="Pure JavaScript Engine"
            desc="Forward pass, backpropagation, stochastic gradient descent — implemented from scratch with no external libraries."
          />
          <FeatureCard
            delay={400}
            icon="|"
            title="Watch It Learn"
            desc="Training runs sample-by-sample. See each digit fed through the network, watch node activations change, and track loss per epoch."
          />
          <FeatureCard
            delay={600}
            icon="#"
            title="Draw & Predict"
            desc="Draw digits directly on an 8×8 pixel grid — the exact same format the network trains on. No downsampling, no mismatch."
          />
          <FeatureCard
            delay={800}
            icon="~"
            title="Data Explorer"
            desc="Browse the training dataset by digit class, click any sample to run inference, and inspect the output probability distribution."
          />
          <FeatureCard
            delay={1000}
            icon="$"
            title="Configurable Hyperparameters"
            desc="Adjust learning rate, network architecture, training speed, and samples per class. Reset and retrain to compare results."
          />
          <FeatureCard
            delay={1200}
            icon="_"
            title="Terminal Interface"
            desc="Command-line UI with real commands: train, stop, test, draw, reset. Sidebar shows live stats, loss curve, and current sample."
          />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how"
        style={{ padding: "100px 32px", borderTop: "1px solid #111" }}
      >
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div
            style={{
              fontSize: 9,
              color: "#333",
              textTransform: "uppercase",
              letterSpacing: 3,
              marginBottom: 12,
            }}
          >
            // how it works
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 36,
              fontWeight: 700,
              color: "#e0e0e8",
              letterSpacing: -1,
              marginBottom: 48,
            }}
          >
            From <span style={{ color: "#ffaa00" }}>random noise</span> to{" "}
            <span style={{ color: "#00ffaa" }}>digit recognition</span>
          </h2>

          {[
            {
              step: "01",
              title: "Initialize",
              desc: "Weights are set using He initialization — random values scaled by sqrt(2/fan_in). Biases start at zero. The network has no learned information yet.",
              color: "#ff4444",
            },
            {
              step: "02",
              title: "Forward Pass",
              desc: "An 8×8 input (64 values) passes through each layer. Every neuron computes z = Wx + b, then applies ReLU (max(0, z)) for hidden layers. The final layer uses softmax to produce a probability distribution over 10 digit classes.",
              color: "#ffaa00",
            },
            {
              step: "03",
              title: "Calculate Loss",
              desc: "Cross-entropy loss compares the softmax output to the one-hot target label: L = -log(p_correct). A high loss means the network assigned low probability to the correct digit.",
              color: "#44aaff",
            },
            {
              step: "04",
              title: "Backpropagation",
              desc: "Starting from the output (where delta = prediction - target for softmax + cross-entropy), gradients propagate backward layer by layer using the chain rule. Each weight receives a gradient proportional to its contribution to the error.",
              color: "#aa88ff",
            },
            {
              step: "05",
              title: "Update Weights",
              desc: "Stochastic gradient descent updates each weight: w = w - lr * gradient. One pass through all training samples is one epoch. Repeated epochs reduce loss and improve accuracy.",
              color: "#00ffaa",
            },
          ].map(({ step, title, desc, color }, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                gap: 24,
                marginBottom: 36,
                padding: "20px 0",
                borderBottom: "1px solid #111",
              }}
            >
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 700,
                  color,
                  opacity: 0.3,
                  fontFamily: "var(--font-display)",
                  minWidth: 60,
                }}
              >
                {step}
              </div>
              <div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#e0e0e8",
                    fontFamily: "var(--font-display)",
                    marginBottom: 8,
                  }}
                >
                  {title}
                </div>
                <div style={{ fontSize: 13, color: "#555", lineHeight: 1.8 }}>
                  {desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section style={{ padding: "80px 32px", background: "#0a0a0e" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
          <div
            style={{
              fontSize: 9,
              color: "#333",
              textTransform: "uppercase",
              letterSpacing: 3,
              marginBottom: 12,
            }}
          >
            // architecture
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
              padding: "40px 0",
            }}
          >
            {[
              { size: 64, label: "Input", sub: "8×8 pixels" },
              { size: 32, label: "Hidden 1", sub: "ReLU" },
              { size: 16, label: "Hidden 2", sub: "ReLU" },
              { size: 10, label: "Output", sub: "Softmax" },
            ].map(({ size, label, sub }, i) => (
              <div
                key={i}
                style={{ display: "flex", alignItems: "center", gap: 20 }}
              >
                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      width: 56 + size,
                      height: 56 + size,
                      borderRadius: "50%",
                      border: "1px solid #00ffaa33",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background:
                        "radial-gradient(circle, rgba(0,255,170,0.05) 0%, transparent 70%)",
                      margin: "0 auto 8px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 22,
                        fontWeight: 700,
                        color: "#00ffaa",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {size}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#e0e0e8",
                      fontWeight: 600,
                      fontFamily: "var(--font-display)",
                    }}
                  >
                    {label}
                  </div>
                  <div style={{ fontSize: 9, color: "#444" }}>{sub}</div>
                </div>
                {i < 3 && <div style={{ color: "#222", fontSize: 20 }}>→</div>}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: "#333", marginTop: 16 }}>
            2,720 weights + 58 biases = 2,778 learnable parameters
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="demo" style={{ padding: "120px 32px", textAlign: "center" }}>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 42,
            fontWeight: 700,
            color: "#e0e0e8",
            letterSpacing: -1,
            marginBottom: 20,
          }}
        >
          Ready to <span style={{ color: "#00ffaa" }}>train</span>?
        </h2>
        <p
          style={{
            fontSize: 14,
            color: "#444",
            marginBottom: 40,
            maxWidth: 400,
            margin: "0 auto 40px",
          }}
        >
          Open the terminal, type "train", and watch a neural network learn from
          scratch.
        </p>
        <span
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          style={{
            background: "#00ffaa",
            color: "#08080c",
            padding: "14px 40px",
            borderRadius: 6,
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 16,
            cursor: "pointer",
            display: "inline-block",
            boxShadow: "0 0 30px rgba(0,255,170,0.25)",
          }}
        >
          Launch OMBNet Terminal →
        </span>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          padding: "40px 32px",
          borderTop: "1px solid #111",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          maxWidth: 900,
          margin: "0 auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#00ffaa",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 600,
              fontSize: 12,
              color: "#555",
            }}
          >
            OMBNet
          </span>
        </div>
        <div style={{ fontSize: 10, color: "#333" }}>
          Built by <span style={{ color: "#555" }}>Omar El Boussouni</span> •
          Pure JavaScript • No dependencies
        </div>
      </footer>
    </div>
  );
}
