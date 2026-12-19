import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { useTheme } from '../theme/ThemeProvider';
import bgLight from '../assets/images/vaio_edelweiss_light_1797718400683.jpg';
import bgDark from '../assets/images/vaio_edelweiss_dark_1797718401170.jpg';

/**
 * Full-viewport atmospheric backdrop featuring the soft-focus Bulgarian alpine
 * edelweiss blended into translucent glacial silk waves, paired with a gentle
 * corner sunlight flare.
 *
 * Uses strictly compositor-only properties (opacity + translate3d) and disables
 * pointer drift on coarse-pointer / reduced-motion devices so older computers
 * stay effortlessly smooth.
 */
export default function AeroBackdrop() {
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();
  const flareRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduceMotion) return;
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const update = () => {
      rafId = 0;
      if (flareRef.current) {
        flareRef.current.style.transform = `translate3d(${targetX * 14}px, ${targetY * 10}px, 0)`;
      }
      if (orbRef.current) {
        orbRef.current.style.transform = `translate3d(${targetX * -18}px, ${targetY * -12}px, 0)`;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      targetY = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduceMotion]);

  const isDark = theme === 'dark';

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
      {/* Light mode edelweiss silk wallpaper */}
      <img
        src={bgLight}
        alt=""
        className={`absolute inset-0 w-full h-full object-cover object-right-bottom transition-opacity duration-500 ease-out ${
          isDark ? 'opacity-0' : 'opacity-100'
        }`}
        decoding="async"
      />

      {/* Dark mode nocturnal edelweiss silk wallpaper */}
      <img
        src={bgDark}
        alt=""
        className={`absolute inset-0 w-full h-full object-cover object-right-bottom transition-opacity duration-500 ease-out ${
          isDark ? 'opacity-100' : 'opacity-0'
        }`}
        decoding="async"
      />

      {/* Soft legibility veil so text keeps high WCAG AA contrast across every slide */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: isDark
            ? 'linear-gradient(125deg, rgba(11, 23, 38, 0.52) 0%, rgba(14, 30, 50, 0.34) 55%, rgba(11, 23, 38, 0.16) 100%)'
            : 'linear-gradient(125deg, rgba(232, 241, 249, 0.42) 0%, rgba(226, 237, 247, 0.24) 55%, rgba(255, 255, 255, 0.08) 100%)',
        }}
      />

      {/* Top-left corner sunlight optical flare (gentle drift on pointer move) */}
      <div
        ref={flareRef}
        className="absolute -top-[18%] -left-[12%] w-[58vw] h-[58vw] max-w-[820px] max-h-[820px]"
      >
        <div
          className={`w-full h-full rounded-full ${reduceMotion ? '' : 'aero-flare-anim'}`}
          style={{
            background: isDark
              ? 'radial-gradient(circle at 38% 38%, rgba(205, 232, 255, 0.20) 0%, rgba(114, 186, 245, 0.08) 38%, rgba(114, 186, 245, 0) 70%)'
              : 'radial-gradient(circle at 38% 38%, rgba(255, 250, 236, 0.72) 0%, rgba(255, 248, 228, 0.28) 32%, rgba(220, 238, 252, 0.08) 54%, rgba(255, 255, 255, 0) 72%)',
          }}
        />
      </div>

      {/* Subtle diagonal softbokeh glint opposite corner */}
      <div
        ref={orbRef}
        className="absolute top-[16%] right-[14%] w-[26vw] h-[26vw] max-w-[360px] max-h-[360px]"
      >
        <div
          className={`w-full h-full rounded-full ${reduceMotion ? '' : 'aero-orb-anim'}`}
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(145, 200, 245, 0.08) 0%, rgba(145, 200, 245, 0) 68%)'
              : 'radial-gradient(circle, rgba(255, 255, 255, 0.45) 0%, rgba(212, 232, 248, 0.14) 45%, rgba(255, 255, 255, 0) 72%)',
          }}
        />
      </div>
    </div>
  );
}
