import React, { useEffect, useRef } from 'react';

const Background3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const drawTerrain = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const time = Date.now() * 0.00003; // Slow movement
      const opacity = 0.08;
      
      // Draw contour lines for depth
      ctx.strokeStyle = `rgba(59, 130, 246, ${opacity})`;
      ctx.lineWidth = 0.8;
      
      const gridSize = 100;
      const amplitude = 25;
      
      // Vertical contour lines
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        for (let y = 0; y < canvas.height; y += 2) {
          const noise1 = Math.sin((x * 0.006) + (y * 0.006) + time) * amplitude;
          const noise2 = Math.cos((x * 0.004) + (y * 0.004) + time * 0.7) * (amplitude * 0.5);
          const pointX = x + noise1 + noise2;
          const pointY = y;
          
          if (y === 0) {
            ctx.moveTo(pointX, pointY);
          } else {
            ctx.lineTo(pointX, pointY);
          }
        }
        ctx.stroke();
      }
      
      // Horizontal contour lines
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x += 2) {
          const noise1 = Math.sin((x * 0.006) + (y * 0.006) + time) * amplitude;
          const noise2 = Math.cos((x * 0.004) + (y * 0.004) + time * 0.7) * (amplitude * 0.5);
          const pointX = x;
          const pointY = y + noise1 + noise2;
          
          if (x === 0) {
            ctx.moveTo(pointX, pointY);
          } else {
            ctx.lineTo(pointX, pointY);
          }
        }
        ctx.stroke();
      }
    };

    const animate = () => {
      drawTerrain();
      requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.1 }}
    />
  );
};

export default Background3D;
