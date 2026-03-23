import NexLabSvg from '@/assets/Nex-Lab.svg';
import type { NexLogoProps } from '@/types/logo';

export function NexLogo({
  className = '',
  light = false,
  height = 40,
}: NexLogoProps) {
  return (
    <img
      src={NexLabSvg}
      alt="NEX.lab"
      height={height}
      className={className}
      style={{
        height,
        width: 'auto',
        filter: light ? 'invert(1)' : 'none',
      }}
    />
  );
}
