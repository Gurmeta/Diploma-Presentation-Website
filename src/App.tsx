import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  ListChecks,
  Maximize,
  Menu,
  Minimize,
  Presentation,
  Target,
  Terminal,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';
import AeroBackdrop from './components/AeroBackdrop';
import FlagBadge from './components/FlagBadge';
import VutpLogo from './components/VutpLogo';
import LanguageSwitch from './components/LanguageSwitch';
import ThemeToggle from './components/ThemeToggle';
import { useI18n } from './i18n/I18nProvider';
import { SLIDE_KEYS, SlideContent } from './slides';

const TOTAL_SLIDES = SLIDE_KEYS.length;
const SWIPE_THRESHOLD_PX = 60;

const SLIDE_ICONS: LucideIcon[] = [
  Presentation,
  Target,
  ListChecks,
  Wrench,
  Terminal,
  CheckCircle2,
  Heart,
  BarChart3,
];

/** Reads the slide number from the URL hash (#3), falling back to the first slide. */
function readSlideFromHash(): number {
  const n = parseInt(window.location.hash.replace('#', ''), 10);
  return Number.isInteger(n) && n >= 1 && n <= TOTAL_SLIDES ? n : 1;
}

/** Keys pressed inside these elements must keep their native behaviour. */
function isInteractiveTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    !!target.closest('button, a, select, input, textarea, [contenteditable="true"]')
  );
}

/** Arrow keys belong to form controls (selects, sliders, text fields). */
function isFormControl(target: EventTarget | null): boolean {
  return target instanceof HTMLSelectElement || target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

const pad = (n: number) => String(n).padStart(2, '0');

interface SlideListProps {
  current: number;
  onSelect: (id: number) => void;
  layoutPrefix: string;
}

function SlideList({ current, onSelect, layoutPrefix }: SlideListProps) {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();

  return (
    <nav aria-label={t.ui.slidesNav} className="px-3">
      <ol className="flex flex-col gap-1">
        {t.slides.map((slide, i) => {
          const id = i + 1;
          const active = id === current;
          const Icon = SLIDE_ICONS[i] ?? Presentation;
          return (
            <li key={id} className="relative">
              {active && (
                <motion.span
                  layoutId={reduceMotion ? undefined : `${layoutPrefix}-active-slide`}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-lg aero-glass pointer-events-none"
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                onClick={() => onSelect(id)}
                aria-current={active ? 'page' : undefined}
                className={`relative z-10 group w-full flex items-center gap-3 py-2.5 px-3 text-left rounded-lg transition-colors duration-150 cursor-pointer ${
                  active ? 'text-ink' : 'text-ink-2 hover:text-ink hover:bg-azure-soft/60'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-md shrink-0 transition-colors ${
                    active
                      ? 'aero-btn-primary text-white'
                      : 'bg-azure-soft/60 text-azure group-hover:bg-azure-soft'
                  }`}
                  aria-hidden="true"
                >
                  <Icon size={14} strokeWidth={1.85} />
                </span>
                <span className="flex flex-col min-w-0 leading-tight">
                  <span className={`text-[0.82rem] truncate ${active ? 'font-semibold' : 'font-medium'}`}>
                    {slide.title}
                  </span>
                  <span className={`mono text-[0.64rem] tabular-nums mt-0.5 ${active ? 'text-azure' : 'text-ink-3'}`}>
                    {pad(id)} / {pad(TOTAL_SLIDES)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function App() {
  const { t } = useI18n();
  const [currentSlide, setCurrentSlide] = useState<number>(readSlideFromHash);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();

  const goTo = useCallback((id: number) => {
    setCurrentSlide(Math.min(Math.max(id, 1), TOTAL_SLIDES));
    setMenuOpen(false);
  }, []);
  const handleNext = useCallback(() => setCurrentSlide((s) => Math.min(s + 1, TOTAL_SLIDES)), []);
  const handlePrev = useCallback(() => setCurrentSlide((s) => Math.max(s - 1, 1)), []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement.requestFullscreen?.().catch(() => undefined);
    }
  }, []);

  // Keep the URL hash and page title in sync so a refresh or shared link keeps the slide
  useEffect(() => {
    if (readSlideFromHash() !== currentSlide) {
      window.history.replaceState(null, '', `#${currentSlide}`);
    }
    document.title = `${currentSlide}. ${t.slides[currentSlide - 1].title} • ${t.meta.title}`;
    window.scrollTo({ top: 0 });
  }, [currentSlide, t]);

  useEffect(() => {
    const onHashChange = () => setCurrentSlide(readSlideFromHash());
    const onFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  // Keyboard controls for presenting
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const interactive = isInteractiveTarget(e.target);

      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      // The slide must not change behind the open menu
      if (menuOpen) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
          if (isFormControl(e.target)) return;
          e.preventDefault();
          handleNext();
          break;
        case 'ArrowLeft':
        case 'PageUp':
          if (isFormControl(e.target)) return;
          e.preventDefault();
          handlePrev();
          break;
        case ' ':
        case 'Enter':
          if (interactive) return;
          e.preventDefault();
          handleNext();
          break;
        case 'Backspace':
          if (interactive) return;
          e.preventDefault();
          handlePrev();
          break;
        case 'Home':
          if (interactive) return;
          e.preventDefault();
          goTo(1);
          break;
        case 'End':
          if (interactive) return;
          e.preventDefault();
          goTo(TOTAL_SLIDES);
          break;
        case 'f':
        case 'F':
          if (interactive) return;
          toggleFullscreen();
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, goTo, toggleFullscreen, menuOpen]);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  // Horizontal swipe on touch devices (ignored on interactive elements)
  const onTouchStart = (e: TouchEvent) => {
    if (
      isInteractiveTarget(e.target) ||
      (e.target instanceof Element && e.target.closest('[data-no-swipe]')) ||
      e.touches.length !== 1
    ) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) handleNext();
    else handlePrev();
  };

  const slide = t.slides[currentSlide - 1];

  return (
    <div
      className="relative min-h-dvh lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)]"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <AeroBackdrop />

      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        {t.ui.skipToContent}
      </a>

      {/* Desktop rail: identity, frosted slide index, language flags & theme */}
      <aside
        className="relative z-20 hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-dvh aero-glass-rail border-r aero-hairline"
        inert={menuOpen}
      >
        <div className="px-5 pt-6 pb-5 border-b aero-hairline">
          <VutpLogo />
        </div>
        <div className="flex-1 overflow-y-auto py-4 panel-scroll">
          <SlideList current={currentSlide} onSelect={goTo} layoutPrefix="desktop" />
        </div>
        <div className="px-4 py-4 border-t aero-hairline flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <LanguageSwitch />
            <div className="flex items-center gap-1.5">
              <ThemeToggle />
              <button
                type="button"
                onClick={toggleFullscreen}
                className="aero-btn inline-flex items-center justify-center w-9 h-9 rounded-lg text-ink-2 hover:text-azure cursor-pointer shrink-0"
                aria-label={isFullscreen ? t.ui.exitFullscreen : t.ui.fullscreen}
                title={`${isFullscreen ? t.ui.exitFullscreen : t.ui.fullscreen} (F)`}
              >
                {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
              </button>
            </div>
          </div>
          <p className="text-[0.68rem] text-ink-3 leading-snug text-center">{t.ui.keysHint}</p>
        </div>
      </aside>

      <div className="relative z-10 flex flex-col min-h-dvh min-w-0" inert={menuOpen}>
        {/* Mobile and tablet top bar */}
        <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between gap-2 px-3.5 py-2 aero-glass-rail border-b aero-hairline">
          <VutpLogo />
          <div className="flex items-center gap-1.5 shrink-0">
            <LanguageSwitch />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="aero-btn inline-flex items-center justify-center w-9 h-9 rounded-lg text-ink cursor-pointer shrink-0"
              aria-label={t.ui.menuOpen}
              aria-expanded={menuOpen}
            >
              <Menu size={18} />
            </button>
          </div>
        </header>

        {/* Subtle glossy progress bar */}
        <div
          className="h-[3px] bg-rule-soft overflow-hidden"
          role="progressbar"
          aria-label={t.ui.progress}
          aria-valuemin={1}
          aria-valuemax={TOTAL_SLIDES}
          aria-valuenow={currentSlide}
        >
          <div
            className="h-full bg-azure aero-gloss-fill transition-transform duration-300 ease-out origin-left"
            style={{ transform: `scaleX(${currentSlide / TOTAL_SLIDES})` }}
          />
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 sm:px-8 lg:px-14 py-7 lg:py-11 focus:outline-none"
          aria-label={t.ui.slideAria(currentSlide, TOTAL_SLIDES, slide.title)}
        >
          <div className="mx-auto w-full max-w-[72rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <SlideContent slideId={currentSlide} />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <footer className="sticky bottom-0 z-30 aero-glass-rail border-t aero-hairline px-4 sm:px-8 lg:px-14 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto w-full max-w-[72rem] flex items-center justify-between gap-4">
            <p className="hidden md:flex items-center gap-2 text-xs text-ink-3 truncate">
              <FlagBadge code="bg" size="sm" />
              <span className="truncate">{t.ui.footer}</span>
            </p>

            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentSlide === 1}
                className="aero-btn inline-flex items-center gap-1.5 pl-2.5 pr-4 py-2 text-sm font-medium rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
              >
                <ChevronLeft size={16} aria-hidden="true" />
                {t.ui.prev}
              </button>

              <span className="mono text-xs text-ink-2 tabular-nums min-w-[4.5rem] text-center">
                {t.ui.counter(currentSlide, TOTAL_SLIDES)}
              </span>

              <button
                type="button"
                onClick={handleNext}
                disabled={currentSlide === TOTAL_SLIDES}
                className="aero-btn-primary inline-flex items-center gap-1.5 pl-4 pr-2.5 py-2 text-sm font-medium rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.ui.next}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile slide list drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="lg:hidden fixed inset-0 z-50 flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-[#0b1b2e]/45 cursor-default"
              aria-label={t.ui.menuClose}
              onClick={() => setMenuOpen(false)}
              tabIndex={-1}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t.ui.slidesNav}
              initial={reduceMotion ? false : { x: 24, opacity: 0.9 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { x: 24, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative ml-auto w-[min(20rem,86vw)] h-full aero-glass-rail border-l aero-hairline flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b aero-hairline">
                <span className="text-sm font-semibold text-ink">{t.ui.slidesNav}</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="aero-btn inline-flex items-center justify-center w-9 h-9 rounded-lg cursor-pointer"
                  aria-label={t.ui.menuClose}
                  autoFocus
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-3">
                <SlideList current={currentSlide} onSelect={goTo} layoutPrefix="mobile" />
              </div>
              <p className="flex items-center gap-2 px-4 py-3 border-t aero-hairline text-xs text-ink-3">
                <FlagBadge code="bg" size="sm" />
                <span className="truncate">{t.ui.footer}</span>
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
