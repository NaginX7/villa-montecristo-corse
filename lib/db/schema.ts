// Schéma de la base de données du backoffice.
//
// Les dates de séjour sont stockées en type `date` (sans heure ni fuseau) :
// une nuitée est une notion de calendrier, pas d'horloge. Cela évite qu'une
// réservation ne se décale d'un jour selon le fuseau du serveur.

import {
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

/** Origine d'une réservation. */
export const BOOKING_SOURCES = [
  'direct', // demande reçue via le formulaire du site
  'manual', // saisie à la main (téléphone, connaissance)
  'airbnb',
  'abritel',
  'booking',
] as const;
export type BookingSource = (typeof BOOKING_SOURCES)[number];

/** Cycle de vie d'une réservation. Seules `pending` et `confirmed` bloquent
 *  les dates dans le calendrier public. */
export const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const bookings = pgTable(
  'bookings',
  {
    id: serial('id').primaryKey(),
    source: varchar('source', { length: 16 }).notNull().default('direct'),
    status: varchar('status', { length: 16 }).notNull().default('pending'),

    checkIn: date('check_in').notNull(),
    checkOut: date('check_out').notNull(),
    guests: integer('guests').notNull().default(2),

    firstName: varchar('first_name', { length: 120 }),
    lastName: varchar('last_name', { length: 120 }),
    email: varchar('email', { length: 255 }),
    phone: varchar('phone', { length: 40 }),
    message: text('message'),

    // Montants en euros entiers : pas de centimes dans cette activité, et cela
    // évite les erreurs d'arrondi des nombres à virgule flottante.
    totalPrice: integer('total_price'),
    nights: integer('nights'),

    // Notes internes, jamais affichées côté public.
    adminNotes: text('admin_notes'),

    // Suivi de l'envoi des emails. Sans cela, un échec Resend passerait
    // totalement inaperçu : la demande serait enregistrée, le voyageur verrait
    // une confirmation, et personne ne serait prévenu.
    emailStatus: varchar('email_status', { length: 16 }), // sent | failed | skipped
    emailError: text('email_error'),

    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    // Le calendrier interroge en permanence sur les dates : on les indexe.
    checkInIdx: index('bookings_check_in_idx').on(t.checkIn),
    statusIdx: index('bookings_status_idx').on(t.status),
  })
);

/** Périodes bloquées manuellement : travaux, séjour personnel, entretien. */
export const blockedPeriods = pgTable(
  'blocked_periods',
  {
    id: serial('id').primaryKey(),
    startDate: date('start_date').notNull(),
    endDate: date('end_date').notNull(), // borne INCLUSE : dernière nuit bloquée
    reason: varchar('reason', { length: 200 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    startIdx: index('blocked_periods_start_idx').on(t.startDate),
  })
);

/** Réglages du site, en une seule ligne (id = 1).
 *  Le format JSON permet de faire évoluer les règles tarifaires sans migration. */
export const settings = pgTable('settings', {
  id: integer('id').primaryKey().default(1),
  data: jsonb('data').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type BlockedPeriod = typeof blockedPeriods.$inferSelect;
