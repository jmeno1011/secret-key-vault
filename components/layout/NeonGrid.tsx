"use client";

import { useEffect, useRef } from "react";
import { N } from "../../lib/crypto-utils";
import styles from "./NeonGrid.module.css";

export function NeonGrid() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let t = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 38 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0003,
      vy: (Math.random() - 0.5) * 0.0003,
      r: Math.random() * 1.8 + 0.5,
      color: [N.cyan, N.purple, N.pink, N.green][Math.floor(Math.random() * 4)],
      pulse: Math.random() * Math.PI * 2,
    }));

    const draw = () => {
      t += 0.008;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 0.5;
      const cols = 18;
      const rows = 10;
      for (let i = 0; i <= cols; i += 1) {
        const x = (i / cols) * canvas.width;
        const alpha = 0.04 + 0.02 * Math.sin(t + i * 0.3);
        ctx.strokeStyle = `rgba(0,245,255,${alpha})`;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j <= rows; j += 1) {
        const y = (j / rows) * canvas.height;
        const alpha = 0.04 + 0.02 * Math.sin(t + j * 0.5);
        ctx.strokeStyle = `rgba(191,95,255,${alpha})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      particles.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < 0) particle.x = 1;
        if (particle.x > 1) particle.x = 0;
        if (particle.y < 0) particle.y = 1;
        if (particle.y > 1) particle.y = 0;
        particle.pulse += 0.02;

        const px = particle.x * canvas.width;
        const py = particle.y * canvas.height;
        const glow = ctx.createRadialGradient(px, py, 0, px, py, 22 + 8 * Math.sin(particle.pulse));
        glow.addColorStop(0, `${particle.color}88`);
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(px, py, particle.r, 0, Math.PI * 2);
        ctx.fill();
      });

      const sweepX = ((Math.sin(t * 0.4) + 1) / 2) * canvas.width;
      const sweep = ctx.createLinearGradient(sweepX - 120, 0, sweepX + 120, 0);
      sweep.addColorStop(0, "transparent");
      sweep.addColorStop(0.5, "rgba(0,245,255,0.04)");
      sweep.addColorStop(1, "transparent");
      ctx.fillStyle = sweep;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} />;
}
