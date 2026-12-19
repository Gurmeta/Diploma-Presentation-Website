import { useState } from 'react';
import { Cloud, Code2, Layers, Server, type LucideIcon } from 'lucide-react';

const ICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons';

type FallbackKey = 'terraform' | 'azure' | 'nginx' | 'web';

const FALLBACK_ICONS: Record<FallbackKey, LucideIcon> = {
  terraform: Layers,
  azure: Cloud,
  nginx: Server,
  web: Code2,
};

interface TechLogoProps {
  path: string;
  fallback: FallbackKey;
  size?: number;
}

/** Displays a technology brand logo with a clean lucide-react fallback if unreachable. */
export default function TechLogo({ path, fallback, size = 18 }: TechLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const FallbackIcon = FALLBACK_ICONS[fallback];
    return <FallbackIcon size={size} className="text-azure shrink-0" aria-hidden="true" />;
  }

  return (
    <img
      src={`${ICON_BASE}/${path}`}
      alt=""
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="object-contain shrink-0"
      style={{ width: size, height: size }}
    />
  );
}
