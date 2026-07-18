# Mise en ligne — Villa Monte-Cristo

Guide complet : déployer le site sur `villa-montecristo-corse.fr` et faire
fonctionner les emails automatiques de réservation.

Durée : ~45 min (hors propagation DNS).

---

## ⚠️ Étape 0 — À corriger AVANT de publier

Le site contient encore des données fictives. Ne le rends pas public en l'état :

| Donnée | Valeur actuelle | Où la changer |
|---|---|---|
| Tarifs | 190 / 320 / 490 €/nuit + 150 € ménage | `lib/pricing.ts` |
| Téléphone | `+33 6 12 34 56 78` | `lib/content.ts` |
| Email affiché | `contact@villa-montecristo-corse.fr` | `lib/content.ts` |
| Dates bloquées | 3 périodes d'exemple | `lib/availability.ts` |

Un prix faux affiché publiquement peut être considéré comme une pratique
commerciale trompeuse. C'est le point bloquant n°1.

---

## Étape 1 — Comprendre : envoyer ≠ recevoir

C'est la confusion la plus fréquente.

- **Resend** te permet d'**envoyer** des emails depuis `@villa-montecristo-corse.fr`.
  Il ne crée **aucune boîte de réception**.
- Pour **recevoir** du courrier sur `contact@villa-montecristo-corse.fr`, il faut
  un hébergeur mail séparé (Google Workspace, Infomaniak, OVH, Zoho…).

**Recommandation pour démarrer :**

| Rôle | Adresse | Pourquoi |
|---|---|---|
| `EMAIL_FROM` (expéditeur) | `noreply@villa-montecristo-corse.fr` | via Resend, aucun coût |
| `EMAIL_OWNER` (réception) | ton Gmail | fonctionne immédiatement, gratuit |

Tant qu'aucune boîte `contact@` n'existe, **ne l'affiche pas sur le site** : les
visiteurs qui écriraient recevraient un rejet. Mets ton Gmail dans
`lib/content.ts`, ou crée la boîte d'abord.

---

## Étape 2 — Vérifier le domaine dans Resend

1. Connecte-toi sur [resend.com](https://resend.com) → **Domains** → **Add Domain**.
2. Saisis `villa-montecristo-corse.fr`.
3. Choisis la région **EU (Ireland)** — meilleure latence et cohérence RGPD.
4. Resend affiche 3 à 4 enregistrements DNS à créer chez ton registrar :

   | Type | Nom (env.) | Valeur |
   |---|---|---|
   | `TXT` | `send` | `v=spf1 include:amazonses.com ~all` (SPF) |
   | `TXT` | `resend._domainkey` | clé publique DKIM (longue chaîne) |
   | `MX` | `send` | `feedback-smtp.eu-west-1.amazonses.com`, priorité `10` |

   ⚠️ **Copie les valeurs exactes affichées par Resend** — le DKIM et la région
   sont propres à ton compte.

5. Ajoute-les chez ton registrar, puis clique **Verify** (2 min à 1 h).
6. Recommandé — ajoute aussi un DMARC :
   `TXT` sur `_dmarc` → `v=DMARC1; p=none; rua=mailto:ton@email.fr`

> `EMAIL_FROM` **doit** utiliser le domaine vérifié, sinon Resend renvoie une
> erreur 403. Avant vérification, utilise `onboarding@resend.dev` pour tester.

---

## Étape 3 — Déployer sur Vercel

Vercel CLI est déjà installé.

```bash
cd "C:\Users\mattm\Desktop\perso\Villa Monte Cristo\v2"

vercel login     # connexion (ouvre le navigateur)
vercel           # 1er déploiement -> URL de préversion
vercel --prod    # déploiement en production
```

Au premier `vercel`, réponds :

- *Set up and deploy?* → **Y**
- *Which scope?* → ton compte
- *Link to existing project?* → **N**
- *Project name* → `villa-montecristo`
- *In which directory is your code located?* → `./`
- *Want to modify settings?* → **N** (Next.js est détecté automatiquement)

> `.env.local` n'est **jamais** envoyé à Vercel (il est dans `.gitignore`).
> Les variables se configurent à l'étape suivante.

---

## Étape 4 — Variables d'environnement sur Vercel

Dashboard Vercel → ton projet → **Settings** → **Environment Variables**.
Ajoute ces 4 variables pour l'environnement **Production** :

| Nom | Valeur |
|---|---|
| `RESEND_API_KEY` | ta clé `re_...` |
| `EMAIL_OWNER` | ton Gmail (où arrivent les demandes) |
| `EMAIL_FROM` | `Villa Monte-Cristo <noreply@villa-montecristo-corse.fr>` |
| `NEXT_PUBLIC_SITE_URL` | `https://villa-montecristo-corse.fr` |

⚠️ `NEXT_PUBLIC_SITE_URL` est intégrée **au moment du build**. Après toute
modification, il faut **redéployer** (`vercel --prod`) pour qu'elle soit prise en
compte.

---

## Étape 5 — Brancher le nom de domaine

1. Vercel → projet → **Settings** → **Domains** → **Add**.
2. Ajoute `villa-montecristo-corse.fr` (domaine principal).
3. Ajoute aussi `www.villa-montecristo-corse.fr` et configure-le en
   **Redirect → villa-montecristo-corse.fr (301)**.
4. Vercel affiche les enregistrements DNS à créer chez ton registrar :

   | Type | Nom | Valeur (indicative) |
   |---|---|---|
   | `A` | `@` | `76.76.21.21` |
   | `CNAME` | `www` | `cname.vercel-dns.com` |

   ⚠️ **Utilise les valeurs exactes affichées par Vercel** : l'IP varie selon les
   projets récents.

5. Attends la propagation (souvent < 30 min, jusqu'à 48 h).
6. Le certificat HTTPS (Let's Encrypt) est émis **automatiquement**.

> Alternative plus simple : déléguer les nameservers à Vercel. Pratique, mais
> tu devras alors gérer aussi tes enregistrements Resend depuis Vercel.

---

## Étape 6 — Tester de bout en bout

1. Ouvre `https://villa-montecristo-corse.fr` → cadenas HTTPS présent.
2. Clique **Réserver**, choisis des dates, remplis le formulaire, envoie.
3. Vérifie que **2 emails** arrivent :
   - un récapitulatif dans ta boîte (`EMAIL_OWNER`) ;
   - une confirmation dans la boîte du voyageur test.
4. En cas d'échec : Resend → **Logs** (motif de rejet) et Vercel → **Logs** de la
   fonction `/api/reservation`.

Erreurs fréquentes :

| Symptôme | Cause |
|---|---|
| Erreur 500 « service non configuré » | `RESEND_API_KEY` absente sur Vercel |
| Resend 403 | domaine de `EMAIL_FROM` non vérifié |
| Emails en spam | SPF/DKIM incomplets, ou DMARC manquant |

---

## Étape 7 — Référencement

1. [Google Search Console](https://search.google.com/search-console) → ajouter la
   propriété `villa-montecristo-corse.fr` (validation par enregistrement `TXT`).
2. Soumettre le sitemap : `https://villa-montecristo-corse.fr/sitemap.xml`
3. Demander l'indexation de la page d'accueil.
4. Vérifier le Schema.org sur [validator.schema.org](https://validator.schema.org).

---

## Recommandé — sauvegarder le code (git)

Il n'y a actuellement **aucune sauvegarde** du projet. En cas de problème disque,
tout est perdu (code + photos).

```bash
git init
git add .
git commit -m "Site Villa Monte-Cristo"
# puis créer un dépôt privé sur GitHub et le pousser
```

Bonus : en connectant le dépôt GitHub à Vercel, chaque `git push` redéploie
automatiquement le site.

---

## Mettre à jour le site plus tard

```bash
# après avoir modifié le code (prix, photos, textes...)
npm run build     # vérifier que tout compile
vercel --prod     # publier
```
