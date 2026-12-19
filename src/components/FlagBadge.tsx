// Only the flags that are used, so the build does not ship every country
import bg from 'flag-icons/flags/4x3/bg.svg';
import de from 'flag-icons/flags/4x3/de.svg';
import gb from 'flag-icons/flags/4x3/gb.svg';
import ie from 'flag-icons/flags/4x3/ie.svg';
import nl from 'flag-icons/flags/4x3/nl.svg';
import pl from 'flag-icons/flags/4x3/pl.svg';

const FLAGS = { bg, de, gb, ie, nl, pl };

export type FlagCode = keyof typeof FLAGS;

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
      className={`vaio-flag ${dims} ${className}`}
      style={{ backgroundImage: `url("${FLAGS[code]}")` }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
