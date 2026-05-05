# VERIFICATION V40.3 — Sprint i18n + Persona Studio (2026-05-05)

## Scorecard before → after

| Axe | Score avant | Score après | Delta | Preuve |
|-----|------------|-------------|-------|--------|
| i18n coverage (isFr anti-pattern) | ~35 ternaires bilingues FR/EN | 3 intentionnels restants | -32 | grep `isFr\s*?` src/ → 3 hits |
| Translation key duplicates | 2 doublons top-level (profile, auth) | 0 | -2 | grep `^    profile:\|^    auth:` → 1 par fichier |
| text-[10/11px] custom classes (7 fichiers cibles) | 19 occurrences | 0 | -19 | grep `text-\[1[01]px\]` → 0 |
| TypeScript errors | 0 | 0 | = | tsc --noEmit → vide |
| Persona Studio overflow (CharactersManager) | 6 boutons ×32px sur 375px | DropdownMenu + 2 boutons | FIXÉ | CharactersManager.tsx redesigné |

---

## Items résolus avec preuve

### Phase 1 — Persona Studio
- `CharactersManager.tsx`: `isFr` supprimé, `getLevelFromPhotos()` utilisé (lignes 32, 705), `style_matrix` casté `{ positive_anchors?: string[] }` (ligne 419)
- `SettingsPageLayout.tsx`: prop `subtitle?: string` ajoutée (lignes 4-10)
- `CharactersPage.tsx`: `t('character.pageTitle')` + `t('character.pageSubtitle')` (ligne 117)
- `character:` namespace: 6/6 fichiers, clé `pageTitle: 'Persona Studio'`

### Phase 2 — i18n Sprint 2
- `FreemiumPaywallDialog`, `WaitlistForm`, `ReferralShare`, `TrustBadge`: `isFr` supprimé, confirmé grep 0 hits
- `Profile.tsx`: `deleteLabels` + `isFrProfile` + `profileLanguage` supprimés, 17 clés `t('profile.delete.*')` injectées
- `TrialActiveBanner`: `localeMap` pour 6 langues, `t('trial.active')` + `t('trial.startPlan')`
- `CreditsReceipt`: `t('receipt.creditsLeft')`
- `LegalLayout`: `t('legal.contactPrefix')`
- `profile.delete.*`: 19 clés dans les 6 fichiers, dans le bloc `profile:` existant (anti-doublon respecté)

### Phase 3 — i18n finale + lisibilité
- `Auth.tsx LegalConsentMention`: 4 ternaires → `t('auth.terms*')`, pattern split prefix/link/suffix
- `Auth.tsx handlers`: 4 toasts → `t('auth.*Toast')`
- `Cookies.tsx`: 5 strings UI → `t('cookies.*')`, markdown préservé
- `text-[10px]`/`text-[11px]` → `text-xs`: 7 fichiers ciblés, 0 résiduel
- `auth.*` (8 clés) + `cookies.*` (6 clés): fusionnés dans les blocs existants

### Correctifs post-vérification (agents)
- **CRITIQUE**: doublons `profile:` + `auth:` dans les 6 fichiers → fusionnés dans blocs existants, doublons supprimés
- **CRITIQUE**: `WaitlistForm.tsx` `language` manquant dans destructuring → `const { t, language } = useLanguage()`

---

## Items NON résolus (hors scope / backlog)

| Item | Raison | Plan |
|------|--------|------|
| `text-[10/11px]` dans ~30 autres fichiers (117 occurrences) | Hors scope Phase 3 (7 fichiers ciblés uniquement) | Sprint dédié `text-xs sweep v2` |
| `TrialActiveBanner` body dynamic strings (isFr pour pluralisation) | Requiert interpolation dans t() non supportée | Backlog — ajouter support interpolation ou accepter FR/EN |
| `CreditsReceipt` model label dynamic (isFr) | Même raison | Backlog |
| `ReferralShare` `language` variable potentiellement orpheline | Inoffensif — aucune erreur runtime | Nettoyage optionnel |

---

## Matrice Pareto (P0/P1/P2)

### P0 — Critiques (corrigés ce sprint)
- Doublons `profile:` + `auth:` dans 6 fichiers de traduction → **CORRIGÉ**
- `WaitlistForm` `language` undefined → ReferenceError sur submit → **CORRIGÉ**

### P1 — Importants (résolus)
- 32 ternaires `isFr` migrés vers `t()` en 3 phases → **CORRIGÉ**
- `Profile.tsx` deleteLabels (RGPD-critique, 17 clés, 6 langues) → **CORRIGÉ**
- `CharactersManager` overflow mobile (iPhone SE 375px) → **CORRIGÉ**

### P2 — Backlog
- text-xs sweep complet (117 occurrences restantes dans 30 fichiers)
- Interpolation dans `t()` pour strings dynamiques avec pluralisation
- `CreditsReceipt` + `TrialActiveBanner` body → full 6-lang support

---

## Anticipation des conflits

- **RÈGLE ANTI-DOUBLON confirmée essentielle**: ce sprint a violé la règle sur `profile:` et `auth:`. Rappel: toujours grep `^    [namespace]:` avant d'insérer un nouveau bloc.
- Les 3 `isFr` intentionnels restants (TrialActiveBanner body, CreditsReceipt label, Cookies markdown) doivent être documentés pour les futurs audits afin d'éviter des tentatives de migration inutiles.
- Le `localeMap` dans TrialActiveBanner (5 langues, `en` fallback via `?? 'en-US'`) est correct — `en` n'a pas besoin d'entrée explicite car c'est le fallback.
