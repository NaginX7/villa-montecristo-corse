// Ancres des sections de la page d'accueil.
//
// Source unique partagée entre la table des matières flottante (HomeToc, sur
// desktop) et le menu déroulant du header (sur mobile) : les deux restent ainsi
// synchronisés.

export type SectionLink = { label: string; href: string };

export const SECTION_LINKS: SectionLink[] = [
  { label: 'La Villa', href: '#about' },
  { label: 'Équipements', href: '#amenities' },
  { label: 'Galerie', href: '#gallery' },
  { label: 'Hôtes', href: '#hosts' },
  { label: 'Avis', href: '#reviews' },
  { label: 'Localisation', href: '#location' },
  { label: 'Le journal', href: '#articles' },
  { label: 'FAQ', href: '#faq' },
];
