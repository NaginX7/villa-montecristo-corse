import { z } from 'zod';
import { nightsBetween } from './pricing';

// Schéma partagé entre le formulaire (react-hook-form) et l'API route.
// Les dates sont transportées en chaînes ISO (AAAA-MM-JJ).

export const reservationSchema = z
  .object({
    checkIn: z.string().min(1, 'Sélectionnez une date d’arrivée.'),
    checkOut: z.string().min(1, 'Sélectionnez une date de départ.'),
    guests: z.coerce
      .number({ invalid_type_error: 'Indiquez le nombre de voyageurs.' })
      .int()
      .min(1, 'Au moins 1 voyageur.')
      .max(11, 'La villa accueille 11 voyageurs maximum.'),
    firstName: z.string().trim().min(2, 'Votre prénom est requis.'),
    lastName: z.string().trim().min(2, 'Votre nom est requis.'),
    email: z.string().trim().email('Adresse email invalide.'),
    phone: z
      .string()
      .trim()
      .min(6, 'Numéro de téléphone requis.')
      .regex(/^[+0-9 ().-]{6,}$/, 'Numéro de téléphone invalide.'),
    message: z.string().trim().max(1000, 'Message trop long.').optional(),
  })
  .refine(
    (data) => {
      const inDate = new Date(data.checkIn);
      const outDate = new Date(data.checkOut);
      return outDate > inDate;
    },
    {
      message: 'La date de départ doit être après la date d’arrivée.',
      path: ['checkOut'],
    }
  )
  .refine(
    (data) => nightsBetween(new Date(data.checkIn), new Date(data.checkOut)) >= 1,
    { message: 'Le séjour doit durer au moins une nuit.', path: ['checkOut'] }
  );

// Le séjour minimum est un réglage modifiable depuis le backoffice : il est
// donc vérifié séparément, avec la configuration en vigueur, plutôt que figé
// dans ce schéma au moment de la compilation.

export type ReservationInput = z.infer<typeof reservationSchema>;
