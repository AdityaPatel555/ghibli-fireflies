import React, {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactElement,
} from "react";

export interface FirefliesOptions {
  /** Number of fireflies rendered on the canvas. Default: 50 */
  count?: number;
  /** Glow color (any valid CSS color). Default: "#c8ff70" */
  color?: string;
  /** Base wandering drift speed multiplier. Default: 0.45 */
  speed?: number;
  /** Maximum core radius in CSS pixels. Default: 3.2 */
  maxSize?: number;
  /** Cursor scatter repulsion radius in CSS px (0 disables). Default: 120 */
  interactRadius?: number;
}

export interface FirefliesProps extends FirefliesOptions {
  /** CSS z-index for the full-viewport canvas overlay. Default: 9999 */
  zIndex?: number;
  /** Optional class name for the canvas element. */
  className?: string;
  /** Optional inline styles merged onto the canvas element. */
  style?: CSSProperties;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  wanderPhase: number;
  wanderSpeed: number;
  pulsePhase: number;
  pulseSpeed: number;
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const DEFAULT_COLOR: RgbColor = { r: 200, g: 255, b: 112 };

function parseColor(color: string): RgbColor {
  const trimmed = color.trim();

  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { r, g, b };
      }
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { r, g, b };
      }
    }
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})/i
  );
  if (rgbMatch) {
    return {
      r: Math.min(255, Number(rgbMatch[1])),
      g: Math.min(255, Number(rgbMatch[2])),
      b: Math.min(255, Number(rgbMatch[3])),
    };
  }

  if (typeof document !== "undefined") {
    const probe = document.createElement("canvas");
    probe.width = 1;
    probe.height = 1;
    const probeCtx = probe.getContext("2d");
    if (probeCtx) {
      probeCtx.fillStyle = "#c8ff70";
      probeCtx.fillStyle = trimmed;
      probeCtx.fillRect(0, 0, 1, 1);
      const [r, g, b] = probeCtx.getImageData(0, 0, 1, 1).data;
      return { r, g, b };
    }
  }

  return DEFAULT_COLOR;
}

/**
 * Attaches an animated Studio Ghibli inspired firefly overlay to a `<canvas>`
 * element and returns a cleanup function that stops the animation and removes listeners.
 */
export function createFireflies(
  canvas: HTMLCanvasElement,
  options: FirefliesOptions = {}
): () => void {
  if (typeof window === "undefined" || !canvas) {
    return () => {};
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return () => {};
  }

  const {
    count = 50,
    color = "#c8ff70",
    speed = 0.45,
    maxSize = 3.2,
    interactRadius = 120,
  } = options;

  const safeCount = Math.max(0, Math.floor(count));
  const safeMaxSize = Math.max(0.5, maxSize);
  const safeSpeed = Math.max(0, speed);
  const safeRadius = Math.max(0, interactRadius);
  const rgb = parseColor(color);
  const wrapMargin = safeMaxSize * 5;

  let width = 0;
  let height = 0;

  const syncSize = () => {
    const rect = canvas.getBoundingClientRect();
    const nextWidth = rect.width || window.innerWidth;
    const nextHeight = rect.height || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const backingWidth = Math.max(1, Math.round(nextWidth * dpr));
    const backingHeight = Math.max(1, Math.round(nextHeight * dpr));

    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
      canvas.width = backingWidth;
      canvas.height = backingHeight;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    width = nextWidth;
    height = nextHeight;
  };

  syncSize();

  const createParticle = (): Firefly => ({
    x: Math.random() * (width + wrapMargin * 2) - wrapMargin,
    y: Math.random() * (height + wrapMargin * 2) - wrapMargin,
    vx: 0,
    vy: 0,
    size: safeMaxSize * (0.4 + Math.random() * 0.6),
    angle: Math.random() * Math.PI * 2,
    wanderPhase: Math.random() * Math.PI * 2,
    wanderSpeed: 0.4 + Math.random() * 0.8,
    pulsePhase: Math.random() * Math.PI * 2,
    pulseSpeed: 0.9 + Math.random() * 1.1,
  });

  const fireflies: Firefly[] = Array.from({ length: safeCount }, createParticle);

  const pointer = {
    x: 0,
    y: 0,
    active: false,
  };

  const handlePointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  };

  const handlePointerLeave = () => {
    pointer.active = false;
  };

  const handlePointerOut = (e: MouseEvent) => {
    if (!e.relatedTarget) {
      pointer.active = false;
    }
  };

  const handlePointerUp = (e: PointerEvent) => {
    if (e.pointerType === "touch") {
      pointer.active = false;
    }
  };

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerup", handlePointerUp, { passive: true });
  window.addEventListener("pointercancel", handlePointerLeave, { passive: true });
  window.addEventListener("mouseout", handlePointerOut, { passive: true });
  window.addEventListener("blur", handlePointerLeave, { passive: true });
  window.addEventListener("resize", syncSize, { passive: true });

  const resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(syncSize)
      : null;
  resizeObserver?.observe(canvas);

  let rafId = 0;
  let destroyed = false;
  let lastTime = performance.now();

  const auraInner = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.85)`;
  const auraMid = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.25)`;
  const auraOuter = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`;

  const render = (now: number) => {
    if (destroyed) return;

    const deltaMs = Math.max(0, now - lastTime);
    lastTime = now;
    const dt = Math.min(deltaMs / 16.6667, 3);
    const timeSec = now * 0.001;

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";

    for (let i = 0; i < fireflies.length; i++) {
      const f = fireflies[i];

      f.angle +=
        Math.sin(timeSec * f.wanderSpeed + f.wanderPhase) * 0.018 * dt +
        (Math.random() - 0.5) * 0.025 * dt;

      const depthFactor = 0.45 + 0.55 * (f.size / safeMaxSize);
      const driftSpeed = safeSpeed * depthFactor;

      if (pointer.active && safeRadius > 0) {
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < safeRadius * safeRadius) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / safeRadius;
          const pushAngle = dist > 0.001 ? Math.atan2(dy, dx) : f.angle;
          const strength = (0.25 + 0.75 * falloff) * falloff * 0.9 * dt;

          f.vx += Math.cos(pushAngle) * strength;
          f.vy += Math.sin(pushAngle) * strength;

          const angleDiff = Math.atan2(
            Math.sin(pushAngle - f.angle),
            Math.cos(pushAngle - f.angle)
          );
          f.angle += angleDiff * 0.08 * falloff * dt;
        }
      }

      const damping = Math.pow(0.92, dt);
      f.vx *= damping;
      f.vy *= damping;

      f.x += (Math.cos(f.angle) * driftSpeed + f.vx) * dt;
      f.y += (Math.sin(f.angle) * driftSpeed + f.vy) * dt;

      if (f.x < -wrapMargin) f.x = width + wrapMargin;
      else if (f.x > width + wrapMargin) f.x = -wrapMargin;

      if (f.y < -wrapMargin) f.y = height + wrapMargin;
      else if (f.y > height + wrapMargin) f.y = -wrapMargin;

      const pulse =
        0.15 + ((Math.sin(timeSec * f.pulseSpeed + f.pulsePhase) + 1) * 0.5) * 0.85;

      const auraRadius = f.size * 5;
      const coreRadius = Math.max(0.65, f.size * 0.36);

      ctx.globalAlpha = pulse;

      const gradient = ctx.createRadialGradient(
        f.x,
        f.y,
        0,
        f.x,
        f.y,
        auraRadius
      );
      gradient.addColorStop(0, auraInner);
      gradient.addColorStop(0.28, auraMid);
      gradient.addColorStop(1, auraOuter);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(f.x, f.y, auraRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(f.x, f.y, coreRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(render);
  };

  rafId = window.requestAnimationFrame(render);

  return () => {
    if (destroyed) return;
    destroyed = true;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
    window.removeEventListener("pointercancel", handlePointerLeave);
    window.removeEventListener("mouseout", handlePointerOut);
    window.removeEventListener("blur", handlePointerLeave);
    window.removeEventListener("resize", syncSize);
    resizeObserver?.disconnect();
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
  };
}

/**
 * Full-viewport Studio Ghibli inspired firefly canvas overlay for React.
 */
export function Fireflies({
  count = 50,
  color = "#c8ff70",
  speed = 0.45,
  maxSize = 3.2,
  interactRadius = 120,
  zIndex = 9999,
  className,
  style,
}: FirefliesProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    return createFireflies(canvas, {
      count,
      color,
      speed,
      maxSize,
      interactRadius,
    });
  }, [count, color, speed, maxSize, interactRadius]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex,
        ...style,
      }}
    />
  );
}
