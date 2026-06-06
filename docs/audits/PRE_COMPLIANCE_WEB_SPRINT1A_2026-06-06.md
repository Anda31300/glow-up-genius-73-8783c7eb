# PRE-COMPLIANCE — Web Sprint 1A : Technical Web Foundation

**Date :** 2026-06-06  
**Scope :** Manifest link · Service Worker · og:image · sitemap.xml · Cloudflare security headers · Cookie banner verification  
**Mode :** PRE-COMPLIANCE — aucun code, aucun commit, aucun déploiement  
**Références :** `AUDIT_WEB_PWA_PHASE0_2026-06-06.md` · `PRE_COMPLIANCE_WEB_SPRINT1_2026-06-06.md` (remplacé par ce document pour Sprint 1A)

---

## État réel des items — Inventaire vérifié

> Applique la RÈGLE PREUVE OBLIGATOIRE pour chaque item. Aucun "déjà fait" sans preuve.

---

### W-P0.1 — `<link rel="manifest">` dans index.html

**Statut : ❌ ABSENT**

```
Fichier : index.html:1-40
Code    : (absent — aucune occurrence de rel="manifest" dans le fichier)
Preuve  : Read tool — index.html lu intégralement, aucune <link rel="manifest"> présente
Limites : manifest.json existe dans public/ mais n'est pas référencé depuis le HTML
Delta   : +1 ligne à ajouter dans <head> → <link rel="manifest" href="/manifest.json" />
```

---

### W-P0.2 — Service Worker minimal/safe

**Statut : ⚠️ SW EXISTE ET EST SAFE — mais unregistered**

```
Fichier SW    : public/sw.js:1-7 (7 lignes, pass-through pur)
Code SW actuel :
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', event =>
    event.waitUntil(caches.keys().then(names =>
      Promise.all(names.map(n => caches.delete(n))))));
  self.addEventListener('fetch', event =>
    event.respondWith(fetch(event.request)));

Preuve SW OK  : Le SW passe TOUT au réseau (fetch pass-through). Aucun cache créé.
               skipWaiting() = mise à jour immédiate.
               activate = vide tous les anciens caches.
               → Déjà conforme à la stratégie "static assets only" de Sprint 1A.

Fichier à modifier : src/main.tsx:161-168
Code actuel  :
  // v15.11: SW disabled — pass-through only, unregister any existing SW
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        registration.unregister();
      }
    });
  }

Delta requis : Remplacer le bloc unregister (main.tsx:162-168) par :
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
  }

Limites : public/sw.js = pass-through total (network-only pour TOUT).
          Le cache d'assets statiques (JS/CSS hachés) est P1, pas Sprint 1A.
          Sprint 1A = installabilité PWA uniquement, pas offline.
```

---

### W-P0.3 — og:image

**Statut : ⚠️ TAGS HTML PRÉSENTS — fichier asset manquant**

```
Fichier : index.html:18-25
Code    :
  <!-- P0-1: og:image — add /og-image.png (1200×630) to /public before launch -->
  <meta property="og:image" content="https://glowrate.app/og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:image" content="https://glowrate.app/og-image.png" />

Preuve  : Tags présents + domaine confirmé (glowrate.app). Commentaire P0-1 déjà en place.
          index.html n'a PAS besoin d'être modifié.

Fichier manquant : public/og-image.png
Validation       : ls public/og-image.png → NOT FOUND (vérifié)

Delta requis : Créer public/og-image.png (1200×630px)
Limites      : index.html déjà correct. Seul l'asset PNG manque.
               Pas de modification de index.html nécessaire en Sprint 1A.
```

---

### W-P0.4 — sitemap.xml

**Statut : ❌ ABSENT**

```
Fichier : public/sitemap.xml
Vérification : ls public/sitemap.xml → NOT FOUND
Domaine confirmé : https://glowrate.app (index.html:10 — <link rel="canonical">)

Delta requis : Créer public/sitemap.xml avec les routes publiques indexables.
Limites      : Ne pas inclure les routes authentifiées ni les routes noindex.
```

---

### W-P0.5 — Security headers Cloudflare

**Statut : ⚠️ DÉFINI DANS vercel.json — INACTIF sur Cloudflare**

```
Fichier existant : vercel.json:29-35
Code             :
  { "key": "X-Frame-Options", "value": "DENY" },
  { "key": "X-Content-Type-Options", "value": "nosniff" },
  { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
  { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
  { "key": "Content-Security-Policy", "value": "default-src 'self';
    script-src 'self' 'unsafe-inline';
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' data: blob: https://*.supabase.co https://replicate.delivery https://*.replicate.delivery;
    connect-src 'self' data: blob: https://*.supabase.co wss://*.supabase.co
      https://*.sentry.io https://*.ingest.de.sentry.io;
    font-src 'self' data: https://fonts.gstatic.com;
    frame-ancestors 'none'; base-uri 'self'; form-action 'self'" }

Preuve inactive : Deploy cmd = "wrangler deploy" (package.json:21).
                  App déployée sur Cloudflare Workers via @cloudflare/vite-plugin.
                  vercel.json n'est jamais lu par Cloudflare → headers jamais envoyés.
                  wrangler.toml ABSENT (vérifié).

Gap CSP identifié dans vercel.json :
  connect-src manque :
    https://www.google-analytics.com      ← GA4
    https://generativelanguage.googleapis.com  ← Gemini API (si FE direct)
    https://fal.run                        ← FAL provider Telegram test
    https://api.replicate.com             ← Replicate

Mécanisme Cloudflare (à déterminer à l'implémentation) :
  Option A : public/_headers file (Cloudflare Pages / Workers Assets)
    Format :
      /*
        Content-Security-Policy: default-src 'self'; ...
        X-Frame-Options: DENY
  Option B : Worker response handler dans le script Worker généré
    Complexité plus élevée — à éviter si Option A possible

Delta requis :
  1. Vérifier au démarrage de l'implémentation : la commande wrangler deploy génère-t-elle
     un Worker ou une Pages deployment ? → Déterminer via `wrangler whoami` + type de config.
  2. Créer le fichier headers approprié (public/_headers OU wrangler.toml [[headers]])
  3. Porter les headers de vercel.json + compléter le connect-src

Limites (RÈGLE SIGNAL ≠ VIOLATION) :
  🔍 Signal : la commande `wrangler dev` peut révéler le mode exact de déploiement.
              La décision public/_headers vs wrangler.toml est à prendre à l'implémentation.
              Ce PRE-COMPLIANCE spécifie le CONTENU des headers, pas le mécanisme d'injection.
```

---

### W-P0.6 — Cookie banner RGPD + GA4 consent

**Statut : ✅ IMPLÉMENTÉ (FR + EN) — gap DE/ES/IT/PT**

```
✅ CookieBanner — IMPLÉMENTÉ
  Fichier : src/components/CookieBanner.tsx
  Code    : Composant complet avec consent UI FR + EN, toggle analytics + fingerprint,
            persistence localStorage (STORAGE_KEY = "glowrate_cookie_consent"),
            dispatch glowrate:cookie-consent-change custom event (ligne 107)
  Preuve  : Fichier vérifié. Logique consent robuste.
  Limites : Seulement 2 langues couvertes (fr + en). DE/ES/IT/PT → fallback vers EN.
            Acceptable pour Sprint 1A (texte anglais pour les utilisateurs DE/ES/IT/PT).
            Gap à combler en Sprint 2 (i18n complet du banner).

✅ GA4 consent gating — IMPLÉMENTÉ
  Fichier : src/hooks/useAnalytics.ts:35-50
  Code    :
    // P0.5: Only init GA4 if user has given analytics consent
    if (!initialized.current && GA4_ID && hasAnalyticsConsent()) {
      initGA4();
    }
    window.addEventListener('glowrate:cookie-consent-change', handleConsentChange);
    // handleConsentChange : if (detail?.analytics === true) → initGA4()
  Preuve  : GA4 n'est initialisé QUE si hasAnalyticsConsent() === true (lecture localStorage)
            OU si l'événement glowrate:cookie-consent-change arrive avec analytics: true.
            GA4 n'est jamais chargé sans consentement explicite.
  Limites : Si GA4_ID env var est absent → GA4 silencieusement ignoré (comportement correct).
            Pas de "revoke consent" post-acceptation (GA4 reste initialized jusqu'au refresh).
            → Acceptable pour Sprint 1A.

✅ App.tsx rendering — IMPLÉMENTÉ
  Fichier : src/App.tsx:11 (import) + src/App.tsx:163 (render)
  Code    :
    import CookieBanner from "@/components/CookieBanner";
    // ...
    <CookieBanner />  // ligne 163 — DANS BrowserRouter (correct — useLocation requis)
  Preuve  : Import et render confirmés par grep.

Delta Sprint 1A : AUCUN pour W-P0.6.
  → Uniquement noter le gap i18n DE/ES/IT/PT pour Sprint 2.
```

---

## Récapitulatif — Delta réel Sprint 1A

| Item | Fichiers à toucher | Lignes de delta | Type |
|---|---|---|---|
| W-P0.1 | `index.html` | +1 ligne | Modification |
| W-P0.2 | `src/main.tsx:162-168` | ~8 lignes (remplacement) | Modification |
| W-P0.3 | `public/og-image.png` | Asset à créer | Nouveau fichier |
| W-P0.4 | `public/sitemap.xml` | ~20 lignes | Nouveau fichier |
| W-P0.5 | `public/_headers` OU `wrangler.toml` | ~20 lignes | Nouveau fichier |
| W-P0.6 | ✅ Aucun | 0 | Déjà fait |

**Effort réel Sprint 1A : ~3-4h (hors création asset og:image)**  
**Fichiers de code à modifier : 1 (main.tsx)**  
**Nouvelles lignes de code total : < 50**

---

## Règles concernées

| Règle | Source | Applicabilité |
|---|---|---|
| Zero Deconstruction | MASTER_MISSION_PROTOCOL | ✅ Tous les items sont additifs. main.tsx = remplacement ciblé du bloc unregister. |
| Backward compat mobile | ADDENDUM §1 | ✅ Capacitor intact. mobile path inchangé. sw.js n'est pas utilisé par Capacitor. |
| SIGNAL ≠ VIOLATION | COMPLIANCE_PROTOCOL | ✅ W-P0.5 = Signal (mécanisme CF TBD), pas violation. |
| RÈGLE DE VÉRACITÉ | COMPLIANCE_PROTOCOL | ✅ Aucune assertion "validé" sans preuve exécutée. |
| Do not touch `_shared/*` | MEMORY.md | ✅ Aucun fichier _shared touché. |
| QUARANTAINE v18.11 | MASTER_MISSION_PROTOCOL | ✅ Aucun touchpoint prompt/engine. |
| API keys NEVER logged | MEMORY.md | ✅ Non applicable Sprint 1A (pas de credentials). |
| Approbation Explicite | MASTER_MISSION_PROTOCOL | ✅ Ce document = plan soumis avant tout code. |

---

## Risques de violation

### RV-1 — SW re-registration casse le cache de l'app existante

**Signal :** Le SW neutralisé (v15.11) avait pour raison explicite d'éviter des problèmes de cache. En le ré-enregistrant, si un utilisateur existant visite le site, le nouveau SW s'installe et peut interférer avec les assets en cache du navigateur.

**Mitigation :** Le sw.js actuel a `activate → caches.keys().then(names => Promise.all(names.map(n => caches.delete(n))))` — il vide TOUS les anciens caches à l'activation. skipWaiting() garantit l'activation immédiate. Aucun cache périmé ne survit.

**Statut :** 🔍 Signal — vérifiable en testant sur Chrome avec cache préexistant.

---

### RV-2 — CSP bloque des ressources légitimes au premier déploiement

**Signal :** Le CSP existant dans vercel.json manque plusieurs origines utilisées en production (GA4, FAL.run, Gemini API). Si on porte le CSP tel quel vers Cloudflare, certaines fonctionnalités pourraient être bloquées silencieusement.

**Mitigation :** Le CSP complet avec toutes les origines est défini dans ce PRE-COMPLIANCE (cf. §CSP spec ci-dessous). À utiliser tel quel, pas copier-coller depuis vercel.json.

**Statut :** 🔍 Signal — vérifiable via DevTools Console après déploiement.

---

### RV-3 — wrangler.toml manquant : mécanisme d'injection headers incertain

**Signal :** Sans wrangler.toml, l'approche `public/_headers` vs Worker response handler doit être déterminée à l'implémentation en examinant le mode de déploiement Cloudflare exact (`wrangler dev` output).

**Mitigation :** Ce PRE-COMPLIANCE spécifie le CONTENU des headers (valeurs + origines). Le mécanisme d'injection est à confirmer au démarrage de l'implémentation — 15 minutes de diagnostic suffisent.

**Statut :** 🔍 Signal à lever au démarrage de l'implémentation W-P0.5.

---

## Régressions potentielles

### Backend
✅ Aucun changement — fonctions Supabase intactes.

### Frontend
⚠️ `main.tsx:162-168` — remplacement du bloc SW. Risque contrôlé : le nouveau SW ne change pas le comportement réseau (pass-through identique). Testable en local via `wrangler dev`.  
✅ `index.html` — ajout d'une ligne. Aucun impact.  
✅ W-P0.6 — aucun changement.

### Database
✅ Aucun changement.

### Auth
✅ Supabase auth (localStorage) inchangé. SW ne cache pas les tokens Supabase.

### i18n
✅ Aucun nouveau texte UI en Sprint 1A.  
⚠️ CookieBanner DE/ES/IT/PT = fallback EN. Noté comme gap à adresser Sprint 2.

### Analytics
✅ GA4 gating déjà implémenté. W-P0.5 (CSP) doit whitelister `https://www.google-analytics.com` dans connect-src.

### SSE
✅ Aucun changement.

### Prompting
✅ Aucun changement.

### Billing
✅ Aucun changement.

---

## Spécifications techniques

### § CSP — Contenu complet pour Cloudflare (à utiliser tel quel)

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' data: blob: https://*.supabase.co https://replicate.delivery https://*.replicate.delivery https://picsum.photos;
  connect-src 'self' data: blob:
    https://*.supabase.co wss://*.supabase.co
    https://*.sentry.io https://*.ingest.de.sentry.io
    https://www.google-analytics.com
    https://generativelanguage.googleapis.com
    https://api.replicate.com
    https://fal.run
    https://storage.googleapis.com;
  font-src 'self' data: https://fonts.gstatic.com;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self'

X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

**Différences vs vercel.json :**
- `connect-src` enrichi : +GA4, +Gemini API, +Replicate, +FAL
- `img-src` enrichi : +picsum.photos (mock provider Telegram test)
- `script-src` : +GTM/GA4 scripts

**Option A — public/_headers (format Cloudflare Pages / Workers Assets) :**
```
/*
  Content-Security-Policy: default-src 'self'; [...]
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
```

**Option B — wrangler.toml (si CF Pages deployment confirmé) :**
```toml
[[headers]]
for = "/*"
  [headers.values]
  Content-Security-Policy = "default-src 'self'; [...]"
  X-Frame-Options = "DENY"
```

**Mécanisme à confirmer au démarrage implémentation W-P0.5** (15min diagnostic avec `wrangler dev --inspect`).

---

### § Sitemap — Contenu

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://glowrate.app/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <xhtml:link rel="alternate" hreflang="fr" href="https://glowrate.app/?lang=fr"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://glowrate.app/"/>
    <xhtml:link rel="alternate" hreflang="de" href="https://glowrate.app/?lang=de"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://glowrate.app/?lang=es"/>
    <xhtml:link rel="alternate" hreflang="it" href="https://glowrate.app/?lang=it"/>
    <xhtml:link rel="alternate" hreflang="pt" href="https://glowrate.app/?lang=pt"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://glowrate.app/"/>
  </url>
  <url>
    <loc>https://glowrate.app/plans</loc>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://glowrate.app/before-after</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://glowrate.app/legal/privacy</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://glowrate.app/legal/terms</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>
```

**Pages exclues du sitemap (noindex) :**
/auth · /upload · /enhance/* · /history · /profile · /billing · /characters · /promos · /privacy · /support · /admin/*

---

### § main.tsx — Remplacement SW exact

```typescript
// AVANT (main.tsx:161-168) :
// v15.11: SW disabled — pass-through only, unregister any existing SW
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const registration of registrations) {
      registration.unregister();
    }
  });
}

// APRÈS :
// PWA: register pass-through SW for installability (sw.js = network-only, safe)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}
```

**Note :** public/sw.js n'a pas besoin d'être modifié pour Sprint 1A. Il est déjà safe (pass-through pur).

---

### § index.html — Ajout manifest link

```html
<!-- À ajouter APRÈS <link rel="icon" href="/favicon.ico" /> (ligne 9), AVANT les preconnect -->
<link rel="manifest" href="/manifest.json" />
```

---

## Plan de protection

| Risque | Protection |
|---|---|
| SW ré-enregistré casse cache existant | sw.js vide tous les anciens caches à l'activation. Pas de régression possible. |
| CSP bloque GA4 | connect-src inclut `https://www.google-analytics.com` dans la spec ci-dessus. |
| CSP bloque Supabase | `https://*.supabase.co` + `wss://*.supabase.co` dans connect-src. |
| CSP bloque Sentry | `https://*.sentry.io` + `https://*.ingest.de.sentry.io` dans connect-src. |
| sitemap.xml inclut routes privées | Spec ci-dessus : routes /upload, /history, /profile exclues explicitement. |
| og:image non créée avant deploy | W-P0.3 = blocker : index.html référence déjà le fichier. Déployer sans l'asset = preview sociale cassée. Asset à créer EN PREMIER. |

---

## Validation de faisabilité

**W-P0.1** (manifest link) : 1 ligne HTML. Zero risque. Chrome reconnaîtra le manifest au rechargement. ✅  
**W-P0.2** (SW register) : 8 lignes modifiées. sw.js existant déjà conforme à la stratégie safe. Testable via `wrangler dev` + Chrome DevTools Application > Service Workers. ✅  
**W-P0.3** (og:image asset) : Création d'un PNG statique. Zero impact code. Validatable via opengraph.xyz ou LinkedIn post preview. ✅  
**W-P0.4** (sitemap.xml) : XML statique. Zero impact app. Validatable via Google Rich Results Test. ✅  
**W-P0.5** (CSP Cloudflare) : Mécanisme à confirmer (15min). Contenu des headers spécifié ici. Testable via `wrangler dev` + DevTools Console (erreurs CSP). ✅ sous réserve mécanisme  
**W-P0.6** (CookieBanner) : Aucune action en Sprint 1A. Gap i18n noté pour Sprint 2. ✅

**Aucune modification de `_shared/`, prompts, scoring, billing, plans, mobile path.**

---

## MISSION STATUS

```
Inventaire Sprint 1A terminé :      ✅
RÈGLE PREUVE OBLIGATOIRE appliquée : ✅
PRE-COMPLIANCE Sprint 1A produit :   ✅
Autorisation utilisateur :           ⏳ En attente
Implémentation autorisée :           ❌ Non

Prochaine action possible : USER VALIDATION CHECK → Sprint 1A implementation
```

## Questions bloquantes avant GO

| # | Question | Reco Claude |
|---|---|---|
| Q1 | Confirmer que Sprint 1A exclut bien les 4 langues manquantes du CookieBanner (DE/ES/IT/PT) — gap à Sprint 2 ? | Oui — fallback EN acceptable pour launch. |
| Q2 | L'og:image doit-elle être créée avant l'implémentation des items code (W-P0.1/W-P0.2), ou en parallèle ? | En parallèle — mais déployer APRÈS création de l'asset. |
| Q3 | Faut-il ajouter `robots.txt` mise à jour pour référencer le sitemap (convention SEO) ? | Oui — `Sitemap: https://glowrate.app/sitemap.xml` à ajouter en fin de robots.txt. |

**Si les 3 réponses sont "go reco Claude" → Aucun tranchant bloquant. Sprint 1A peut démarrer.**

---

*PRE-COMPLIANCE produit le 2026-06-06 — Aucune implémentation avant validation utilisateur explicite.*
