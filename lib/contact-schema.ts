import { z } from 'zod';

// Schéma partagé entre la modale de contact (react-hook-form) et l'API route.
// Formulaire simple : une question libre, sans dates ni tarif.

export const contactSchema = z.object({
  firstName: z.string().trim().min(2, 'Votre prénom est requis.'),
  lastName: z.string().trim().min(2, 'Votre nom est requis.'),
  email: z.string().trim().email('Adresse email invalide.'),
  message: z
    .string()
    .trim()
    .min(10, 'Votre message est un peu court.')
    .max(2000, 'Message trop long.'),
});

export type ContactInput = z.infer<typeof contactSchema>;
