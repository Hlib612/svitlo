import type { CSSProperties } from 'react';

const iconModules = import.meta.glob('../../assets/icons/*.svg', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const iconMap = new Map<string, string>(
  Object.entries(iconModules).map(([path, url]) => {
    const fileName = path.split('/').pop()?.replace('.svg', '') ?? '';
    return [fileName, url];
  }),
);

export type AppIconName =
  | 'battery'
  | 'bell'
  | 'check'
  | 'chevron-left'
  | 'chevron-right'
  | 'clock'
  | 'download'
  | 'droplet'
  | 'laptop'
  | 'map-pin'
  | 'moon'
  | 'plus'
  | 'router'
  | 'settings'
  | 'share'
  | 'sparkle'
  | 'tasks'
  | 'trash'
  | 'wifi'
  | 'zap';

interface IconProps {
  name: AppIconName;
  size?: number;
  className?: string;
  alt?: string;
  decorative?: boolean;
  style?: CSSProperties;
}

export default function Icon({
  name,
  size = 20,
  className = '',
  alt = '',
  decorative = true,
  style,
}: IconProps) {
  const src = iconMap.get(name);
  if (!src) return null;

  return (
    <img
      src={src}
      width={size}
      height={size}
      alt={decorative ? '' : alt}
      aria-hidden={decorative || undefined}
      className={className}
      style={{
        display: 'inline-block',
        flexShrink: 0,
        objectFit: 'contain',
        ...style,
      }}
    />
  );
}
