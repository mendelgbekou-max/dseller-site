import { useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  baseX: number;
  baseY: number;
  speedX: number;
  speedY: number;
  opacity: number;
  twinkleSpeed: number;
  color: string;
}

export function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const [opacityVal, setOpacityVal] = useState(0);
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    // Check mobile (< 768px) and prefers-reduced-motion
    const checkShouldRun = () => {
      const isMobile = window.innerWidth < 768;
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      return !isMobile && !prefersReduced;
    };

    if (!checkShouldRun()) {
      setIsEnabled(false);
      return;
    }

    setIsEnabled(true);

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let width = window.innerWidth;
    let height = window.innerHeight;

    // Dimensions setup with devicePixelRatio
    const resizeCanvas = () => {
      if (!canvas) return;
      if (!checkShouldRun()) {
        setIsEnabled(false);
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // cap at 1.5 for performance
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      initParticles();
    };

    // Color palette in orange/gold/amber tones
    const colors = [
      "rgba(249, 115, 22,", // orange-500
      "rgba(245, 158, 11,", // amber-500
      "rgba(234, 179, 8,",  // yellow-500
      "rgba(217, 119, 6,",  // amber-600
      "rgba(251, 191, 36,", // amber-400
      "rgba(254, 215, 170," // orange-200
    ];

    const initParticles = () => {
      particles = [];
      // Strictly maximum 60 particles on desktop as requested for peak performance
      const particleCount = Math.min(60, Math.floor((width * height) / 18000));

      for (let i = 0; i < particleCount; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const size = Math.random() * 1.5 + 0.4;
        
        const speedX = (Math.random() - 0.5) * 0.12;
        const speedY = -Math.random() * 0.1 - 0.02; // gentle upward drift

        const colorIndex = Math.floor(Math.random() * colors.length);
        const opacity = Math.random() * 0.7 + 0.15;
        const twinkleSpeed = 0.003 + Math.random() * 0.006;

        particles.push({
          x,
          y,
          size,
          baseX: x,
          baseY: y,
          speedX,
          speedY,
          opacity,
          twinkleSpeed,
          color: colors[colorIndex]
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX - width / 2) * 0.04;
      mouseRef.current.y = (e.clientY - height / 2) * 0.04;
    };

    const handleScroll = () => {
      scrollRef.current = window.scrollY * 0.06;
    };

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    resizeCanvas();

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Render space background gradient
      const gradient = ctx.createRadialGradient(
        width / 2,
        height / 2,
        10,
        width / 2,
        height / 2,
        Math.max(width, height)
      );
      gradient.addColorStop(0, "#080300");
      gradient.addColorStop(0.5, "#020100");
      gradient.addColorStop(1, "#000000");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Draw and update stars without expensive shadowBlur
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.opacity += p.twinkleSpeed;
        if (p.opacity > 0.95 || p.opacity < 0.15) {
          p.twinkleSpeed = -p.twinkleSpeed;
        }

        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const depthFactor = p.size * 0.35;
        const parallaxX = mouseRef.current.x * depthFactor;
        const parallaxY = (mouseRef.current.y + scrollRef.current) * depthFactor;

        const drawX = (p.x + parallaxX + width) % width;
        const drawY = (p.y + parallaxY + height) % height;

        ctx.beginPath();
        ctx.arc(drawX, drawY, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.opacity})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const fadeTimer = setTimeout(() => {
      setOpacityVal(0.55); // fond plus discret : moins de points lumineux derrière le texte
    }, 50);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(fadeTimer);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (!isEnabled) {
    return null;
  }

  return (
    <canvas
      id="galaxy-background"
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none -z-50 transition-opacity duration-1000 ease-out"
      style={{ opacity: opacityVal }}
    />
  );
}
