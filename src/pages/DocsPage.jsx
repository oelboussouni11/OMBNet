import { useState, useEffect } from "react";

// ============================================
// MATH BLOCK — renders equations in terminal style
// ============================================
function MathBlock({ children }) {
  return (
    <div
      style={{
        background: "#0a0a0e",
        border: "1px solid #1a1a22",
        borderLeft: "3px solid #00ffaa33",
        borderRadius: 4,
        padding: "16px 20px",
        margin: "16px 0",
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 13,
        color: "#00ffaa",
        overflowX: "auto",
        lineHeight: 2,
      }}
    >
      {children}
    </div>
  );
}

// ============================================
// SECTION NAV ITEM
// ============================================
function NavItem({ id, label, active, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        padding: "6px 12px",
        fontSize: 11,
        color: active ? "#00ffaa" : "#444",
        borderLeft: active ? "2px solid #00ffaa" : "2px solid transparent",
        cursor: "pointer",
        transition: "all 0.2s",
      }}
    >
      {label}
    </div>
  );
}

// ============================================
// DOCS PAGE
// ============================================
export default function DocsPage() {
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const handleScroll = () => {
      const sections = [
        "overview",
        "architecture",
        "forward",
        "activation",
        "softmax",
        "loss",
        "backprop",
        "sgd",
        "training",
        "code",
      ];
      for (const id of sections.reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 200) {
          setActiveSection(id);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const P = ({ children }) => (
    <p
      style={{ color: "#777", lineHeight: 1.9, marginBottom: 16, fontSize: 13 }}
    >
      {children}
    </p>
  );
  const H2 = ({ id, children }) => (
    <h2
      id={id}
      style={{
        fontFamily: "var(--font-display)",
        fontSize: 28,
        fontWeight: 700,
        color: "#e0e0e8",
        letterSpacing: -0.5,
        marginTop: 64,
        marginBottom: 16,
        paddingTop: 20,
      }}
    >
      {children}
    </h2>
  );
  const H3 = ({ children }) => (
    <h3
      style={{
        fontFamily: "var(--font-display)",
        fontSize: 18,
        fontWeight: 600,
        color: "#ccc",
        marginTop: 32,
        marginBottom: 12,
      }}
    >
      {children}
    </h3>
  );
  const Var = ({ children }) => (
    <span
      style={{ color: "#00ffaa", fontFamily: "'IBM Plex Mono', monospace" }}
    >
      {children}
    </span>
  );
  const Note = ({ children }) => (
    <div
      style={{
        background: "#0c0c10",
        border: "1px solid #1a1a22",
        borderRadius: 6,
        padding: "14px 18px",
        margin: "16px 0",
        fontSize: 12,
        color: "#555",
        lineHeight: 1.8,
      }}
    >
      {children}
    </div>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#08080c",
        color: "#8a8a9a",
        "--font-mono": "'IBM Plex Mono', monospace",
        "--font-display": "'Instrument Sans', 'DM Sans', sans-serif",
        fontFamily: "var(--font-mono)",
        fontSize: 13,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;700&family=Instrument+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::selection { background: #00ffaa33; color: #00ffaa; }
        html { scroll-behavior: smooth; }
        .doc-nav-item { transition: color 0.2s; }
        .doc-nav-item:hover { color: #00ffaa !important; }
      `}</style>

      {/* TOP BAR */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: "rgba(8,8,12,0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #1a1a22",
          padding: "12px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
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
          <span style={{ color: "#333", margin: "0 8px" }}>/</span>
          <span style={{ color: "#555", fontSize: 12 }}>Documentation</span>
        </div>
        <div style={{ display: "flex", gap: 24, fontSize: 11 }}>
          <a
            className="doc-nav-item"
            href="#/"
            style={{ color: "#555", cursor: "pointer", textDecoration: "none" }}
          >
            Home
          </a>
          <a
            className="doc-nav-item"
            href="#/app"
            style={{ color: "#555", cursor: "pointer", textDecoration: "none" }}
          >
            App
          </a>
        </div>
      </div>

      <div style={{ display: "flex", paddingTop: 48 }}>
        {/* SIDEBAR NAV */}
        <div
          style={{
            width: 220,
            position: "fixed",
            top: 48,
            bottom: 0,
            left: 0,
            borderRight: "1px solid #111",
            background: "#0a0a0e",
            padding: "24px 12px",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              fontSize: 9,
              color: "#333",
              textTransform: "uppercase",
              letterSpacing: 2,
              marginBottom: 12,
              paddingLeft: 12,
            }}
          >
            Contents
          </div>
          {[
            ["overview", "Overview"],
            ["architecture", "Architecture"],
            ["forward", "Forward Pass"],
            ["activation", "Activation Functions"],
            ["softmax", "Softmax"],
            ["loss", "Cross-Entropy Loss"],
            ["backprop", "Backpropagation"],
            ["sgd", "Gradient Descent"],
            ["training", "Training Loop"],
            ["code", "Implementation"],
          ].map(([id, label]) => (
            <NavItem
              key={id}
              id={id}
              label={label}
              active={activeSection === id}
              onClick={() => scrollTo(id)}
            />
          ))}
        </div>

        {/* MAIN CONTENT */}
        <div
          style={{
            marginLeft: 220,
            flex: 1,
            maxWidth: 720,
            padding: "40px 48px 120px",
          }}
        >
          {/* OVERVIEW */}
          <div id="overview">
            <div
              style={{
                fontSize: 9,
                color: "#333",
                textTransform: "uppercase",
                letterSpacing: 3,
                marginBottom: 8,
              }}
            >
              // documentation
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 36,
                fontWeight: 700,
                color: "#e0e0e8",
                letterSpacing: -1,
                marginBottom: 24,
              }}
            >
              How OMBNet Works
            </h1>
            <P>
              OMBNet is a multi-layer perceptron (MLP) that learns to classify
              8×8 pixel images of handwritten digits (0–9). Every part of the
              system — initialization, forward propagation, loss computation,
              backpropagation, and weight updates — is implemented from scratch
              in JavaScript with no external machine learning libraries.
            </P>
            <P>
              This page explains the mathematics behind each component. All
              equations here correspond directly to code in the application.
            </P>
          </div>

          {/* ARCHITECTURE */}
          <H2 id="architecture">Network Architecture</H2>
          <P>The default architecture is a 4-layer fully-connected network:</P>
          <MathBlock>
            Input(64) → Hidden₁(32) → Hidden₂(16) → Output(10)
          </MathBlock>
          <P>
            The input layer has 64 neurons — one for each pixel in the 8×8
            image. Each pixel value is normalized to the range [0, 1]. The
            output layer has 10 neurons, one per digit class.
          </P>

          <H3>Parameters</H3>
          <P>
            Between each pair of adjacent layers, there is a weight matrix{" "}
            <Var>W</Var> and a bias vector <Var>b</Var>. For the default
            architecture:
          </P>
          <MathBlock>
            Layer 1: W₁ ∈ ℝ³²ˣ⁶⁴ (2,048 weights) + b₁ ∈ ℝ³² (32 biases){"\n"}
            Layer 2: W₂ ∈ ℝ¹⁶ˣ³² (512 weights) + b₂ ∈ ℝ¹⁶ (16 biases){"\n"}
            Layer 3: W₃ ∈ ℝ¹⁰ˣ¹⁶ (160 weights) + b₃ ∈ ℝ¹⁰ (10 biases){"\n"}
            {"\n"}
            Total: 2,720 weights + 58 biases = 2,778 parameters
          </MathBlock>

          <H3>Weight Initialization</H3>
          <P>
            Weights are initialized using He initialization, designed for layers
            with ReLU activations. Each weight is sampled from a normal
            distribution scaled by the fan-in (number of input neurons):
          </P>
          <MathBlock>w ~ N(0, σ²) where σ = √(2 / fan_in)</MathBlock>
          <P>
            This prevents the signal from vanishing or exploding as it passes
            through deep layers. Biases are initialized to zero.
          </P>

          {/* FORWARD PASS */}
          <H2 id="forward">Forward Pass</H2>
          <P>
            The forward pass computes the output of the network given an input
            vector. For each layer <Var>l</Var>, we compute:
          </P>
          <MathBlock>
            z⁽ˡ⁾ = W⁽ˡ⁾ · a⁽ˡ⁻¹⁾ + b⁽ˡ⁾{"\n"}
            a⁽ˡ⁾ = f(z⁽ˡ⁾)
          </MathBlock>
          <P>
            Where <Var>z</Var> is the pre-activation (weighted sum),{" "}
            <Var>a</Var> is the post-activation output, and <Var>f</Var> is the
            activation function. The input layer activation <Var>a⁽⁰⁾</Var> is
            the raw pixel data.
          </P>
          <P>
            For a single neuron <Var>j</Var> in layer <Var>l</Var>:
          </P>
          <MathBlock>zⱼ⁽ˡ⁾ = Σₖ wⱼₖ⁽ˡ⁾ · aₖ⁽ˡ⁻¹⁾ + bⱼ⁽ˡ⁾</MathBlock>
          <P>
            This sum iterates over all <Var>k</Var> neurons in the previous
            layer. Each connection has its own weight <Var>wⱼₖ</Var>.
          </P>

          {/* ACTIVATION FUNCTIONS */}
          <H2 id="activation">Activation Functions</H2>
          <P>
            Activation functions introduce non-linearity, allowing the network
            to learn complex patterns. Without them, stacking layers would be
            equivalent to a single linear transformation.
          </P>

          <H3>ReLU (Hidden Layers)</H3>
          <P>All hidden layers use the Rectified Linear Unit:</P>
          <MathBlock>ReLU(z) = max(0, z)</MathBlock>
          <P>
            If the input is positive, it passes through unchanged. If negative,
            the output is zero. Its derivative is simple:
          </P>
          <MathBlock>
            ReLU'(z) = {"{"} 1 if z {">"} 0, 0 if z ≤ 0 {"}"}
          </MathBlock>
          <P>
            This simplicity makes ReLU computationally efficient and helps avoid
            the vanishing gradient problem that affects sigmoid and tanh
            activations in deep networks.
          </P>

          {/* SOFTMAX */}
          <H2 id="softmax">Softmax (Output Layer)</H2>
          <P>
            The output layer uses softmax to convert raw scores (logits) into a
            probability distribution over the 10 digit classes:
          </P>
          <MathBlock>softmax(zᵢ) = exp(zᵢ) / Σⱼ exp(zⱼ)</MathBlock>
          <P>
            Each output is between 0 and 1, and all outputs sum to 1. The class
            with the highest probability is the network's prediction.
          </P>
          <Note>
            In practice, we subtract max(z) from all values before computing
            exp() to prevent numerical overflow. This doesn't change the result
            because: exp(zᵢ - c) / Σ exp(zⱼ - c) = exp(zᵢ) / Σ exp(zⱼ).
          </Note>

          {/* LOSS */}
          <H2 id="loss">Cross-Entropy Loss</H2>
          <P>
            Cross-entropy loss measures how far the network's predicted
            probability distribution is from the true label. For a single sample
            with true class <Var>c</Var>:
          </P>
          <MathBlock>L = -log(pᶜ)</MathBlock>
          <P>
            Where <Var>pᶜ</Var> is the softmax probability assigned to the
            correct class. If the network is confident and correct,{" "}
            <Var>pᶜ</Var> is close to 1, and <Var>-log(1) = 0</Var> (low loss).
            If the network assigns low probability to the correct class, the
            loss is large.
          </P>
          <P>
            Using one-hot encoded labels where <Var>yᵢ = 1</Var> only for the
            correct class:
          </P>
          <MathBlock>L = -Σᵢ yᵢ · log(pᵢ)</MathBlock>
          <P>
            Since only one <Var>yᵢ</Var> is non-zero, this reduces to{" "}
            <Var>-log(pᶜ)</Var>.
          </P>

          {/* BACKPROPAGATION */}
          <H2 id="backprop">Backpropagation</H2>
          <P>
            Backpropagation computes how much each weight contributed to the
            loss. It works by applying the chain rule of calculus, propagating
            error gradients from the output layer backward to the input.
          </P>

          <H3>Output Layer Delta</H3>
          <P>
            For softmax output combined with cross-entropy loss, the gradient
            simplifies to:
          </P>
          <MathBlock>δ⁽ᴸ⁾ = a⁽ᴸ⁾ - y</MathBlock>
          <P>
            Where <Var>a⁽ᴸ⁾</Var> is the softmax output vector and <Var>y</Var>{" "}
            is the one-hot target. This elegant result comes from the derivative
            of cross-entropy with respect to the softmax input. For example, if
            the target is class 3 and the network outputs [0.1, 0.05, 0.05, 0.7,
            ...], the delta is [0.1, 0.05, 0.05, -0.3, ...].
          </P>

          <H3>Hidden Layer Deltas</H3>
          <P>
            For each hidden layer <Var>l</Var>, the delta is computed by
            propagating the next layer's delta backward through the weights,
            then multiplying by the derivative of the activation function:
          </P>
          <MathBlock>δ⁽ˡ⁾ = (W⁽ˡ⁺¹⁾ᵀ · δ⁽ˡ⁺¹⁾) ⊙ f'(z⁽ˡ⁾)</MathBlock>
          <P>
            Where <Var>⊙</Var> denotes element-wise multiplication and{" "}
            <Var>f'</Var> is the derivative of ReLU. Since ReLU'(z) is either 0
            or 1, this effectively zeros out gradients for neurons that were
            inactive (z ≤ 0) during the forward pass.
          </P>

          <H3>Weight Gradients</H3>
          <P>
            Once we have deltas for every layer, the gradient of the loss with
            respect to each weight and bias is:
          </P>
          <MathBlock>
            ∂L/∂wⱼₖ⁽ˡ⁾ = δⱼ⁽ˡ⁾ · aₖ⁽ˡ⁻¹⁾{"\n"}
            ∂L/∂bⱼ⁽ˡ⁾ = δⱼ⁽ˡ⁾
          </MathBlock>
          <P>
            The weight gradient is the product of the error signal at neuron{" "}
            <Var>j</Var> and the activation of neuron <Var>k</Var> from the
            previous layer. The bias gradient is simply the delta itself.
          </P>

          {/* SGD */}
          <H2 id="sgd">Stochastic Gradient Descent</H2>
          <P>
            After computing gradients via backpropagation, we update every
            weight and bias to reduce the loss:
          </P>
          <MathBlock>w ← w - η · ∂L/∂w{"\n"}b ← b - η · ∂L/∂b</MathBlock>
          <P>
            Where <Var>η</Var> (eta) is the learning rate. A larger learning
            rate means bigger weight updates, which can learn faster but may
            overshoot. A smaller learning rate is more stable but slower.
          </P>
          <P>
            OMBNet uses stochastic gradient descent (SGD), meaning weights are
            updated after every single training sample rather than averaging
            gradients across the entire dataset (batch gradient descent). This
            introduces noise into the updates, which can help escape local
            minima.
          </P>
          <Note>
            The default learning rate is 0.005. You can adjust this in the
            settings panel. Try 0.01 for faster convergence or 0.001 for more
            stable but slower training.
          </Note>

          {/* TRAINING LOOP */}
          <H2 id="training">Training Loop</H2>
          <P>
            One complete pass through all training samples is called an epoch.
            Within each epoch:
          </P>
          <MathBlock>
            for each epoch:{"\n"}
            {"  "}shuffle training data{"\n"}
            {"  "}for each sample (x, y):{"\n"}
            {"    "}a = forward(x) // compute activations{"\n"}
            {"    "}L = -log(a[y]) // cross-entropy loss{"\n"}
            {"    "}δ = backward(a, y) // compute gradients{"\n"}
            {"    "}w = w - η·∂L/∂w // update weights{"\n"}
            {"  "}end{"\n"}
            {"  "}record epoch loss and accuracy{"\n"}
            end
          </MathBlock>
          <P>
            The data is shuffled each epoch so the network doesn't memorize the
            order of samples. Training continues until accuracy reaches 99% or a
            maximum number of epochs is hit.
          </P>

          <H3>Dataset</H3>
          <P>
            The training dataset consists of 500 samples (50 per digit class)
            generated from template patterns based on the sklearn digits
            dataset. Each template is an 8×8 grid with values from 0–16, which
            are thresholded to create binary-like patterns: strong pixels become
            1.0, edge pixels become 0.4, and background pixels become 0. Small
            random noise is added for variation between samples of the same
            digit.
          </P>

          {/* IMPLEMENTATION */}
          <H2 id="code">Implementation Notes</H2>
          <P>
            The entire neural network is implemented in a single JavaScript
            class with no dependencies:
          </P>
          <MathBlock>
            class NeuralNetwork {"{"}
            {"\n"}
            {"  "}constructor(layerSizes) // He init{"\n"}
            {"  "}forward(input) // compute activations{"\n"}
            {"  "}backward(target, lr) // compute gradients + update{"\n"}
            {"}"}
          </MathBlock>

          <H3>Key Design Decisions</H3>
          <P>
            He initialization was chosen over Xavier because the network uses
            ReLU activations, and He initialization accounts for the fact that
            ReLU zeros out roughly half of its inputs. The scaling factor
            √(2/fan_in) compensates for this.
          </P>
          <P>
            Cross-entropy was chosen over mean squared error because it provides
            stronger gradients when the network is confidently wrong, leading to
            faster convergence for classification tasks.
          </P>
          <P>
            The softmax + cross-entropy gradient simplification (δ = a - y) is
            both numerically stable and computationally efficient, avoiding the
            need to compute the full Jacobian of the softmax function.
          </P>
          <P>
            The 8×8 grid drawing interface was chosen over a free-draw canvas to
            eliminate the domain gap between training data and user input. When
            you draw on the grid, the network receives exactly the same format
            it was trained on.
          </P>

          <Note>
            All source code is available on GitHub. The neural network engine is
            approximately 80 lines of JavaScript — compact enough to read and
            understand in one sitting.
          </Note>

          <div
            style={{
              marginTop: 80,
              paddingTop: 32,
              borderTop: "1px solid #111",
            }}
          >
            <div style={{ fontSize: 10, color: "#333" }}>
              Built by <span style={{ color: "#555" }}>Omar El Boussouni</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
