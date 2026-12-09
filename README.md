# ghibli-fireflies

Zero-dependency Studio Ghibli inspired fireflies overlay for React and Vanilla JS.

[![npm version](https://img.shields.io/npm/v/ghibli-fireflies.svg)](https://www.npmjs.com/package/ghibli-fireflies)
[![license](https://img.shields.io/npm/l/ghibli-fireflies.svg)](./LICENSE)
[![zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](./package.json)

## Install

```bash
npm i ghibli-fireflies
```

## Usage

### React

```tsx
import { Fireflies } from "ghibli-fireflies";

export default function App() {
  return (
    <main>
      <Fireflies count={55} color="#c8ff70" />
      <h1>Quiet corners of the web.</h1>
    </main>
  );
}
```

### Vanilla JS

```ts
import { createFireflies } from "ghibli-fireflies";

const canvas = document.querySelector<HTMLCanvasElement>("#fireflies")!;
const destroy = createFireflies(canvas, {
  count: 55,
  color: "#c8ff70",
});

// Call destroy() when tearing down listeners and animation frames
```

## Props / Options

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | `50` | Number of fireflies rendered on the canvas |
| `color` | `string` | `"#c8ff70"` | Glow aura color (any valid CSS color) |
| `speed` | `number` | `0.45` | Base wandering drift speed multiplier |
| `maxSize` | `number` | `3.2` | Maximum core radius in CSS pixels |
| `interactRadius` | `number` | `120` | Cursor scatter repulsion radius in CSS px (`0` disables) |
| `zIndex` | `number` | `9999` | Canvas `z-index` (`<Fireflies />` only) |
| `className` | `string` | `undefined` | Optional CSS class (`<Fireflies />` only) |
| `style` | `CSSProperties` | `undefined` | Optional inline styles merged onto canvas (`<Fireflies />` only) |
