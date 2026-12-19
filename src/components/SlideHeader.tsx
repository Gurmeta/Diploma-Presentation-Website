import type { LucideIcon } from 'lucide-react';

interface SlideHeaderProps {
  title: string;
  lede?: string;
  icon?: LucideIcon;
}

export default function SlideHeader({ title, lede, icon: Icon }: SlideHeaderProps) {
  return (
    <header className="mb-8 lg:mb-10 pb-5 border-b aero-hairline">
      <div className="flex items-start gap-4">
        {Icon && (
          <div
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-xl aero-glass text-azure shrink-0 mt-0.5"
            aria-hidden="true"
          >
            <Icon size={21} strokeWidth={1.75} />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="slide-title text-ink">{title}</h1>
          {lede && <p className="slide-lede mt-2.5">{lede}</p>}
        </div>
      </div>
    </header>
  );
}
