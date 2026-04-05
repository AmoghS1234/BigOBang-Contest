import { useRef, useEffect, useMemo } from 'react';

const STAR_COUNT = 280;

const SpaceBackground = () => {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  const stars = useMemo(() =>
    Array.from({ length: STAR_COUNT }).map(() => {
      const depth = Math.random();
      let r, a, spd;
      if (depth > 0.92) {
        r = 1.2 + Math.random() * 1.4;
        a = 0.6 + Math.random() * 0.4;
        spd = 0.0015 + Math.random() * 0.003;
      } else if (depth > 0.45) {
        r = 0.4 + Math.random() * 0.7;
        a = 0.2 + Math.random() * 0.25;
        spd = 0.0008 + Math.random() * 0.0015;
      } else {
        r = 0.15 + Math.random() * 0.35;
        a = 0.07 + Math.random() * 0.12;
        spd = 0.0003 + Math.random() * 0.0008;
      }
      const hue = Math.random();
      let cr = 210, cg = 218, cb = 235;
      if (hue > 0.88) { cr = 240; cg = 210; cb = 180; } 
      else if (hue > 0.75) { cr = 180; cg = 200; cb = 255; }
      return { x: Math.random(), y: Math.random(), r, a, spd, phase: Math.random() * 6.28, cr, cg, cb };
    }), []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');

    let shoots = [];
    let shootElapsed = 0;
    let nextShoot = 1000 + Math.random() * 2000; // MUCH FASTER for testing

    let crafts = [];
    let satellites = [];
    let lastCraftCheck = 0;
    let lastSatCheck = 0;

    let prev = 0;

    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const frame = (t) => {
      const dt = prev ? t - prev : 16;
      prev = t;
      shootElapsed += dt;
      const w = c.width, h = c.height;

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);

      const neb = ctx.createRadialGradient(w * 0.15, h * 0.2, 0, w * 0.15, h * 0.2, w * 0.3);
      neb.addColorStop(0, 'rgba(20, 25, 45, 0.08)');
      neb.addColorStop(1, 'rgba(20, 25, 45, 0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, w, h);

      const neb2 = ctx.createRadialGradient(w * 0.8, h * 0.65, 0, w * 0.8, h * 0.65, w * 0.2);
      neb2.addColorStop(0, 'rgba(30, 15, 35, 0.05)');
      neb2.addColorStop(1, 'rgba(30, 15, 35, 0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        const twinkle = Math.sin(t * s.spd + s.phase) * 0.3 + 0.7;
        const alpha = s.a * twinkle;
        const sx = s.x * w, sy = s.y * h;

        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, 6.28);
        ctx.fillStyle = `rgba(${s.cr},${s.cg},${s.cb},${alpha.toFixed(3)})`;
        ctx.fill();

        if (s.r > 1.3 && s.a > 0.5) {
          ctx.beginPath();
          ctx.arc(sx, sy, s.r * 3, 0, 6.28);
          ctx.fillStyle = `rgba(${s.cr},${s.cg},${s.cb},${(alpha * 0.06).toFixed(3)})`;
          ctx.fill();
        }
      }

      if (shootElapsed > nextShoot) {
        const startX = Math.random() * w * 0.7 + w * 0.1;
        const startY = Math.random() * h * 0.4;
        shoots.push({
          x: startX, y: startY,
          ang: 0.3 + Math.random() * 0.9,
          spd: 5 + Math.random() * 6,
          life: 0, max: 15 + Math.random() * 20,
          len: 50 + Math.random() * 100,
          thick: 0.5 + Math.random() * 0.5,
        });
        shootElapsed = 0;
        nextShoot = 1000 + Math.random() * 2000; // MUCH FASTER
      }
      shoots = shoots.filter(s => {
        s.life++;
        const op = (1 - s.life / s.max);
        if (op <= 0) return false;
        const ex = s.x - Math.cos(s.ang) * s.len;
        const ey = s.y - Math.sin(s.ang) * s.len;
        const g = ctx.createLinearGradient(ex, ey, s.x, s.y);
        g.addColorStop(0, 'rgba(220,225,240,0)');
        g.addColorStop(0.6, `rgba(220,225,240,${op * 0.2})`);
        g.addColorStop(1, `rgba(240,245,255,${op * 0.7})`);
        ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = g; ctx.lineWidth = s.thick; ctx.stroke();
        ctx.beginPath(); ctx.arc(s.x, s.y, s.thick + 0.4, 0, 6.28);
        ctx.fillStyle = `rgba(240,245,255,${op * 0.6})`; ctx.fill();
        s.x += Math.cos(s.ang) * s.spd;
        s.y += Math.sin(s.ang) * s.spd;
        return true;
      });

      // Craft check every 500ms for testing (was 3000ms)
      if (t - lastCraftCheck > 500) {
        lastCraftCheck = t;
        if (Math.random() < 0.3 && crafts.length === 0) { // 30% chance (was 2%)
          const goRight = Math.random() > 0.5;
          crafts.push({
            x: goRight ? -30 : w + 30,
            y: h * 0.05 + Math.random() * h * 0.35,
            spd: (goRight ? 1 : -1) * (0.8 + Math.random() * 0.5), // Faster
            goRight,
            blink: Math.random() * 6.28,
            size: 0.8 + Math.random() * 0.4, // Slightly bigger
          });
        }
      }
      crafts = crafts.filter(ship => {
        ship.x += ship.spd;
        ship.blink += 0.06;
        const sz = ship.size;

        ctx.fillStyle = 'rgba(180,190,210,0.2)';
        ctx.fillRect(ship.x - 3 * sz, ship.y - 0.5 * sz, 6 * sz, 1 * sz);

        if (Math.sin(ship.blink) > 0.2) {
          ctx.beginPath(); ctx.arc(ship.x, ship.y, 0.8 * sz, 0, 6.28);
          ctx.fillStyle = 'rgba(255,80,80,0.8)'; ctx.fill();
          ctx.beginPath(); ctx.arc(ship.x, ship.y, 3 * sz, 0, 6.28);
          ctx.fillStyle = 'rgba(255,80,80,0.1)'; ctx.fill();
        }

        const engineX = ship.goRight ? ship.x - 3 * sz : ship.x + 3 * sz;
        ctx.beginPath(); ctx.arc(engineX, ship.y, 0.6 * sz, 0, 6.28);
        ctx.fillStyle = 'rgba(100,160,255,0.3)'; ctx.fill();

        const trailStart = ship.goRight ? ship.x - 25 * sz : ship.x + 25 * sz;
        const tg = ctx.createLinearGradient(trailStart, ship.y, engineX, ship.y);
        tg.addColorStop(0, 'rgba(150,170,200,0)');
        tg.addColorStop(1, 'rgba(150,170,200,0.08)');
        ctx.beginPath(); ctx.moveTo(trailStart, ship.y); ctx.lineTo(engineX, ship.y);
        ctx.strokeStyle = tg; ctx.lineWidth = 0.5 * sz; ctx.stroke();

        return (ship.goRight && ship.x < w + 50) || (!ship.goRight && ship.x > -50);
      });

      // Satellite check every 1000ms for testing (was 5000ms)
      if (t - lastSatCheck > 1000) {
        lastSatCheck = t;
        if (Math.random() < 0.2 && satellites.length === 0) { // 20% chance (was 1%)
          satellites.push({
            x: -20,
            y: h * 0.1 + Math.random() * h * 0.4,
            spd: 0.4 + Math.random() * 0.2, // Faster
            angle: -0.02 + Math.random() * 0.04,
            flash: 0,
          });
        }
      }
      satellites = satellites.filter(sat => {
        sat.x += sat.spd;
        sat.y += sat.angle;
        sat.flash += 0.03;

        ctx.fillStyle = 'rgba(200,210,230,0.2)';
        ctx.fillRect(sat.x - 1, sat.y - 1, 3, 3);

        ctx.fillStyle = 'rgba(90,130,200,0.2)';
        ctx.fillRect(sat.x - 6, sat.y - 0.5, 4, 1);
        ctx.fillRect(sat.x + 3, sat.y - 0.5, 4, 1);

        if (Math.sin(sat.flash) > 0.85) {
          ctx.beginPath(); ctx.arc(sat.x, sat.y, 3, 0, 6.28);
          ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
          ctx.beginPath(); ctx.arc(sat.x, sat.y, 8, 0, 6.28);
          ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
        }

        return sat.x < w + 30;
      });

      animRef.current = requestAnimationFrame(frame);
    };

    animRef.current = requestAnimationFrame(frame);
    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(animRef.current); };
  }, [stars]);

  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />;
};

export default SpaceBackground;