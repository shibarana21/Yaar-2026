
import React, { useMemo, useEffect, useState } from 'react';

const Background: React.FC = () => {
  const [fireworks, setFireworks] = useState<{ id: number; top: string; left: string; color: string }[]>([]);

  const stars = useMemo(() => {
    return Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 2 + 1}px`,
      duration: `${3 + Math.random() * 5}s`,
      delay: `${Math.random() * 10}s`,
    }));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const id = Date.now();
      const colors = ['#fde047', '#38bdf8', '#fb7185', '#c084fc', '#4ade80'];
      const newFirework = {
        id,
        top: `${20 + Math.random() * 40}%`,
        left: `${10 + Math.random() * 80}%`,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
      setFireworks(prev => [...prev.slice(-4), newFirework]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none bg-[#020617]">
      {/* Moving Starfield */}
      {stars.map((star) => (
        <div
          key={star.id}
          className="star"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            '--duration': star.duration,
            animationDelay: star.delay,
            filter: 'blur(0.5px)'
          } as React.CSSProperties}
        />
      ))}

      {/* Firework Bursts */}
      {fireworks.map((fw) => (
        <div
          key={fw.id}
          className="firework"
          style={{
            top: fw.top,
            left: fw.left,
            filter: `hue-rotate(${Math.random() * 360}deg)`,
            animationDuration: '2.5s'
          } as React.CSSProperties}
        />
      ))}

      {/* Vignette & Color Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_20%,_#020617_100%)]"></div>
      <div className="absolute inset-0 bg-blue-500/5 mix-blend-overlay"></div>
    </div>
  );
};

export default Background;
