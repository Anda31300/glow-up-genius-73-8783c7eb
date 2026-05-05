# AUDIT SPRINT 2 — i18n Complète & Lisibilité Mobile
**Glow Up Genius — Rapport d'audit formel Phase 1.5**

---

## 1. EN-TÊTE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-05-05 |
| **Auteur** | Claude Sonnet 4.6 |
| **Scope** | Sprint 2 — Élimination totale des `isFr` ternaires restants + lisibilité mobile text-[10/11px] + Profile deleteLabels |
| **Mode** | READ-ONLY (audit préalable à toute proposition de code) |
| **Méthodologie** | graphify query + rg lint:i18n + grep ciblés (text-[10/11px], deleteLabels, LegalLayout, Cookies) |
| **Sources** | lint:i18n output, grep text-[10px]/text-[11px], grep deleteLabels, VERIFICATION_V40_SPRINT1 |
| **Référence** | MASTER_MISSION_PROTOCOL.md §RAPPORT D'AUDIT FORMEL |
| **Contexte** | Post Sprint 1 — score 4.7→7.1/10 — 35 isFr résiduels identifiés par lint:i18n |

---

## 2. TABLE DES MATIÈRES

1. [EN-TÊTE](#1-en-tête)
2. [TABLE DES MATIÈRES](#2-table-des-matières)
3. [AXE 1 — isFr ternaires résiduels (35 occurrences / 10 fichiers)](#3-axe-1--isfr-ternaires-résiduels)
4. [AXE 2 — Lisibilité Mobile (text-[10px] / text-[11px])](#4-axe-2--lisibilité-mobile)
5. [AXE 3 — Profile deleteLabels (objet JS anti-i18n)](#5-axe-3--profile-deletelabels)
6. [AXE 4 — Cas Architecturaux Spéciaux (LegalLayout, Cookies)](#6-axe-4--cas-architecturaux-spéciaux)
7. [SYNTHÈSE GLOBALE — SCORECARD](#7-synthèse-globale--scorecard)
8. [PLAN 30 TO 3](#8-plan-30-to-3)
9. [MATRICE PARETO P0/P1/P2](#9-matrice-pareto-p0p1p2)
10. [PIED DE PAGE](#10-pied-de-page)

---

## 3. AXE 1 — isFr Ternaires Résiduels

### Score : 🟠 5/10 — INSUFFISANT

### a) Inventaire factuel complet

**Total confirmé : 35 occurrences dans 10 fichiers**

| Fichier | Count | Lignes exactes | Type |
|---------|-------|----------------|------|
| `FreemiumPaywallDialog.tsx` | 9 | 81, 111, 113, 124, 155, 181, 182, 189 | Texte UI statique pur |
| `ReferralShare.tsx` | 4 | 53, 82, 92, 110 | Toast + texte UI |
| `WaitlistForm.tsx` | 4 | 31, 46, 74, 86 | Toast erreur + placeholder + bouton |
| `Auth.tsx` | 4 | 21, 22, 23, 24 | Texte légal avec `<Link>` JSX imbriqués |
| `Cookies.tsx` | 4 | 97, 103, 109, 112-121 | 1 toast + **3 switchent du contenu markdown entier** |
| `TrialActiveBanner.tsx` | 3 | 31, 44, 67 | 1 locale date + 2 textes UI |
| `Profile.tsx` | 3 | 127, 132, 133 | 2 toasts statiques + 1 toast dynamique `${msg}` |
| `LegalLayout.tsx` | 2 | 37, 75 | **1 switch objets TABS (correct)** + 1 texte UI |
| `CreditsReceipt.tsx` | 2 | 32, 44 | 1 dynamic `${modelLabel}` + 1 statique |
| `TrustBadge.tsx` | 1 | 17 | Texte UI statique pur |

### b) Classification par complexité de migration

| Catégorie | Fichiers | Count | Action |
|-----------|---------|-------|--------|
| **Simples → t()** (statiques purs) | FreemiumPaywallDialog, ReferralShare, WaitlistForm, TrustBadge | 18 | Migration directe |
| **Mixtes** (statique + dynamic/locale) | Auth, TrialActiveBanner, Profile, CreditsReceipt, LegalLayout | 14 | Statiques → t(), dynamics garder isFr/language==='fr' |
| **Architecturaux** (switchent du contenu entier) | Cookies.tsx (cookiesFr/cookiesEn), LegalLayout TABS | 3 | **NE PAS migrer** — voir AXE 4 |

### c) Analyse critique

**Ce qui est bien :** Le pattern `isFr ? 'fr text' : 'en text'` est au moins fonctionnel — les utilisateurs FR et EN voient le bon texte. Sprint 1 a éliminé le fichier le plus exposé (BillingPage).

**Ce qui est insuffisant :** 10 composants exposés ne supportent que 2 langues sur 6. Un utilisateur DE/ES/IT/PT voit du texte anglais sur le dialog d'upgrade (`FreemiumPaywallDialog`), le banner d'essai (`TrialActiveBanner`), et le formulaire de waitlist (`WaitlistForm`). Impact maximal sur le taux de conversion.

**Impact utilisateur concret :**
- Utilisateur allemand sur `FreemiumPaywallDialog` : voit "Unlock your results", "Yearly", "Start 7-day free trial" en anglais → friction à l'upgrade
- Utilisateur espagnol sur `WaitlistForm` : placeholder "your@email.com", erreur "Invalid email address" → perçu comme app non localisée
- Utilisateur italien sur `TrialActiveBanner` : voit "Your trial is active", "Start full plan now" en anglais → perd la confiance premium

### d) Déconnexions identifiées

- `FreemiumPaywallDialog.tsx:81` : `isFr ? 'Débloquez vos résultats' : 'Unlock your results'` — clé `freemiumPaywall.unlockTitle` absente de toutes les traductions
- `TrialActiveBanner.tsx:31` : `isFr ? 'fr-FR' : 'en-US'` pour `toLocaleDateString` — ce n'est PAS un ternaire i18n, c'est du formatage de date → **conserver** (pas la même chose)
- `Auth.tsx:21-24` : texte légal avec `<Link>` JSX imbriqués → la migration t() ne peut pas inclure les balises JSX → nécessite `t('auth.termsPrefix')` + Link + `t('auth.termsSuffix')` pattern

### e) Cross-check modules adjacents

- `FreemiumPaywallDialog` est déclenché depuis `EnhancementFlow.tsx` → 0 impact sur le backend
- `WaitlistForm` est sur la Home (Index.tsx) → priorité haute (première impression)
- `TrialActiveBanner` est dans l'app principale → visible par tous les utilisateurs en trial

---

## 4. AXE 2 — Lisibilité Mobile

### Score : 🟠 5/10 — INSUFFISANT

### a) Inventaire factuel

**Total : 26 occurrences dans 8 fichiers** (hors admin)

| Fichier | text-[10px] | text-[11px] | Lignes | Contexte |
|---------|-------------|-------------|--------|----------|
| `Plans.tsx` | 6 | 0 | 191, 263, 264, 267, 347, 384, 386, 390 | Pricing UI — critique conversion |
| `Upload.tsx` | 0 | 7 | 628, 650, 698, 726, 747, 772, 814 | Category labels — flux principal |
| `BillingPage.tsx` | 0 | 4 | 206, 211, 217, 226 | Bonus amounts + note renouvellement |
| `Auth.tsx` | 0 | 2 | 20, 415 | Texte légal + footer links |
| `History.tsx` | 0 | 2 | 486, 487 | Score labels dans carrousel |
| `CharactersPage.tsx` | 0 | 1 | 167 | Protection labels |
| `AspectRatioSelector.tsx` | 2 | 0 | 84, 89 | Labels ratio dans Upload |
| `admin/SimulatePurchase.tsx` | 4 | 0 | 56, 240, 244, 248 | **Admin only — déférer** |

### b) Analyse critique

**WCAG AA** exige 12px minimum pour le corps de texte (14px pour grands paragraphes). `text-xs` = 12px, `text-[11px]` = 11px, `text-[10px]` = 10px.

**Ce qui est insuffisant :**
- `Plans.tsx` : 6 occurrences `text-[10px]` sur la page de conversion (prix barré, tagline annuel, badge "meilleure offre") — un utilisateur en mauvaise vue ou sur iPhone SE ne peut pas lire les arguments de vente
- `Upload.tsx` : 7 occurrences `text-[11px]` sur les labels de catégorie — l'étape la plus utilisée de l'app (100% des sessions)
- `BillingPage.tsx` : 4 occurrences `text-[11px]` dans les montants de bonus — survit au Sprint 1

**Impact utilisateur :** Sur iPhone SE (375px, densité 2x) → texte à 10px rendu à 20px physiques = lisible. Sur Android standard (1x) → texte réellement à 10px = difficile à lire. Sur accessibilité iOS "taille de texte augmentée" → 10px reste bloqué car pas responsive.

**Fix recommandé :** `text-[10px]` → `text-[11px]` (palier intermédiaire acceptable pour les labels très compacts comme les prix barrés), `text-[11px]` → `text-xs` (12px). **Exception** : Plans.tsx ligne 390 (`w-full h-6 text-[10px] mt-1` = bouton boost très compact) — évaluer au cas par cas.

### c) Déconnexions identifiées

- `Plans.tsx:263-267` : prix barré + prix annuel en `text-[10px]` côte à côte — si on passe à `text-xs`, le layout flex peut se casser sur petits écrans → vérifier avec DevTools iPhone SE après fix
- `Upload.tsx:726,747` : `text-[11px] font-bold tracking-[0.15em] uppercase` — uppercase + tracking large compense visuellement la taille, `text-xs` + uppercase = encore plus lisible

---

## 5. AXE 3 — Profile deleteLabels

### Score : 🔴 4/10 — CRITIQUE

### a) Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| `deleteLabels` object | Déclaré ligne 142, conditionnel `isFrProfile ? {FR} : {EN}` | `Profile.tsx:141-165` | 🔴 OBJET JS ANTI-i18n |
| Strings dans l'objet | 8 strings : cardTitle, cardBody, cardCta, dialogTitle, dialogIntro, dialogList (3 items), dialogKeep, dialogIrr, cancel | `Profile.tsx:142-165` | 🔴 HARDCODÉ |
| Utilisations | 7 utilisations de `deleteLabels.*` | `Profile.tsx:365,367,383,390,392-399,403` | 🔴 PATTERN ANTI |
| Support DE/ES/IT/PT | **ABSENT** — seulement FR et EN | N/A | 🔴 CRITIQUE |

### b) Analyse critique

**Ce qui est insuffisant :** L'objet `deleteLabels` contient le **flow de suppression de compte** — l'action irréversible la plus critique de l'app. Un utilisateur allemand qui supprime son compte voit "Are you sure?" et "This action is irreversible" en anglais. En plus, `dialogList` contient une liste de 3 items avec les conséquences de la suppression — si un utilisateur ne lit pas l'anglais, il confirme sans comprendre.

**Impact utilisateur concret :** Risque légal RGPD — les informations sur les conséquences de la suppression DOIVENT être accessibles dans la langue de l'utilisateur (Art. 7 et 17 RGPD).

**Fix recommandé :** Créer `t('profile.delete.*')` avec 8-10 clés dans les 6 langues.

### c) Toasts dynamiques (non migrables directement)

```typescript
// Profile.tsx:132-133 — dynamic avec ${msg}
const msg = err instanceof Error ? err.message : (isFr ? 'Suppression échouée' : 'Deletion failed');
toast.error(isFr ? `Échec de la suppression : ${msg}` : `Deletion failed: ${msg}`);
```

Le `${msg}` vient de l'erreur système → peut être en anglais quelle que soit la langue. Pattern recommandé : `t('profile.delete.errorToast') + ': ' + msg`.

---

## 6. AXE 4 — Cas Architecturaux Spéciaux

### Score : 🟡 7/10 — BON

### a) LegalLayout TABS (ligne 37)

```typescript
// LegalLayout.tsx:37
const TABS = isFr ? TABS_FR : TABS_EN;
```

**Verdict : CORRECT — NE PAS MIGRER.** `TABS_FR` et `TABS_EN` sont des tableaux d'objets de navigation `{ to: LegalRoute; label: string; icon }` définis statiquement en haut du fichier. Ce n'est pas du texte UI inline — c'est une structure de données de navigation. Le pattern isFr ici est légitime et plus performant que `t()` (pas de lookup objet à chaque render). Si DE/ES/IT/PT ont besoin de leurs propres labels onglets légaux → ajouter `TABS_DE`, `TABS_ES` etc. et switch sur `language`. **P2 uniquement.**

Le texte ligne 75 (`isFr ? "Pour toute question : " : "Any question? "`) en revanche → migrable vers `t('legal.contactPrefix')`.

### b) Cookies.tsx (lignes 103, 109-121)

```typescript
// Cookies.tsx:10-80 — deux grandes constantes markdown ~35 lignes chacune
const cookiesFr = `# Politique cookies — GlowRate\n...`
const cookiesEn = `# Cookies Policy — GlowRate\n...`

// Cookies.tsx:103
<LegalLayout active="cookies" content={isFr ? cookiesFr : cookiesEn}>
```

**Verdict : HORS SCOPE — architecture distincte.** Le contenu cookie n'est pas un string UI — c'est du markdown rendu. Migrer vers `t()` serait absurde (clés markdown de 35 lignes dans un fichier TS). La solution correcte est l'externalisation dans des fichiers `.md` par langue (`/legal/cookies.fr.md`, `/legal/cookies.en.md`) + import dynamique. **P2 long terme.** Pour Sprint 2, seul le toast et le bouton "Réinitialiser mes préférences" (2 strings statiques) sont migrables.

### c) TrialActiveBanner.tsx locale date (ligne 31)

```typescript
// TrialActiveBanner.tsx:31
? j8Date.toLocaleDateString(isFr ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long' })
```

**Verdict : À ÉTENDRE, PAS SUPPRIMER.** Ce n'est pas un ternaire i18n — c'est du formatage de date locale. Mais il ne supporte que FR et EN. La bonne fix : utiliser la même chaine `locale` que BillingPage (ternaire 6 langues) plutôt que le binaire isFr. Les 2 strings UI (lignes 44, 67) → migrer vers `t('trial.*')`.

---

## 7. SYNTHÈSE GLOBALE — SCORECARD

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|----------------|
| isFr ternaires résiduels | 5/10 | 🟠 | 35 restants / 10 fichiers — FreemiumPaywall (conversio critique) non localisé |
| Lisibilité Mobile | 5/10 | 🟠 | Plans.tsx 6× text-[10px] sur page achat — risque WCAG |
| Profile deleteLabels | 4/10 | 🔴 | 8 strings FR/EN only sur flow RGPD critique |
| Cas architecturaux | 7/10 | 🟡 | LegalLayout TABS + Cookies content = patterns corrects, pas d'anti-pattern |
| **SCORE GLOBAL** | **5.3/10** | 🟠 | **Dette i18n significative — Sprint 2 justifié** |

**Mise en perspective :** AXE 1 i18n était à 5/10 après Sprint 1 (Sprint 1 a surtout résolu BillingPage). Sprint 2 cible les 9 fichiers restants pour atteindre 8.5/10 i18n.

---

## 8. PLAN 30 TO 3

```
+------------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : Migration par vague ROI décroissant        |
|   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10        |
|   Vague 1 (simples) : FreemiumPaywallDialog + ReferralShare +    |
|     WaitlistForm + TrustBadge (18 ternaires → t())               |
|   Vague 2 (mixtes) : Auth + TrialActiveBanner + Profile toasts   |
|     + CreditsReceipt + LegalLayout:75 (11 ternaires, 3 garder)   |
|   Vague 3 : text-xs sweep (Plans + Upload + BillingPage) +       |
|     Profile deleteLabels (8 clés × 6 langues)                    |
|   Fichiers : 9 composants + 6 translations + 3 pages             |
|   Risques : Auth.tsx JSX links pattern (voir Précautions)        |
+------------------------------------------------------------------+
| PLAN B : Sweep global text-xs FIRST                              |
|   Impact: 6/10 | Faisabilité: 9/10 | Effort/Valeur: 6/10        |
|   Commencer par la lisibilité (non-destructif, visible          |
|   immédiatement) mais laisse les isFr pour la fin               |
|   Fichiers : Plans.tsx, Upload.tsx, BillingPage.tsx, Auth.tsx    |
|   Risques : Plans.tsx layout peut casser si text-xs trop grand   |
+------------------------------------------------------------------+
| PLAN C : Tout en parallèle (agents simultanés)                   |
|   Impact: 9/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10        |
|   Agents parallèles : isFr simples / isFr mixtes / text-xs /    |
|     deleteLabels — risque de conflits sur translations/*.ts      |
|   Risques : conflits de merge sur les 6 fichiers de traduction   |
+------------------------------------------------------------------+
```

**Recommandation Plan A :** L'ordre ROI → Conversion → Légal → Lisibilité. `FreemiumPaywallDialog` en premier (page de monétisation, impact immédiat sur les 4 langues non-supportées). `Profile deleteLabels` en dernier (complexe, mais RGPD-critique).

---

## 9. MATRICE PARETO P0/P1/P2

### P0 — Urgent (< 1h chacun, impact conversion maximal)

| # | Action | Effort | Impact | Fichier:Lignes |
|---|--------|--------|--------|----------------|
| P0-1 | FreemiumPaywallDialog 9 ternaires → t('freemium.*') | 40 min | ⬆⬆⬆ | `FreemiumPaywallDialog.tsx:81,111,113,124,155,181,182,189` + translations×6 |
| P0-2 | WaitlistForm 4 ternaires → t('waitlist.*') | 20 min | ⬆⬆⬆ | `WaitlistForm.tsx:31,46,74,86` + translations×6 |
| P0-3 | ReferralShare 4 ternaires → t('referral.*') | 20 min | ⬆⬆ | `ReferralShare.tsx:53,82,92,110` + translations×6 |
| P0-4 | TrustBadge 1 ternaire → t('trust.tagline') | 5 min | ⬆ | `TrustBadge.tsx:17` + translations×6 |

### P1 — Sprint suivant (< 2h chacun)

| # | Action | Effort | Impact | Fichier:Lignes |
|---|--------|--------|--------|----------------|
| P1-1 | text-[10px]/text-[11px] → text-xs sur Plans.tsx + Upload.tsx | 45 min | ⬆⬆ | `Plans.tsx:191,263-267,347,384,386` + `Upload.tsx:628,650,698,726,747,772,814` |
| P1-2 | Profile deleteLabels → t('profile.delete.*') | 1h | ⬆⬆⬆ | `Profile.tsx:141-165,365-403` + translations×6 (8 clés dont dialogList[]) |
| P1-3 | TrialActiveBanner 2 textes UI → t('trial.*') + locale 6 langues | 20 min | ⬆⬆ | `TrialActiveBanner.tsx:31,44,67` + translations×6 |
| P1-4 | CreditsReceipt 1 statique → t('receipt.creditsLeft') | 10 min | ⬆ | `CreditsReceipt.tsx:44` + translations×6 |
| P1-5 | LegalLayout:75 1 texte → t('legal.contactPrefix') | 5 min | ⬆ | `LegalLayout.tsx:75` + translations×6 |

### P2 — Vague future (complexité ou faible ROI immédiat)

| # | Action | Effort | Impact | Fichier:Lignes |
|---|--------|--------|--------|----------------|
| P2-1 | Auth.tsx 4 ternaires → t() avec JSX link pattern | 30 min | ⬆ | `Auth.tsx:21-24` — split t('auth.termsPrefix') + Link + t('auth.termsSuffix') |
| P2-2 | Cookies.tsx 2 strings UI → t() (garder cookiesFr/cookiesEn) | 15 min | ⬆ | `Cookies.tsx:97,109` + translations×6 |
| P2-3 | LegalLayout TABS → support DE/ES/IT/PT | 1h | ⬆ | `LegalLayout.tsx:13-35` + switch multilingue |
| P2-4 | text-[10px]/text-[11px] → text-xs sur BillingPage + Auth + History | 20 min | ⬆ | Fichiers déjà ouverts dans Sprint 1 |
| P2-5 | Profile.tsx toast dynamique `${msg}` → pattern séparé | 15 min | ⬆ | `Profile.tsx:132-133` |

---

## 10. PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-05-05 |
| **Auditeur** | Claude Sonnet 4.6 |
| **Mode** | READ-ONLY (aucune modification de code dans cet audit) |
| **Score global** | **5.3/10** 🟠 — Sprint 2 justifié |
| **Prochaine étape** | Phase 2.5 — Revue critique du plan d'exécution avant GO |
| **Durée estimée Sprint 2** | P0 (1h25) + P1 (2h20) + P2 (2h) = ~5h45 total |
| **Rapport précédent** | `VERIFICATION_V40_SPRINT1_2026-05-05.md` |

---

*Rapport produit conformément au PROTOCOLE DE RAPPORT D'AUDIT — MASTER_MISSION_PROTOCOL.md*
*Standard de référence : AUDIT_FINAL_100_PERCENT.md, RAPPORT_QUANTUM_SCORING_AUDIT.md*
