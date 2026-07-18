'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

export type PrefillDates = {
  checkIn?: string; // ISO AAAA-MM-JJ
  checkOut?: string;
};

type BookingContextValue = {
  isOpen: boolean;
  prefill: PrefillDates;
  openBooking: (dates?: PrefillDates) => void;
  closeBooking: () => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefill, setPrefill] = useState<PrefillDates>({});

  const openBooking = useCallback((dates?: PrefillDates) => {
    setPrefill(dates ?? {});
    setIsOpen(true);
  }, []);

  const closeBooking = useCallback(() => setIsOpen(false), []);

  const value = useMemo(
    () => ({ isOpen, prefill, openBooking, closeBooking }),
    [isOpen, prefill, openBooking, closeBooking]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking doit être utilisé dans un <BookingProvider>.');
  }
  return ctx;
}
