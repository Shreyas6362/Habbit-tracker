import React, { useEffect, useState } from 'react';

interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
}

export const CountUp: React.FC<CountUpProps> = ({
  to,
  from = 0,
  duration = 550,
  suffix = '',
  prefix = '',
  decimals = 0,
  className = '',
}) => {
  const [value, setValue] = useState(from);

  useEffect(() => {
    let rafId: number;
    const startTime = performance.now();
    const startValue = value;
    const delta = to - startValue;

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.max(0, Math.min(elapsed / duration, 1));
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(startValue + delta * eased);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(to);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, duration]);

  const formatted = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();

  return (
    <span className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
