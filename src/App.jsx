import { useEffect, useState, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import HealthConnect from './pages/HealthConnect';
import { AnimatePresence, motion } from 'framer-motion';
import profileImage from './images/profile.png';
import './App.css';
import ScrollNavigator from './components/ScrollNavigator';

/* ==========================================
   BRAND LOGO
========================================== */

function BrandMark({
  className = 'w-24 h-24',
  animateDraw = false,
  loopDraw = false,
  theme = 'dark',
}) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      initial={animateDraw ? 'hidden' : false}
      animate={animateDraw ? 'visible' : undefined}
    >
      <motion.circle
        cx="50"
        cy="50"
        r="34"
        pathLength={1}
        stroke={theme === 'light' ? '#252238' : 'white'}
        strokeWidth="2"
        strokeDasharray="0.70 0.30"
        strokeLinecap="round"
        transform="rotate(-45 50 50)"
        animate={
          loopDraw
            ? { strokeDashoffset: [0, 1, 0] }
            : undefined
        }
        transition={
          loopDraw
            ? { duration: 5, ease: 'linear', repeat: Infinity }
            : undefined
        }
        variants={{
          hidden: { strokeDashoffset: 0.70, opacity: 0 },
          visible: {
            strokeDashoffset: 0,
            opacity: 1,
            transition: { duration: 1.5, ease: 'easeInOut' },
          },
        }}
      />

      <motion.circle
        cx="50"
        cy="50"
        r="23"
        pathLength={1}
        stroke="#a855f7"
        strokeWidth="3"
        strokeDasharray="0.62 0.38"
        strokeLinecap="round"
        transform="rotate(135 50 50)"
        animate={
          loopDraw
            ? { strokeDashoffset: [0, 1, 0] }
            : undefined
        }
        transition={
          loopDraw
            ? { duration: 4, ease: 'linear', repeat: Infinity }
            : undefined
        }
        variants={{
          hidden: { strokeDashoffset: 0.62, opacity: 0 },
          visible: {
            strokeDashoffset: 0,
            opacity: 1,
            transition: {
              duration: 1.3,
              delay: 0.9,
              ease: 'easeInOut',
            },
          },
        }}
      />

      <motion.path
        d="M50 27 L72 50 L50 73 L28 50 Z"
        pathLength={1}
        stroke={theme === 'light' ? '#252238' : 'white'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: {
            pathLength: 1,
            opacity: 1,
            transition: {
              duration: 1.2,
              delay: 1.8,
              ease: 'easeInOut',
            },
          },
        }}
      />

      <motion.circle
        cx="72"
        cy="28"
        r="5"
        fill="#a855f7"
        style={{ transformOrigin: '72px 28px' }}
        variants={{
          hidden: { scale: 0, opacity: 0 },
          visible: {
            scale: 1,
            opacity: 1,
            transition: {
              duration: 0.5,
              delay: 2.8,
              type: 'spring',
              stiffness: 200,
            },
          },
        }}
      />
    </motion.svg>
  );
}

/* ==========================================
   GRAVITY HEX CRYSTAL CURSOR
========================================== */

function CrystalCursor() {
  const cursorRef = useRef(null);
  const canvasRef = useRef(null);

  const pointer = useRef({
    x: -1000,
    y: -1000,
    targetX: -1000,
    targetY: -1000,
    visible: false,
    initialized: false,
  });

  const coreRef = useRef(null);
  const connectionsRef = useRef([]);
  const nodesRef = useRef([]);

  const corners = [
    [50, 7],
    [87, 28.5],
    [87, 71.5],
    [50, 93],
    [13, 71.5],
    [13, 28.5],
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    const cursor = cursorRef.current;

    if (!canvas || !cursor) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const spacing = 42;
    const influenceRadius = 175;
    const distortionStrength = 38;

    const echoes = [];
    const particles = [];

    let lastTrailPoint = null;
    let lastEchoTime = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointerMove = (event) => {
      if (event.pointerType !== 'mouse') return;

      const p = pointer.current;

      if (!p.initialized) {
        p.x = event.clientX;
        p.y = event.clientY;
        p.initialized = true;
      }

      p.targetX = event.clientX;
      p.targetY = event.clientY;
      p.visible = true;
    };

    const handlePointerLeave = () => {
      pointer.current.visible = false;
      pointer.current.targetX = -1000;
      pointer.current.targetY = -1000;
    };

    const handleWindowBlur = () => {
      pointer.current.visible = false;
    };

    const distortPoint = (x, y, px, py) => {
      const dx = x - px;
      const dy = y - py;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance >= influenceRadius || distance < 0.001) {
        return { x, y };
      }

      const influence = Math.pow(
        1 - distance / influenceRadius,
        2
      );

      const displacement = distortionStrength * influence;

      return {
        x: x + (dx / distance) * displacement,
        y: y + (dy / distance) * displacement,
      };
    };

    const drawGridLine = (vertical, fixed, px, py) => {
      const length = vertical ? height : width;
      const steps = Math.ceil(length / 8);

      ctx.beginPath();

      for (let i = 0; i <= steps; i++) {
        const along = (i / steps) * length;
        const originalX = vertical ? fixed : along;
        const originalY = vertical ? along : fixed;

        const point = distortPoint(
          originalX,
          originalY,
          px,
          py
        );

        if (i === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      }

      ctx.stroke();
    };

    const createEcho = (x, y, speed) => {
      echoes.push({
        x,
        y,
        life: 1,
        size: 15 + Math.random() * 4,
        rotation: (Math.random() - 0.5) * 0.25,
      });

      const particleCount = Math.min(
        7,
        2 + Math.floor(speed / 4)
      );

      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const velocity = 0.5 + Math.random() * 2.5;

        particles.push({
          x: x + (Math.random() - 0.5) * 15,
          y: y + (Math.random() - 0.5) * 15,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          size: 1.5 + Math.random() * 3,
          life: 1,
          decay: 0.018 + Math.random() * 0.025,
          rotation: Math.random() * Math.PI,
          rotationSpeed: (Math.random() - 0.5) * 0.12,
        });
      }

      if (echoes.length > 12) echoes.shift();
      if (particles.length > 100) particles.splice(0, 10);
    };

    const drawTrail = () => {
      const portfolio = canvas.closest('.portfolio-bg');
      const lightMode = portfolio?.classList.contains('theme-light');

      for (let i = echoes.length - 1; i >= 0; i--) {
        const echo = echoes[i];
        echo.life -= 0.025;

        if (echo.life <= 0) {
          echoes.splice(i, 1);
          continue;
        }

        const alpha = echo.life * (lightMode ? 0.48 : 0.65);

        ctx.save();
        ctx.translate(echo.x, echo.y);
        ctx.rotate(echo.rotation);
        ctx.beginPath();

        for (let j = 0; j < 6; j++) {
          const angle = (Math.PI / 3) * j - Math.PI / 2;
          const x = Math.cos(angle) * echo.size;
          const y = Math.sin(angle) * echo.size;

          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.closePath();

        ctx.strokeStyle = lightMode
          ? `rgba(126, 67, 180, ${alpha})`
          : `rgba(192, 132, 252, ${alpha})`;

        ctx.lineWidth = 1.2;
        ctx.shadowBlur = 8 * echo.life;
        ctx.shadowColor = '#a855f7';
        ctx.stroke();
        ctx.restore();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];

        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.985;
        particle.vy *= 0.985;
        particle.rotation += particle.rotationSpeed;
        particle.life -= particle.decay;

        if (particle.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.globalAlpha = particle.life;

        ctx.fillStyle = lightMode ? '#925bc4' : '#c084fc';
        ctx.shadowBlur = 7 * particle.life;
        ctx.shadowColor = '#a855f7';

        ctx.fillRect(
          -particle.size / 2,
          -particle.size / 2,
          particle.size,
          particle.size
        );

        ctx.restore();
      }
    };

    const animate = () => {
      const p = pointer.current;

      p.x += (p.targetX - p.x) * 0.22;
      p.y += (p.targetY - p.y) * 0.22;

      cursor.style.transform =
        `translate3d(${p.x}px, ${p.y}px, 0)`;

      cursor.style.opacity = p.visible ? '1' : '0';

      const velocityX = p.targetX - p.x;
      const velocityY = p.targetY - p.y;

      const innerX = Math.max(
        23,
        Math.min(77, 50 - velocityX * 1.8)
      );

      const innerY = Math.max(
        23,
        Math.min(77, 50 - velocityY * 1.8)
      );

      if (coreRef.current) {
        coreRef.current.setAttribute('cx', innerX);
        coreRef.current.setAttribute('cy', innerY);
      }

      connectionsRef.current.forEach((line, index) => {
        if (!line) return;
        line.setAttribute('x1', innerX);
        line.setAttribute('y1', innerY);
        line.setAttribute('x2', corners[index][0]);
        line.setAttribute('y2', corners[index][1]);
      });

      nodesRef.current.forEach((node, index) => {
        if (!node) return;
        const [x, y] = corners[index];

        node.setAttribute('cx', x + (innerX - 50) * 0.08);
        node.setAttribute('cy', y + (innerY - 50) * 0.08);
      });

      if (p.visible) {
        const now = performance.now();

        if (lastTrailPoint) {
          const dx = p.x - lastTrailPoint.x;
          const dy = p.y - lastTrailPoint.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          const speed = Math.sqrt(
            velocityX * velocityX +
            velocityY * velocityY
          );

          if (distance > 11 && now - lastEchoTime > 35) {
            createEcho(p.x, p.y, speed);
            lastTrailPoint = { x: p.x, y: p.y };
            lastEchoTime = now;
          }
        } else {
          lastTrailPoint = { x: p.x, y: p.y };
        }
      } else {
        lastTrailPoint = null;
      }

      ctx.clearRect(0, 0, width, height);

      const portfolio = canvas.closest('.portfolio-bg');
      const lightMode = portfolio?.classList.contains('theme-light');

      ctx.strokeStyle = lightMode
        ? 'rgba(126, 87, 166, 0.16)'
        : 'rgba(168, 85, 247, 0.19)';

      ctx.lineWidth = 0.7;

      const px = p.visible ? p.x : -1000;
      const py = p.visible ? p.y : -1000;

      for (let x = 0; x <= width; x += spacing) {
        drawGridLine(true, x, px, py);
      }

      for (let y = 0; y <= height; y += spacing) {
        drawGridLine(false, y, px, py);
      }

      drawTrail();
      frameId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('resize', resize);

    resize();
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="crystal-grid-canvas"
        aria-hidden="true"
      />

      <div
        ref={cursorRef}
        className="crystal-cursor"
        aria-hidden="true"
      >
        <svg viewBox="0 0 100 100" className="crystal-svg">
          <polygon
            points="50,7 87,28.5 87,71.5 50,93 13,71.5 13,28.5"
            className="crystal-outline"
          />

          {corners.map(([x, y], index) => (
            <line
              key={index}
              ref={(element) => {
                connectionsRef.current[index] = element;
              }}
              x1="50"
              y1="50"
              x2={x}
              y2={y}
              className="crystal-connection"
            />
          ))}

          <circle
            ref={coreRef}
            cx="50"
            cy="50"
            r="4"
            className="crystal-core"
          />

          {corners.map(([x, y], index) => (
            <circle
              key={index}
              ref={(element) => {
                nodesRef.current[index] = element;
              }}
              cx={x}
              cy={y}
              r="2.2"
              className="crystal-node"
            />
          ))}
        </svg>
      </div>
    </>
  );
}

/* ==========================================
   HOMEPAGE ANIMATION VARIANTS
========================================== */

const itemVariants = {
  hidden: {
    opacity: 0,
    x: -12,
    filter: 'blur(7px)',
  },
  visible: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.95,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};
/* ==========================================
   PREMIUM POINTER EFFECTS
========================================== */

function PremiumPointerEffects({ enabled }) {
  useEffect(() => {
    if (!enabled) return;

    const portfolio = document.querySelector('.portfolio-bg');
    if (!portfolio) return;

    // Follow the mouse with a soft spotlight
    const handlePointerMove = (event) => {
      if (event.pointerType !== 'mouse') return;

      portfolio.style.setProperty(
        '--spotlight-x',
        `${event.clientX}px`
      );

      portfolio.style.setProperty(
        '--spotlight-y',
        `${event.clientY}px`
      );
    };

    // Magnetic movement and card tilt
    const magneticItems = portfolio.querySelectorAll('[data-magnetic]');
    const tiltItems = portfolio.querySelectorAll('[data-tilt]');

    const handleMagneticMove = (event) => {
      const rect = event.currentTarget.getBoundingClientRect();

      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      event.currentTarget.style.setProperty(
        '--mag-x',
        `${x * 0.10}px`
      );

      event.currentTarget.style.setProperty(
        '--mag-y',
        `${y * 0.10}px`
      );
    };

    const resetMagnetic = (event) => {
      event.currentTarget.style.setProperty('--mag-x', '0px');
      event.currentTarget.style.setProperty('--mag-y', '0px');
    };

    const handleTiltMove = (event) => {
      const rect = event.currentTarget.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      const rotateY = (x - 0.5) * 8;
      const rotateX = (0.5 - y) * 8;

      event.currentTarget.style.setProperty(
        '--tilt-x',
        `${rotateY}deg`
      );

      event.currentTarget.style.setProperty(
        '--tilt-y',
        `${rotateX}deg`
      );
    };

    const resetTilt = (event) => {
      event.currentTarget.style.setProperty('--tilt-x', '0deg');
      event.currentTarget.style.setProperty('--tilt-y', '0deg');
    };

    window.addEventListener('pointermove', handlePointerMove);

    magneticItems.forEach((item) => {
      item.addEventListener('pointermove', handleMagneticMove);
      item.addEventListener('pointerleave', resetMagnetic);
    });

    tiltItems.forEach((item) => {
      item.addEventListener('pointermove', handleTiltMove);
      item.addEventListener('pointerleave', resetTilt);
    });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);

      magneticItems.forEach((item) => {
        item.removeEventListener('pointermove', handleMagneticMove);
        item.removeEventListener('pointerleave', resetMagnetic);
      });

      tiltItems.forEach((item) => {
        item.removeEventListener('pointermove', handleTiltMove);
        item.removeEventListener('pointerleave', resetTilt);
      });
    };
  }, [enabled]);

  return null;
}
/* ==========================================
   MAIN APP
========================================== */

function HomePage() {
  const [introDone, setIntroDone] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState('home');

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('portfolio-theme') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  // Open the navigation when the pointer approaches the top edge.
  // Keep it open while the pointer is interacting with the panel.
  useEffect(() => {
    if (!introDone) return;

    const handlePointerMove = (event) => {
      if (event.pointerType !== 'mouse') return;

      const panel = document.querySelector('.floating-nav-panel');
      const panelRect = panel?.getBoundingClientRect();

      const pointerInsidePanel =
        panelRect &&
        event.clientX >= panelRect.left &&
        event.clientX <= panelRect.right &&
        event.clientY >= panelRect.top &&
        event.clientY <= panelRect.bottom;

      if (event.clientY <= 120 || pointerInsidePanel) {
        setNavOpen(true);
      } else {
        setNavOpen(false);
      }
    };

    const handlePointerLeave = () => {
      setNavOpen(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [introDone]);

  // Track the chapter currently visible on screen
  useEffect(() => {
    const sections = document.querySelectorAll('[data-chapter]');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.dataset.chapter);
          }
        });
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let progressInterval;

    const startLoading = setTimeout(() => {
      progressInterval = setInterval(() => {
        setProgress((current) => {
          if (current >= 100) {
            clearInterval(progressInterval);
            return 100;
          }

          return current + 1;
        });
      }, 42);
    }, 3900);

    const finishIntro = setTimeout(() => {
      setIntroDone(true);
    }, 9000);

    return () => {
      clearTimeout(startLoading);
      clearTimeout(finishIntro);
      clearInterval(progressInterval);
    };
  }, []);

  const toggleTheme = () => {
    setTheme((current) => current === 'dark' ? 'light' : 'dark');
  };

  const chapters = [
    { id: 'home', number: '01', label: 'Home' },
    { id: 'about', number: '02', label: 'About' },
    { id: 'journey', number: '03', label: 'Journey' },
    { id: 'experience', number: '04', label: 'Experience' },
    { id: 'certifications', number: '05', label: 'Certifications' },
    { id: 'projects', number: '06', label: 'Projects' },
    { id: 'skills', number: '07', label: 'Skills' },
    { id: 'beyond', number: '08', label: 'Beyond Code' },
    { id: 'contact', number: '09', label: 'Contact' },
  ];

  const scrollToChapter = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div
      className={`portfolio-bg min-h-screen theme-transition ${
        theme === 'light' ? 'theme-light' : 'theme-dark'
      }`}
    >
      {/* Cursor and interactive effects are now handled globally in AppRoutes */}

      {/* INTRO SCREEN */}
      <AnimatePresence>
        {!introDone && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#07070a]"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.015,
              filter: 'blur(8px)',
              transition: {
                duration: 1.45,
                ease: [0.22, 1, 0.36, 1],
              },
            }}
          >
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
                backgroundSize: '55px 55px',
                maskImage:
                  'radial-gradient(ellipse at center, black, transparent 75%)',
              }}
            />

            <motion.div
              className="absolute w-[500px] h-[500px] rounded-full bg-purple-700/20 blur-[130px]"
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{
                scale: [0.2, 1.2, 1],
                opacity: [0, 0.8, 0.5],
              }}
              transition={{ duration: 3 }}
            />

            <motion.div
              className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400 to-transparent"
              initial={{ top: '20%', opacity: 0 }}
              animate={{
                top: ['20%', '80%'],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 2.5,
                ease: 'easeInOut',
              }}
            />

            <motion.div
              className="relative z-10 flex flex-col items-center"
              exit={{
                opacity: 0,
                y: -10,
                scale: 0.985,
                filter: 'blur(6px)',
                transition: {
                  duration: 0.9,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
            >
              <motion.p
                className="absolute -top-20 whitespace-nowrap text-[9px] tracking-[0.4em] text-purple-300/70"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                SYSTEM / INITIALIZING
              </motion.p>

              <motion.div
                initial={{ opacity: 1, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  duration: 1.2,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <BrandMark
                  className="w-28 h-28 md:w-36 md:h-36"
                  animateDraw={true}
                />
              </motion.div>

              <motion.h2
                className="mt-10 text-2xl md:text-3xl font-semibold tracking-[0.35em]"
                initial={{
                  opacity: 0,
                  y: 20,
                  filter: 'blur(10px)',
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: 'blur(0px)',
                }}
                transition={{
                  delay: 2.6,
                  duration: 1.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                ARJUN R
              </motion.h2>

              <motion.p
                className="mt-5 text-[9px] md:text-xs text-gray-400 tracking-[0.35em]"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 3.5,
                  duration: 0.9,
                }}
              >
                LEARN  CREATE  EVOLVE
              </motion.p>

              <motion.div
                className="mt-10 w-64 md:w-80"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 3.9,
                  duration: 0.6,
                }}
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[8px] tracking-[0.3em] text-purple-300">
                    INITIALIZING EXPERIENCE
                  </span>

                  <span className="text-xs font-mono text-purple-300 tabular-nums">
                    {String(progress).padStart(3, '0')}%
                  </span>
                </div>

                <div className="flex gap-[3px] h-[5px]">
                  {Array.from({ length: 32 }).map((_, index) => (
                    <motion.div
                      key={index}
                      className="flex-1"
                      animate={{
                        backgroundColor:
                          progress >= ((index + 1) / 32) * 100
                            ? '#a855f7'
                            : 'rgba(255,255,255,0.08)',
                        boxShadow:
                          progress >= ((index + 1) / 32) * 100
                            ? '0 0 9px rgba(168,85,247,0.8)'
                            : 'none',
                      }}
                      transition={{ duration: 0.15 }}
                    />
                  ))}
                </div>

                <div className="flex justify-between mt-3">
                  <span className="text-[7px] tracking-[0.2em] text-gray-600">
                    {progress === 100 ? 'SYSTEM READY' : 'SYSTEM INITIALIZING'}
                  </span>

                  <span className="text-[7px] tracking-[0.2em] text-gray-600">
                    AR_SYSTEM 
                  </span>
                </div>
              </motion.div>
            </motion.div>

            <div className="absolute bottom-8 left-8 text-[8px] tracking-[0.2em] text-gray-600">
              AR 
            </div>

            <div className="absolute bottom-8 right-8 text-[8px] tracking-[0.2em] text-gray-600">
              DIGITAL PORTFOLIO
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING BRAND LOGO */}
<motion.a
  href="#"
  className="floating-brand"
  style={{ width: '84px', height: '84px' }}
  aria-label="Arjun home"
  onClick={(event) => {
    if (window.matchMedia('(hover: none)').matches) {
      event.preventDefault();
      setNavOpen((current) => !current);
    }
  }}
  initial={{ opacity: 0, y: -12 }}
  animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
  transition={{ duration: 0.8 }}
>
  <BrandMark
    className="w-16 h-16 md:w-20 md:h-20"
    theme={theme}
  />
</motion.a>

{/* SLIDING NAVIGATION PANEL */}
<motion.nav
  className="floating-nav-panel"
  style={{
    background: 'transparent',
    border: 'none',
    boxShadow: 'none',
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
  }}
  initial={{ y: "-110%" }}
  animate={{
    y: introDone && navOpen ? "0%" : "-110%",
  }}
  transition={{
    duration: 0.65,
    ease: [0.22, 1, 0.36, 1],
  }}
  onPointerEnter={() => setNavOpen(true)}
>
  <div className="floating-nav-content">

    <div className="nav-logo-space" />

    <div className="floating-nav-links">
      <a href="#" className="nav-hover" data-text="Home"><span>Home</span></a>
      <a href="#about" className="nav-hover" data-text="About"><span>About</span></a>
      <a href="#projects" className="nav-hover" data-text="Projects"><span>Projects</span></a>
      <a href="#skills" className="nav-hover" data-text="Skills"><span>Skills</span></a>
      <a href="#contact" className="nav-hover" data-text="Contact"><span>Contact</span></a>
    </div>

    <a href="#contact" className="nav-hover nav-connect-link">
      <span>LET'S CONNECT ↗</span>
    </a>

    <button
      onClick={toggleTheme}
      className={`theme-switch ${theme === 'light' ? 'is-light' : ''}`}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      aria-pressed={theme === 'light'}
      type="button"
    >
      <span className="theme-switch-track">
        <motion.span
          className="theme-switch-thumb"
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        >
          {theme === 'dark' ? '☾' : '☀'}
        </motion.span>
      </span>
      <span className="theme-switch-label">
        {theme === 'dark' ? 'DARK' : 'LIGHT'}
      </span>
    </button>

  </div>
</motion.nav>

{/* BOTTOM-RIGHT THEME TOGGLE */}
<AnimatePresence>
  {introDone && !navOpen && (
    <motion.div
      className="floating-theme-toggle fixed bottom-6 right-6 z-40"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      transition={{ duration: 0.3 }}
    >
      <button
        onClick={toggleTheme}
        className={`theme-switch floating-theme-switch ${
          theme === 'light' ? 'is-light' : ''
        }`}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        aria-pressed={theme === 'light'}
        type="button"
      >
        <span className="theme-switch-track">
          <motion.span className="theme-switch-thumb" layout>
            {theme === 'dark' ? '☾' : '☀'}
          </motion.span>
        </span>
        <span className="theme-switch-label">
          {theme === 'dark' ? 'DARK' : 'LIGHT'}
        </span>
      </button>
    </motion.div>
  )}
</AnimatePresence>

      {/* HOMEPAGE — continued in Part 3 */}
            {/* HOMEPAGE */}
      <motion.main
        id="home"
        data-chapter="home"
        className={`relative max-w-[1400px] mx-auto px-6 md:px-12 pt-12 md:pt-20 pb-24 overflow-hidden ${
          introDone ? '' : 'homepage-hidden'
        }`}
        initial="hidden"
        animate={introDone ? 'visible' : 'hidden'}
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.12,
              delayChildren: 0.08,
            },
          },
        }}
      >
        {/* TOP LABELS */}
        <motion.div
          className="flex justify-end md:justify-between items-center pl-20 md:pl-0 text-[9px] md:text-[10px] tracking-[0.25em] text-gray-500 uppercase mb-16"
          variants={itemVariants}
        >
          <span className="hidden sm:block">PORTFOLIO</span>
          <span className="hidden sm:block">
            ALWAYS IN PROGRESS
          </span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            AVAILABLE TO EXPLORE
          </span>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center">
          {/* INTRODUCTION */}
          <motion.section
            className="lg:col-span-7 relative z-10"
            variants={{
              hidden: { opacity: 0, x: -25, filter: 'blur(8px)' },
              visible: {
                opacity: 1,
                x: 0,
                filter: 'blur(0px)',
                transition: {
                  duration: 1.1,
                  staggerChildren: 0.12,
                },
              },
            }}
            initial="hidden"
            animate={introDone ? 'visible' : 'hidden'}
          >
            <motion.p
              variants={itemVariants}
              className="text-purple-400 text-xs md:text-sm tracking-[0.35em] uppercase mb-7"
            >
              Hello, I'm Arjun
            </motion.p>

            <motion.h1
              className="text-[clamp(4.5rem,11vw,9.5rem)] leading-[0.82] font-bold tracking-[-0.075em] mb-8"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.18 },
                },
              }}
            >
              {['CURIOUS', 'MINDS.', 'BUILDING.'].map((word, index) => (
                <motion.span
                  key={word}
                  className={`block ${index === 1 ? 'text-purple-500' : ''}`}
                  variants={{
                    hidden: {
                      opacity: 0,
                      x: index % 2 === 0 ? -30 : 30,
                      filter: 'blur(9px)',
                    },
                    visible: {
                      opacity: 1,
                      x: 0,
                      filter: 'blur(0px)',
                      transition: { duration: 0.9 },
                    },
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </motion.h1>

            <motion.div
              variants={itemVariants}
              className="w-20 h-[2px] bg-purple-500 mb-7"
            />

            <motion.h2
              variants={itemVariants}
              className="text-lg md:text-xl text-gray-200 mb-5 font-medium"
            >
              Final Year B.Tech Computer Science Student
            </motion.h2>

            <motion.p
              variants={itemVariants}
              className="text-gray-400 text-sm md:text-base leading-8 max-w-xl mb-9"
            >
              Exploring web development, software engineering and
              emerging technologies. I enjoy learning through
              experimentation, building projects and turning ideas
              into practical solutions.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-wrap gap-4"
            >
              <motion.a
                href="#projects"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                className="bg-purple-600 hover:bg-purple-500 px-7 py-4 text-xs tracking-widest font-semibold transition"
              >
                EXPLORE PROJECTS ↗
              </motion.a>

              <motion.a
                href="#contact"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                className="border border-white/20 hover:border-purple-400 px-7 py-4 text-xs tracking-widest transition"
              >
                GET IN TOUCH
              </motion.a>
            </motion.div>
          </motion.section>

          {/* PROFILE VISUAL */}
          <motion.section
            className="lg:col-span-5 relative flex justify-center items-center min-h-[400px] md:min-h-[540px]"
            variants={{
              hidden: { opacity: 0, x: 25, filter: 'blur(8px)' },
              visible: {
                opacity: 1,
                x: 0,
                filter: 'blur(0px)',
                transition: {
                  duration: 1.3,
                  staggerChildren: 0.15,
                },
              },
            }}
          >
            <motion.div
              className="absolute w-[310px] h-[310px] md:w-[430px] md:h-[430px] rounded-full border border-purple-500/20"
              variants={itemVariants}
              animate={{ rotate: 360 }}
              transition={{
                rotate: {
                  duration: 45,
                  repeat: Infinity,
                  ease: 'linear',
                },
              }}
            />

            <motion.div
              className="absolute w-[350px] h-[350px] md:w-[480px] md:h-[480px] rounded-full border border-dashed border-white/10"
              variants={itemVariants}
              animate={{ rotate: -360 }}
              transition={{
                rotate: {
                  duration: 65,
                  repeat: Infinity,
                  ease: 'linear',
                },
              }}
            />

            <motion.div
              className="relative w-64 h-80 md:w-[330px] md:h-[420px] p-[2px] bg-gradient-to-br from-purple-400 via-purple-700 to-transparent shadow-[0_0_80px_rgba(124,58,237,0.18)]"
              variants={{
                hidden: {
                  opacity: 0,
                  scale: 0.85,
                  x: 20,
                  filter: 'blur(10px)',
                },
                visible: {
                  opacity: 1,
                  scale: 1,
                  x: 0,
                  filter: 'blur(0px)',
                  transition: { duration: 1.3 },
                },
              }}
              animate={{ y: [0, -10, 0] }}
              transition={{
                y: {
                  duration: 5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
            >
              <div className="w-full h-full overflow-hidden bg-[#111116]">
                <img
                  src={profileImage}
                  alt="Arjun R"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="absolute top-8 right-0 md:right-4 border border-white/10 bg-black/50 backdrop-blur-md px-4 py-3"
            >
              <p className="text-[9px] tracking-[0.2em] text-gray-500">
                IDENTITY
              </p>
              <p className="text-xs text-purple-300 mt-1">
                ARJUN_R 
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="absolute bottom-8 left-0 md:left-2 border border-white/10 bg-black/50 backdrop-blur-md px-4 py-3"
            >
              <p className="text-[9px] tracking-[0.2em] text-gray-500">
                CURRENT STATUS
              </p>
              <p className="text-xs text-gray-200 mt-1">
                LEARNING / BUILDING
              </p>
            </motion.div>

            <motion.span
              variants={itemVariants}
              className="absolute top-1/2 -right-2 md:right-0 text-[9px] tracking-[0.3em] text-purple-400 [writing-mode:vertical-rl]"
            >
              DIGITAL EXPLORATION
            </motion.span>
          </motion.section>
        </div>

        {/* BOTTOM INFORMATION */}
        <motion.div
          className="mt-24 pt-6 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6"
          variants={{
            hidden: { opacity: 0, y: 20, filter: 'blur(8px)' },
            visible: {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              transition: {
                duration: 1.2,
                staggerChildren: 0.12,
              },
            },
          }}
        >
          {[
            ['01 / BASE', 'Kerala, India'],
            ['02 / EDUCATION', 'B.Tech / CSE'],
            ['03 / INTERESTS', 'Web / Software'],
            ['04 / PHILOSOPHY', 'Learn by building.'],
          ].map(([label, value], index) => (
            <motion.div key={label} variants={itemVariants}>
              <p className="text-[9px] tracking-[0.25em] text-gray-500 mb-2">
                {label}
              </p>
              <p
                className={`text-sm ${
                  index === 3 ? 'text-purple-300' : 'text-gray-200'
                }`}
              >
                {value}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </motion.main>

      {/* ======================================
          CHAPTER 02 — ABOUT
      ====================================== */}
      <section id="about" data-chapter="about" className="chapter-section">
        <div className="chapter-inner">
          <div className="chapter-heading">
            <span className="chapter-index">02 / A LITTLE ABOUT ME</span>
            <span className="chapter-line" />
          </div>

          <div className="about-layout">
            <div className="about-main">
              <p className="chapter-eyebrow">THE PERSON BEHIND THE SCREEN</p>
              <h2 className="chapter-title">
                Curious since
                <br />
                <span className="gradient-text">the beginning.</span>
              </h2>

              <p className="chapter-description">
                I'm Arjun, a Computer Science and Engineering student with
                a long-standing curiosity about computers and technology.
                It started with gaming — what began as an interest in video
                games gradually grew into curiosity about the computers and
                devices behind them.
              </p>

              <p className="chapter-description">
                I enjoy building things, exploring ideas and solving
                problems. I'm still learning, and I don't always know how
                something works before I start. But I'm willing to
                experiment, figure things out and learn along the way.
              </p>

              <p className="chapter-description">
                Even this portfolio is part of that process. I started
                with very little web development knowledge, using AI as a
                learning companion while building it myself. I'm still
                discovering my strengths, the career path I want to pursue
                and the person I want to become.
              </p>
            </div>

            <div className="about-side">
              <div className="about-stat-card">
                <span className="card-corner">✳</span>
                <p className="mini-label">WHAT SPARKED IT</p>
                <h3>Gaming & technology</h3>
                <p>
                  An early interest in games grew into curiosity about
                  computers, devices and how things work.
                </p>
              </div>

              <div className="about-stat-card">
                <span className="card-corner">↗</span>
                <p className="mini-label">MY APPROACH</p>
                <h3>Learn by building</h3>
                <p>
                  Start with an idea, explore what it takes, experiment
                  and keep learning through the process.
                </p>
              </div>
            </div>
          </div>

          <div className="about-bottom-strip">
            <span>CURIOUS BY NATURE</span>
            <span>LEARNING BY DOING</span>
            <span>STILL DISCOVERING</span>
          </div>
        </div>
      </section>

      {/* ======================================
          CHAPTER 03 — JOURNEY
      ====================================== */}
      <section id="journey" data-chapter="journey" className="chapter-section">
        <div className="chapter-inner">
          <div className="chapter-heading">
            <span className="chapter-index">03 / THE JOURNEY</span>
            <span className="chapter-line" />
          </div>

          <p className="chapter-eyebrow">A CONTINUOUS PROCESS</p>
          <h2 className="chapter-title">
            Every step
            <br />
            <span className="gradient-text">teaches something.</span>
          </h2>

          <p className="chapter-description journey-intro">
            From starting my degree to learning through projects, each
            experience has added something to the journey.
          </p>

          <div className="journey-timeline">
            <div className="timeline-item">
              <div className="timeline-marker">01</div>
              <div className="timeline-content">
                <span className="timeline-date">2023 — THE BEGINNING</span>
                <h3>Started with computer science</h3>
                <p>
                  Began my B.Tech in Computer Science and Engineering.
                  It was the start of a new chapter, building my
                  foundations in programming and core computing concepts.
                </p>
              </div>
              <span className="timeline-status">FOUNDATIONS</span>
            </div>

            <div className="timeline-item">
              <div className="timeline-marker">02</div>
              <div className="timeline-content">
                <span className="timeline-date">PROJECT EXPERIENCE</span>
                <h3>HealthConnect</h3>
                <p>
                  A team mini project focused on a web-based hospital
                  information portal. It gave me an opportunity to explore
                  how a web application comes together, from its interface
                  to backend and database components.
                </p>
              </div>
              <span className="timeline-status">MINI PROJECT</span>
            </div>

            <div className="timeline-item">
              <div className="timeline-marker">03</div>
              <div className="timeline-content">
                <span className="timeline-date">2026–27 — FINAL YEAR</span>
                <h3>IoT Network Intrusion Detection</h3>
                <p>
                  Working on a graph-based approach to identifying
                  malicious network traffic. The project explores feature
                  analysis, Graph Attention Networks and community
                  detection for intrusion detection in IoT networks.
                </p>
              </div>
              <span className="timeline-status">IN PROGRESS</span>
            </div>

            <div className="timeline-item">
              <div className="timeline-marker">04</div>
              <div className="timeline-content">
                <span className="timeline-date">WHAT'S NEXT</span>
                <h3>Keep learning. Keep building.</h3>
                <p>
                  I'm still exploring the areas I enjoy, strengthening my
                  fundamentals and looking forward to learning through
                  new projects and experiences.
                </p>
              </div>
              <span className="timeline-status">ONGOING</span>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          CHAPTER 04 — EXPERIENCE
      ====================================== */}
      <section id="experience" data-chapter="experience" className="chapter-section">
        <div className="chapter-inner">
          <div className="chapter-heading">
            <span className="chapter-index">04 / EXPERIENCE</span>
            <span className="chapter-line" />
          </div>

          <p className="chapter-eyebrow">LEARNING BEYOND THE CLASSROOM</p>
          <h2 className="chapter-title">
            First steps into
            <br />
            <span className="gradient-text">the professional world.</span>
          </h2>

          <p className="chapter-description journey-intro">
            An opportunity to connect what I learn with a real-world
            development environment.
          </p>

          <div className="journey-timeline">
            <div className="timeline-item">
              <div className="timeline-marker">01</div>
              <div className="timeline-content">
                <span className="timeline-date">13–26 JUNE 2025 · 2 WEEKS</span>
                <h3>Full Stack Web Development Intern</h3>
                <p>
                  Completed a two-week internship at Fawstech Innovation,
                  Ernakulam, gaining introductory exposure to full-stack
                  web development and the process of working in a
                  professional setting.
                </p>
              </div>
              <span className="timeline-status">INTERNSHIP</span>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          CHAPTER 05 — CERTIFICATIONS & LEARNING
      ====================================== */}
      <section id="certifications" data-chapter="certifications" className="chapter-section">
        <div className="chapter-inner">
          <div className="chapter-heading">
            <span className="chapter-index">05 / CERTIFICATIONS & LEARNING</span>
            <span className="chapter-line" />
          </div>

          <p className="chapter-eyebrow">COURSES & CONTINUOUS LEARNING</p>
          <h2 className="chapter-title">
            Knowledge grows
            <br />
            <span className="gradient-text">one step at a time.</span>
          </h2>

          <p className="chapter-description skills-intro">
            Short courses and structured learning experiences that have
            helped me explore areas beyond my regular coursework.
          </p>

          <div className="skills-grid">
            <div className="skill-card">
              <span className="skill-number">01</span>
              <h3>Cybersecurity Add-on Course</h3>
              <p className="chapter-description">Facein Technologies</p>
              <div className="skill-list">
                <span>Five-day add-on course</span>
                <span>29 July – 5 August 2024</span>
              </div>
            </div>

            <div className="skill-card">
              <span className="skill-number">02</span>
              <h3>Programming in Java</h3>
              <p className="chapter-description">NPTEL</p>
              <div className="skill-list">
                <span>Online course</span>
                <span>Course completed</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          CHAPTER 06 — PROJECTS
      ====================================== */}
      <section id="projects" data-chapter="projects" className="chapter-section">
        <div className="chapter-inner">
          <div className="chapter-heading">
            <span className="chapter-index">06 / SELECTED PROJECTS</span>
            <span className="chapter-line" />
          </div>

          <p className="chapter-eyebrow">IDEAS TURNED INTO WORK</p>
          <h2 className="chapter-title">
            Things I've
            <br />
            <span className="gradient-text">worked on.</span>
          </h2>

          <div className="project-grid">
            <article className="project-card">
              <Link to="/projects/healthconnect" className="project-card-link">
              <div className="project-visual health-visual">
                <span className="project-visual-number">PROJECT / 01</span>
                <div className="health-symbol">H+</div>
                <span className="visual-caption">HEALTH INFORMATION PORTAL</span>
              </div>

              <div className="project-card-body">
                <div className="project-meta">
                  <span>WEB DEVELOPMENT</span>
                  <span className="project-status">MINI PROJECT</span>
                </div>

                <h3>HealthConnect</h3>

                <p>
                  A centralized healthcare information portal concept
                  designed to make hospital, laboratory and healthcare
                  service information easier to find.
                </p>

                <div className="project-tags">
                  <span>React</span>
                  <span>Flask</span>
                  <span>SQLAlchemy</span>
                  <span>SQLite</span>
                </div>

              </div>
              </Link>
              <div className="project-card-body project-card-footer-only">
                <div className="project-footer">
                  <a
                    href="https://github.com/ArjunAJ-afk/Health-Connect"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View HealthConnect on GitHub"
                  >
                    VIEW ON GITHUB ↗
                  </a>
                  <span>01 / 02</span>
                </div>
              </div>
            </article>

            <article className="project-card">
              <div className="project-visual network-visual">
                <span className="project-visual-number">PROJECT / 02</span>

                <div className="network-flow">
                  <div>IOT DEVICES</div>
                  <span>→</span>
                  <div>TRAFFIC</div>
                  <span>→</span>
                  <div>GNN</div>
                </div>

                <span className="visual-caption">
                  GRAPH-BASED INTRUSION DETECTION
                </span>
              </div>

              <div className="project-card-body">
                <div className="project-meta">
                  <span>SOFTWARE SYSTEMS</span>
                  <span className="project-status in-progress">
                    IN PROGRESS
                  </span>
                </div>

                <h3>Graph-Based Intrusion Detection for IoT Networks</h3>

                <p>
                  A final-year project in progress exploring a privacy-aware
                  approach to network intrusion detection. The proposed
                  workflow uses network traffic data, specialised Graph
                  Attention Network branches and community detection to
                  classify traffic as benign or malicious.
                </p>

                <div className="project-tags">
                  <span>NF-ToN-IoT Dataset</span>
                  <span>Graph Attention Networks</span>
                  <span>Louvain Algorithm</span>
                  <span>Network Security</span>
                </div>

                <div className="project-footer">
                  <span>FINAL YEAR PROJECT</span>
                  <span>02 / 02</span>
                </div>
              </div>
            </article>
          </div>

          <p className="project-note">
            These projects reflect my learning and academic work.
            Their scope and implementation may evolve as I continue
            developing them.
          </p>
        </div>
      </section>

      {/* ======================================
          CHAPTER 07 — SKILLS
      ====================================== */}
      <section id="skills" data-chapter="skills" className="chapter-section">
        <div className="chapter-inner">
          <div className="chapter-heading">
            <span className="chapter-index">07 / MY TOOLKIT</span>
            <span className="chapter-line" />
          </div>

          <p className="chapter-eyebrow">TECHNICAL SKILLS & PROFESSIONAL STRENGTHS</p>
          <h2 className="chapter-title">
            Building my
            <br />
            <span className="gradient-text">technical foundation.</span>
          </h2>

          <p className="chapter-description skills-intro">
            A growing set of programming, web development and software tools
            explored through coursework, self-learning and academic projects.
            My experience varies by technology, and I'm continuing to improve.
          </p>

          <div className="skills-grid">
            <div className="skill-card">
              <span className="skill-number">01</span>
              <h3>Programming Languages</h3>
              <div className="skill-list">
                <span>C — Foundational</span>
                <span>Java — Foundational</span>
                <span>Python — Learning</span>
                <span>JavaScript — Learning</span>
              </div>
            </div>

            <div className="skill-card">
              <span className="skill-number">02</span>
              <h3>Frontend Development</h3>
              <div className="skill-list">
                <span>HTML — Foundational</span>
                <span>CSS — Learning</span>
                <span>React.js — Project Exposure</span>
                <span>Tailwind CSS — Project Exposure</span>
              </div>
            </div>

            <div className="skill-card">
              <span className="skill-number">03</span>
              <h3>Backend & Databases</h3>
              <div className="skill-list">
                <span>Python & Flask — Project Exposure</span>
                <span>SQL — Project Exposure</span>
                <span>SQLite — Project Exposure</span>
                <span>SQLAlchemy — Project Exposure</span>
              </div>
            </div>

            <div className="skill-card">
              <span className="skill-number">04</span>
              <h3>Tools & Professional Skills</h3>
              <div className="skill-list">
                <span>Visual Studio Code</span>
                <span>Git & GitHub — Basic</span>
                <span>Postman — Familiar</span>
                <span>Problem Solving</span>
                <span>Critical Thinking</span>
                <span>Team Collaboration</span>
                <span>Adaptability</span>
                <span>Time Management</span>
                <span>Continuous Learning</span>
              </div>
            </div>
          </div>

          <div className="skills-footnote">
            <span className="footnote-symbol">✳</span>
            <p>
              I'm focused on strengthening my fundamentals, learning through
              hands-on projects and gradually building confidence with each tool.
            </p>
          </div>
        </div>
      </section>

      {/* ======================================
          CHAPTER 08 — BEYOND CODE
      ====================================== */}
      <section id="beyond" data-chapter="beyond" className="chapter-section">
        <div className="chapter-inner">
          <div className="chapter-heading">
            <span className="chapter-index">08 / BEYOND CODE</span>
            <span className="chapter-line" />
          </div>

          <div className="beyond-panel">
            <div className="beyond-copy">
              <p className="chapter-eyebrow">MORE THAN JUST SYNTAX</p>

              <h2 className="chapter-title">
                Curiosity
                <br />
                <span className="gradient-text">doesn't compile.</span>
              </h2>

              <p className="chapter-description">
                Technology is a big space, and there's always something
                new to discover. I'm interested in how software,
                thoughtful design and emerging ideas come together
                to create useful digital experiences.
              </p>

              <p className="chapter-description">
                I enjoy exploring concepts, understanding how things
                work and finding opportunities to turn what I learn
                into something practical.
              </p>
            </div>

            <div className="beyond-orbit" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="orbit orbit-three" />
              <div className="orbit-core">
                <BrandMark className="w-16 h-16" />
              </div>
              <span className="orbit-label orbit-label-one">IDEAS</span>
              <span className="orbit-label orbit-label-two">DESIGN</span>
              <span className="orbit-label orbit-label-three">TECH</span>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          CHAPTER 09 — CONTACT
      ====================================== */}
      <section id="contact" data-chapter="contact" className="chapter-section contact-section">
        <div className="chapter-inner">
          <div className="chapter-heading">
            <span className="chapter-index">09 / THE NEXT CHAPTER</span>
            <span className="chapter-line" />
          </div>

          <div className="contact-content">
            <p className="chapter-eyebrow">HAVE SOMETHING IN MIND?</p>

            <h2 className="contact-title">
              Let's make
              <br />
              <span className="gradient-text">something meaningful.</span>
            </h2>

            <p className="chapter-description">
              I'm at the beginning of my professional journey and
              always open to learning, exchanging ideas and connecting
              with people from the tech community.
            </p>

            <div
              className="contact-links"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: 'center',
                marginTop: '28px',
              }}
            >
              <a
                href="mailto:arjunrarjunoffl@gmail.com"
                className="contact-link"
                style={{
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '9px',
                  padding: '11px 16px',
                  border: '1px solid var(--border-color, rgba(168, 85, 247, 0.35))',
                  borderRadius: '999px',
                  color: 'inherit',
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#a855f7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                <span>Email ↗</span>
              </a>
              <a
                href="https://www.linkedin.com/in/arjun-r-96bb56291"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
                style={{
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '9px',
                  padding: '11px 16px',
                  border: '1px solid var(--border-color, rgba(168, 85, 247, 0.35))',
                  borderRadius: '999px',
                  color: 'inherit',
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="#a855f7">
                  <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
                </svg>
                <span>LinkedIn ↗</span>
              </a>
              <a
                href="https://github.com/ArjunAJ-afk"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
                style={{
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '9px',
                  padding: '11px 16px',
                  border: '1px solid var(--border-color, rgba(168, 85, 247, 0.35))',
                  borderRadius: '999px',
                  color: 'inherit',
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="#a855f7">
                  <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.93.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.12 2.96.71.78 1.14 1.77 1.14 2.99 0 4.29-2.61 5.23-5.1 5.51.4.35.75 1.03.75 2.08V22c0 .29.2.63.77.52A11.1 11.1 0 0 0 12 .9Z" />
                </svg>
                <span>GitHub ↗</span>
              </a>
            </div>

            <div
              className="resume-actions"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: 'center',
                marginTop: '22px',
              }}
            >
              <button
                type="button"
                disabled
                aria-disabled="true"
                title="Add your finished resume PDF to enable this option"
                className="contact-link resume-link"
                style={{
                  cursor: 'not-allowed',
                  opacity: 0.55,
                  padding: '11px 16px',
                  border: '1px solid var(--border-color, rgba(168, 85, 247, 0.35))',
                  borderRadius: '999px',
                  color: 'inherit',
                  background: 'transparent',
                }}
              >
                View Resume · Coming soon
              </button>
              <button
                type="button"
                disabled
                aria-disabled="true"
                title="Add your finished resume PDF to enable this option"
                className="contact-link resume-link"
                style={{
                  cursor: 'not-allowed',
                  opacity: 0.55,
                  padding: '11px 16px',
                  border: '1px solid var(--border-color, rgba(168, 85, 247, 0.35))',
                  borderRadius: '999px',
                  color: 'inherit',
                  background: 'transparent',
                }}
              >
                Download Resume · Coming soon
              </button>
            </div>
          </div>

          <div className="contact-bottom">
            <span>THANKS FOR SCROLLING.</span>
            <span>END OF CURRENT CHAPTER </span>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="portfolio-footer">
        <a href="#home" className="footer-brand">
          <BrandMark className="w-9 h-9" />
          <span>AR </span>
        </a>

        <p>Designed and built while learning.</p>

        <button
          type="button"
          onClick={() => scrollToChapter('home')}
          className="back-to-top"
        >
          BACK TO TOP ↑
        </button>
      </footer>

      {/* PURPLE ENERGY NAVIGATOR */}
      <ScrollNavigator
        sections={chapters}
        visible={introDone}
      />
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  // Reset scroll position whenever the route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      {/* Keep HomePage mounted to preserve its intro animation */}
      <motion.div
  style={{ display: isHomePage ? "block" : "none" }}
  initial={false}
animate={{
  opacity: isHomePage ? 1 : 0,
}}
transition={{
  duration: 0.7,
  ease: [0.22, 1, 0.36, 1],
}}
>
  <HomePage />
</motion.div>

      {/* Project pages */}
      {!isHomePage && (
        <Routes>
          <Route
            path="/projects/healthconnect"
            element={<HealthConnect />}
          />
        </Routes>
      )}

      {/* Shared cursor and interactive grid */}
      <div
        className="global-cursor-effects"
        aria-hidden="true"
      >
        <CrystalCursor />
        <div className="cursor-spotlight" />
      </div>

      {/* Reattach pointer effects when the route changes */}
      <PremiumPointerEffects
        key={location.pathname}
        enabled={true}
      />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;