"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./Projects.module.scss";

const LINES = 14;
const POINTS = 60;

// O id do projeto cresce sem limite, mas a frequência precisa ficar numa faixa
// legível — ela se alterna entre 4 valores, e a fase (que não tem esse limite)
// é o que garante um desenho diferente para cada projeto.
function wavePlan(seed) {
  return {
    freq: 1 + (seed % 4) * 0.6,
    phase: seed * 1.7,
  };
}

// Desenha as ondas. "seed" muda o desenho de cada projeto; "time" anima.
function draw(canvas, seed, time) {
  const { freq, phase } = wavePlan(seed);

  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(rect.width * dpr);
  const height = Math.round(rect.height * dpr);

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const palette = getComputedStyle(document.documentElement);
  const primary = palette.getPropertyValue("--color-primary-light").trim();
  const accent = palette.getPropertyValue("--color-accent").trim();
  const surface = palette.getPropertyValue("--color-surface").trim();

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 1.2 * dpr;

  for (let line = 0; line < LINES; line += 1) {
    ctx.beginPath();
    ctx.strokeStyle = line % 3 ? primary : accent;
    ctx.globalAlpha = 0.18 + (line / LINES) * 0.6;

    for (let point = 0; point <= POINTS; point += 1) {
      const x = (point / POINTS) * width;
      const wave = Math.sin(
        point * 0.12 * freq + line * 0.5 + phase + time * 0.0008
      );
      const y =
        height / 2 +
        wave * height * 0.18 * Math.cos(line * 0.3 + phase) +
        (line - LINES / 2) * height * 0.03;

      if (point) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }

    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}

export default function ProjectCover({ seed, active }) {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();

  // Quadro estático — também cobre resize e a volta do prefers-reduced-motion.
  useEffect(() => {
    const canvas = canvasRef.current;
    const render = () => draw(canvas, seed, 0);

    render();
    window.addEventListener("resize", render);
    return () => window.removeEventListener("resize", render);
  }, [seed, reduced]);

  // Anima só enquanto o cartão está sob o cursor.
  useEffect(() => {
    if (!active || reduced) return;

    const canvas = canvasRef.current;
    let frame;

    const loop = (time) => {
      draw(canvas, seed, time);
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [active, reduced, seed]);

  return <canvas ref={canvasRef} className={styles.cover} aria-hidden="true" />;
}
