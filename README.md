# OMBNet — Neural Network Terminal

A real neural network built from scratch in pure JavaScript. Watch it learn to classify handwritten digits.

## Setup

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

1. Update `homepage` in `package.json` and `base` in `vite.config.js` with your repo name
2. Run: `npm run deploy`

## Routes

- `/#/` — Landing page
- `/#/app` — Neural network terminal
- `/#/docs` — Documentation with math

## Architecture

Input(64) → Hidden₁(32) → Hidden₂(16) → Output(10)
2,720 weights + 58 biases = 2,778 parameters

## Author

Omar El Boussouni
