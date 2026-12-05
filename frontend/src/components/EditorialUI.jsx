import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function Button({
  children,
  to,
  href,
  variant = 'primary',
  className = '',
  onClick,
  type = 'button',
  disabled = false,
}) {
  const base =
    'inline-flex items-center justify-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-[#A3E635] hover:bg-[#BEF264] text-[#09090B] px-6 py-3.5',
    secondary:
      'bg-transparent hover:bg-zinc-900 text-[#FAFAFA] border border-zinc-700 hover:border-[#A3E635] px-6 py-3.5',
    ghost: 'text-zinc-300 hover:text-[#A3E635] px-3 py-2',
  };

  const classes = `${base} ${variants[variant] || variants.primary} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {children}
    </button>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, actionTo, actionLabel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-b border-zinc-800/90 pb-6"
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <div className="flex items-center gap-2.5 mb-2.5">
            <span className="w-6 h-[2px] bg-[#A3E635]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A3E635]">
              {eyebrow}
            </span>
          </div>
        )}
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-[#FAFAFA] leading-[0.95]">
          {title}
        </h2>
        {subtitle && <p className="text-sm sm:text-base text-zinc-400 mt-3 max-w-xl">{subtitle}</p>}
      </div>
      {actionTo && actionLabel && (
        <Link
          to={actionTo}
          className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#FAFAFA] hover:text-[#A3E635] transition-colors shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      )}
    </motion.div>
  );
}

export function CountUpNumber({ target = 0, duration = 1200 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const end = Number(target) || 0;
    if (end === 0) {
      setDisplay(0);
      return;
    }
    let startTime = null;
    let frame;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * end));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [isInView, target, duration]);

  return <span ref={ref}>{display}</span>;
}

export function SkeletonBlock({ className = 'h-48 w-full' }) {
  return <div className={`bg-zinc-900/90 animate-pulse border border-zinc-800/80 ${className}`} />;
}
