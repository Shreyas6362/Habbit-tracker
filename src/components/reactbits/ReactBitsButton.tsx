import React from 'react';
import { ClickSpark } from './ClickSpark';
import { Magnet } from './Magnet';
import { StarBorder } from './StarBorder';

export type ReactBitsVariant = 'star' | 'primary' | 'secondary' | 'ghost' | 'danger' | 'emerald';

interface ReactBitsButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ReactBitsVariant;
  size?: 'sm' | 'md' | 'lg';
  sparkColor?: string;
  magnet?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-sm sm:text-base',
};

export const ReactBitsButton: React.FC<ReactBitsButtonProps> = ({
  variant = 'primary',
  size = 'md',
  sparkColor,
  magnet = true,
  fullWidth = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  const defaultSpark =
    variant === 'emerald'
      ? '#10b981'
      : variant === 'danger'
        ? '#f43f5e'
        : variant === 'secondary' || variant === 'ghost'
          ? '#64748b'
          : '#6366f1';

  const wrapWithMagnet = (node: React.ReactNode) => {
    if (!magnet || disabled) return node;
    return (
      <Magnet
        padding={20}
        magnetStrength={7}
        wrapperClassName={fullWidth ? 'w-full' : ''}
        innerClassName={fullWidth ? 'w-full' : ''}
      >
        {node}
      </Magnet>
    );
  };

  if (variant === 'star') {
    return (
      <ClickSpark
        sparkColor={sparkColor ?? '#818cf8'}
        sparkCount={8}
        sparkRadius={22}
        className={fullWidth ? 'w-full' : ''}
      >
        {wrapWithMagnet(
          <StarBorder
            type={type}
            disabled={disabled}
            color="#6366f1"
            speed="4.5s"
            className={`${fullWidth ? 'w-full' : ''} bg-slate-900 shadow-sm hover:shadow-md`}
            innerClassName={`bg-slate-900 text-white hover:bg-slate-800 ${SIZE_CLASSES[size]} ${className}`}
            {...rest}
          >
            {children}
          </StarBorder>,
        )}
      </ClickSpark>
    );
  }

  const variantClasses: Record<Exclude<ReactBitsVariant, 'star'>, string> = {
    primary:
      'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs hover:shadow-sm border border-indigo-600',
    emerald:
      'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs hover:shadow-sm border border-emerald-600',
    secondary:
      'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 border border-slate-200 shadow-2xs',
    ghost:
      'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent',
    danger:
      'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 hover:border-rose-300',
  };

  return (
    <ClickSpark
      sparkColor={sparkColor ?? defaultSpark}
      sparkCount={7}
      sparkRadius={18}
      className={fullWidth ? 'w-full' : ''}
    >
      {wrapWithMagnet(
        <button
          type={type}
          disabled={disabled}
          className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-150 cursor-pointer active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none ${
            fullWidth ? 'w-full' : ''
          } ${SIZE_CLASSES[size]} ${variantClasses[variant]} ${className}`}
          {...rest}
        >
          {children}
        </button>,
      )}
    </ClickSpark>
  );
};
