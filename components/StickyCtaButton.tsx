'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBooking } from './BookingContext';

export function StickyCtaButton() {
  const { openBooking, isOpen } = useBooking();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && !isOpen && (
        <motion.button
          type="button"
          onClick={() => openBooking()}
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{
            opacity: 1,
            y: [24, -6, 0],
            scale: 1,
            transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
          }}
          exit={{ opacity: 0, y: 24, scale: 0.9, transition: { duration: 0.25 } }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-3.5 text-sm font-medium uppercase tracking-[0.1em] text-cream shadow-[0_10px_30px_-6px_rgba(196,113,74,0.7)] sm:bottom-7 sm:right-7"
        >
          Réserver directement →
        </motion.button>
      )}
    </AnimatePresence>
  );
}
