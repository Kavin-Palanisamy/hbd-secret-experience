import React from 'react';
import { motion } from 'motion/react';

export interface CreditSectionProps {
  role?: string;
  title: string;
  subtitle?: string;
  variant?: 'hero' | 'standard' | 'quote' | 'closing';
  reducedMotion?: boolean;
}

export const CreditSection: React.FC<CreditSectionProps> = ({
  role,
  title,
  subtitle,
  variant = 'standard',
  reducedMotion = false,
}) => {
  const content = (
    <div className="w-full max-w-2xl mx-auto px-6 py-6 sm:py-9 text-center flex flex-col items-center">
      {role && (
        <span className="text-[11px] sm:text-xs font-mono tracking-[0.38em] text-amber-400/85 uppercase mb-1.5">
          {role}
        </span>
      )}

      {variant === 'hero' && (
        <>
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent mb-3" />
          <h2 className="font-cinzel font-black text-4xl sm:text-6xl tracking-[0.26em] uppercase text-transparent bg-clip-text bg-gradient-to-b from-[#fffce8] via-[#fbbf24] to-[#a16207] drop-shadow-[0_0_30px_rgba(251,191,36,0.3)]">
            {title}
          </h2>
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent mt-3" />
        </>
      )}

      {variant === 'standard' && (
        <h3 className="font-cinzel font-bold text-2xl sm:text-4xl tracking-[0.18em] uppercase text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]">
          {title}
        </h3>
      )}

      {variant === 'quote' && (
        <div className="space-y-2.5">
          <h3 className="font-cinzel font-bold text-xl sm:text-3xl tracking-[0.22em] uppercase text-amber-200">
            {title}
          </h3>
          {subtitle && (
            <p className="font-cormorant italic text-xl sm:text-2xl text-zinc-200/95 leading-snug max-w-xl mx-auto">
              &ldquo;{subtitle}&rdquo;
            </p>
          )}
        </div>
      )}

      {variant === 'closing' && (
        <>
          <h3 className="font-cinzel font-bold text-2xl sm:text-3xl tracking-[0.22em] uppercase text-amber-300">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-2.5 text-sm sm:text-base font-cormorant italic text-zinc-300 tracking-wide max-w-md mx-auto">
              {subtitle}
            </p>
          )}
        </>
      )}

      {subtitle && variant !== 'quote' && variant !== 'closing' && (
        <p className="mt-2 text-xs sm:text-sm font-sans text-zinc-400 tracking-wide max-w-md mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );

  if (reducedMotion) {
    return content;
  }

  return (
    <motion.section
      initial={{ opacity: 0.72 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.6 }}
    >
      {content}
    </motion.section>
  );
};
