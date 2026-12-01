import { useEffect, useRef } from 'react';
import { animate } from 'framer-motion';

export default function AnimatedNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  format = false,
  className = '',
}) {
  const num = Number(value) || 0;
  const ref = useRef(null);
  const prevRef = useRef(num);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = prevRef.current;
    prevRef.current = num;

    const formatOut = (v) => {
      const rounded = decimals > 0 ? Number(v.toFixed(decimals)) : Math.round(v);
      const body = format
        ? rounded.toLocaleString('en-IN', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })
        : decimals > 0
          ? rounded.toFixed(decimals)
          : String(rounded);
      return `${prefix}${body}${suffix}`;
    };

    if (from === num) {
      node.textContent = formatOut(num);
      return;
    }

    const controls = animate(from, num, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(latest) {
        if (ref.current) ref.current.textContent = formatOut(latest);
      },
    });
    return () => controls.stop();
  }, [num, decimals, prefix, suffix, format]);

  const initial =
    decimals > 0
      ? num.toFixed(decimals)
      : format
        ? Math.round(num).toLocaleString('en-IN')
        : String(Math.round(num));

  return (
    <span ref={ref} className={className}>
      {prefix}
      {initial}
      {suffix}
    </span>
  );
}
