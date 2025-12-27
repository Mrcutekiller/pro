
import React, { useEffect, useRef } from 'react';

const LiveGraphBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const points: { x: number; y: number }[] = [];
    const maxPoints = 50;
    const spacing = width / maxPoints;

    for (let i = 0; i <= maxPoints; i++) {
      points.push({
        x: i * spacing,
        y: height / 2 + (Math.random() - 0.5) * 100
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.2)';
      ctx.lineWidth = 2;

      points.forEach((p, i) => {
        p.y += (Math.random() - 0.5) * 2;
        if (i === 0) ctx.moveTo(p.x, p.y);
        else {
          const xc = (p.x + points[i - 1].x) / 2;
          const yc = (p.y + points[i - 1].y) / 2;
          ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
        }
      });

      ctx.stroke();

      // Draw floating nodes
      points.forEach((p, i) => {
        if (i % 5 === 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(192, 132, 252, 0.4)';
          ctx.fill();
        }
      });

      requestAnimationFrame(animate);
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    animate();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full -z-10 opacity-30 pointer-events-none" />;
};

export default LiveGraphBackground;
