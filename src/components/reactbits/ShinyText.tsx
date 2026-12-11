import React from 'react';

interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  speed?: number;
  variant?: 'dark' | 'light';
  className?: string;
}

export const ShinyText: React.FC<ShinyTextProps> = ({
  text,
  disabled = false,
  speed = 4,
  variant = 'dark',
  className = '',
}) => {
  const gradient =
    variant === 'light'
      ? 'linear-gradient(120deg, #f8fafc 30%, #818cf8 50%, #34d399 70%)'
      : 'linear-gradient(120deg, #0f172a 35%, #4f46e5 50%, #0f172a 65%)';

  return (
    <span
      className={`inline-block bg-clip-text ${
        disabled ? '' : 'animate-rb-shine text-transparent'
      } ${className}`}
      style={
        disabled
          ? undefined
          : {
              backgroundImage: gradient,
              backgroundSize: '200% 100%',
              animationDuration: `${speed}s`,
            }
      }
    >
      {text}
    </span>
  );
};
