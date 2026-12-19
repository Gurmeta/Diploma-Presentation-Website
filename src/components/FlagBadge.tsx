export type FlagCode = 'bg' | 'gb' | 'pl' | 'de' | 'nl' | 'ie';

interface FlagBadgeProps {
  code: FlagCode;
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
}

/** Crisp bundled SVG country flag powered by `flag-icons` (works fully offline). */
export default function FlagBadge({ code, size = 'sm', label, className = '' }: FlagBadgeProps) {
  const dims = size === 'md' ? 'w-5 h-[0.95rem]' : 'w-4 h-[0.75rem]';
  return (
    <span
      className={`vaio-flag fi fi-${code} ${dims} ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
