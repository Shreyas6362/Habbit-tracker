import React from 'react';

type StarBorderProps<T extends React.ElementType> = React.ComponentPropsWithoutRef<T> & {
  as?: T;
  className?: string;
  innerClassName?: string;
  children?: React.ReactNode;
  color?: string;
  speed?: React.CSSProperties['animationDuration'];
  thickness?: number;
};

export const StarBorder = <T extends React.ElementType = 'button'>({
  as,
  className = '',
  innerClassName = '',
  color = '#6366f1',
  speed = '5s',
  thickness = 1.5,
  children,
  style,
  ...rest
}: StarBorderProps<T>) => {
  const Component = as || 'button';

  return (
    <Component
      className={`group relative inline-flex overflow-hidden rounded-xl cursor-pointer transition-transform active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${className}`}
      style={{
        padding: `${thickness}px`,
        ...style,
      }}
      {...rest}
    >
      <div
        className="animate-star-movement-bottom pointer-events-none absolute -bottom-[11px] -right-[250%] z-0 h-[55%] w-[300%] rounded-full opacity-75"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 15%)`,
          animationDuration: speed,
        }}
      />
      <div
        className="animate-star-movement-top pointer-events-none absolute -top-[10px] -left-[250%] z-0 h-[55%] w-[300%] rounded-full opacity-75"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 15%)`,
          animationDuration: speed,
        }}
      />
      <div
        className={`relative z-10 flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-[10.5px] px-4 py-2.5 text-sm font-semibold transition-colors ${innerClassName}`}
      >
        {children}
      </div>
    </Component>
  );
};
