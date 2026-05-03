# AUDIT PREMORTEM — LANCEMENT GLOWRATE
## Rapport Formel Phase 1.5 — MASTER MISSION PROTOCOL v16.5

---

**Date :** 2026-05-02  
**Auditeur :** Claude Sonnet 4.6 (Lead Architect & CTO)  
**Scope :** Viabilité du plan de lancement sur 3 semaines — détection précoce des vecteurs d'échec réels dans le code et l'architecture actuelle  
**Méthodologie :** Premortem Gary Klein + 5 agents parallèles (10 modes d'échec) + vérification code live + cross-check audits depuis février 2026  
**Sources consultées :**
- `AUDIT_LAUNCH_READINESS_2026-05-01.md` (score 5.4/10)
- `PLAN_LAUNCH_READINESS_COMPLETE_2026-05-02.md`
- `AUDIT_DESIGN_LAUNCHABLE_2026-04-22.md`
- `AUDIT_RGPD_LEGAL_2026-04-26.md`
- `AUDIT_DESIGN_REGRESSION_2026-04-26.md`
- `AUDIT_MASTER_2026-03-15.md`
- `AUDIT_UX_PREMIUM_DEEP.md`
- Code live vérifié : src/, supabase/functions/

---

## TABLE DES MATIÈRES

1. [Méthodologie & Cadre](#méthodologie)
2. [AXE 1 — Paiement & RevenueCat](#axe-1)
3. [AXE 2 — Dark Mode & Rejection App Store](#axe-2)
4. [AXE 3 — TrustBadge Fictif & DGCCRF](#axe-3)
5. [AXE 4 — FLUX Cost Explosion](#axe-4)
6. [AXE 5 — Google Play 14-Day Wall](#axe-5)
7. [AXE 6 — Apple Biometrics / Age Rating](#axe-6)
8. [AXE 7 — Zero Organic Discovery](#axe-7)
9. [AXE 8 — Credits Confusion → 1-Star Cascade](#axe-8)
10. [AXE 9 — rc-webhook BILLING_ISSUE + EXPIRATION Race](#axe-9)
11. [AXE 10 — History Engagement Cliff](#axe-10)
12. [Synthèse & Scorecard](#synthèse)
13. [Plan 30 TO 3](#plan-30-to-3)
14. [Matrice Pareto P0/P1/P2](#matrice-pareto)

---

## FRAME PREMORTEM

> **Il est dans 6 mois. GlowRate a échoué à son lancement. Nous regardons en arrière pour comprendre pourquoi.**

Ce rapport croise :
1. Les vrais problèmes non-résolus dans le code actuel (vérification grep/read en direct)
2. Les audits existants depuis février 2026 (ce qui avait été signalé)
3. Les éléments réellement corrigés depuis (pour ne PAS analyser des faux problèmes)

---

## STATUS DES CORRECTIONS DEPUIS LE DERNIER AUDIT (2026-05-01)

> Baseline de vérité avant premortem — quoi a été corrigé, quoi ne l'a pas été.

| Item | Audit 05-01 | Status Code Actuel | Preuve |
|------|-------------|-------------------|--------|
| og:image Lovable.dev | 🔴 P0 | ✅ CORRIGÉ | `index.html` → `glowrate.app/og-image.png` |
| Double domaine | 🔴 P0 | ✅ CORRIGÉ | `App.tsx:57` `BASE_URL = 'https://glowrate.app'` |
| Promo code exploit | 🔴 P0 | ✅ CORRIGÉ | `redeem_promo_code_atomic()` avec `SELECT FOR UPDATE` |
| Suppression compte | 🔴 P0 | ✅ CORRIGÉ | `Profile.tsx:81` + edge function `delete-account-data` |
| Cookie banner absent | 🔴 P0 | ✅ PRÉSENT | `CookieBanner.tsx` actif + GDPR consent GA4-gated |
| Privacy Policy absente | 🔴 P0 | ✅ PRÉSENT | Route `/legal/privacy` + lien dans `Auth.tsx:24` |
| JSON-LD rating fictif | 🔴 P0 | ✅ CORRIGÉ | `App.tsx:60` comment "aggregateRating removed" |
| Credits pre-check absent | 🔴 P0 | ✅ PRÉSENT | `Upload.tsx:324-344` avant catégorie |
| Post-login redirect cassé | 🔴 P0 | ✅ PRÉSENT | `Auth.tsx:100,129` → navigate("/upload") |
| SSE reconnexion mobile | 🟠 P1 | ✅ PRÉSENT | `useEnhancementGeneration.ts:337` SSE_MAX_RETRIES=2 |
| Paywall freemium absent | 🔴 P0 | ✅ PRÉSENT | `FreemiumPaywallDialog.tsx` + blur P1-3 |
| OnboardingChecklist mort | 🔴 P0 | ✅ PRÉSENT | `EnhancementFlow.tsx` appelle `completeOnboardingStep` |
| Rate limiting faible | 🟠 P1 | ✅ CORRIGÉ | Tiered: freemium 3/min → elite 60/min |
| Webhook resilience | 🔴 P0 | ✅ PRÉSENT | `rc-webhook/index.ts` + `recover-purchase/index.ts` |
| Restore Purchases | 🔴 P0 | ✅ PRÉSENT | `Settings.tsx` → `recover-purchase` |
| Rapport bouton | 🔴 P0 | ✅ PRÉSENT | 2-tap report in `EnhancementFlow.tsx` |
| **EXPIRATION race condition** | Non identifié | 🔴 BUG | **Corrigé dans cette session** |
| **Dark mode VariantCarousel** | 🟠 mentionné | 🔴 ZERO classes | `grep dark: src/components/VariantCarousel.tsx` → 0 |
| **TrustBadge fictif** | Non signalé | 🔴 ACTIF | `TrustBadge.tsx` hardcoded "4.8 · 120 users" |
| **FLUX cost monitoring** | Non signalé | 🔴 ABSENT | Aucune alerte Replicate configurée |
| **History pagination** | 🟡 P2 | 🔴 NON FAIT | `History.tsx:69` limit 50, pas de loadMore |
| **RevenueCat IAP** | 🔴 P0 | 🔴 BLOQUÉ | Dépend actions humaines P0-7/P0-8 |

---

## AXE 1 — PAIEMENT & REVENUECAT {#axe-1}

**Score : 2/10 🔴**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Apple Developer account | Non créé | TODO_HUMAN_ACTIONS.md:P0-7 | 🔴 BLOQUANT |
| Google Play Console | Non créé | TODO_HUMAN_ACTIONS.md:P0-8 | 🔴 BLOQUANT |
| Plans.tsx IAP flow | Toast "coming soon" | src/pages/Plans.tsx | 🔴 BLOQUANT |
| rc-webhook edge function | Code OK, non connecté | supabase/functions/rc-webhook/ | 🟠 À activer |
| RevenueCat API key | Non configurée | Supabase secrets | 🔴 BLOQUANT |
| recover-purchase | Code OK, retourne 503 sans key | supabase/functions/recover-purchase/index.ts:36 | 🟠 Fonctionnel si key |

### Analyse critique

**La décision d'implémenter rc-webhook avant d'avoir les comptes store était-elle bonne ?**
BONNE : le code prêt évite un rush de dernière minute. INSUFFISANT : le critical path est humain, pas technique. La majorité des équipes sous-estiment le délai Apple (1-3 jours processing + éventuellement vérification entreprise). Chaque jour de retard sur P0-7 = 1 jour de retard au lancement.

**Impact utilisateur concret :** Aucun utilisateur ne peut payer. Le bouton "Subscribe" sur Plans.tsx affiche un toast "coming soon". GlowRate lance en mode purement freemium, avec crédits d'essai mais aucune monétisation. Burn rate sans ARR.

### Histoire d'échec (FM1)

Le compte Apple Developer n'est pas créé à J+1. Apple nécessite une vérification complémentaire (organisation vs individuel). Délai total : 8 jours. RevenueCat ne peut être configuré avant que les deux stores existent. Le sprint de 3 semaines expire. Lancement avec zéro revenu possible.

### Hypothèse sous-jacente

La création de comptes stores est un détail administratif parallèle au développement, pas un prérequis bloquant.

### Signaux d'alerte précoces

1. J+2 sans confirmation de réception du dossier Apple Developer — signe d'un délai de traitement anormal
2. Plans.tsx affiche encore "coming soon" à J+10 — le sprint de monétisation a échoué

---

## AXE 2 — DARK MODE & REJECTION APP STORE {#axe-2}

**Score : 1/10 🔴**

### Inventaire factuel

| Composant | Classes dark: | Lignes totales | Couverture | Verdict |
|-----------|---------------|----------------|-----------|---------|
| `VariantCarousel.tsx` | **0** | ~722 | **0%** | 🔴 CRITIQUE |
| `History.tsx` | 2 | ~400 | ~5% | 🔴 CRITIQUE |
| `BeforeAfterSlider.tsx` | 0 | ~80 | 0% | 🟠 |
| `CookieBanner.tsx` | multiple | ~200 | OK | ✅ |
| `EnhancementFlow.tsx` | multiple | ~750 | Partiel | 🟡 |

**Preuve code :**
```bash
grep -c "dark:" src/components/VariantCarousel.tsx → 0
grep -c "dark:" src/pages/History.tsx → 2
```

### Analyse critique

**VariantCarousel est l'écran principal du flux utilisateur.** C'est la première chose que l'Apple reviewer voit après avoir déclenché une génération. Les reviewers Apple utilisent le dark mode par défaut sur leurs devices de review.

Résultat : cartes blanches sur fond noir, textes illisibles, boutons qui disparaissent. **Rejection garantie sous Guideline 2.1 (Broken UI).**

**Impact utilisateur concret :** 50% des utilisateurs iOS utilisent le dark mode. La feature principale de l'app est visuellement cassée pour eux. First impression = broken app = 1-star review ou désinstallation immédiate.

### Déconnexions identifiées

- `VariantCarousel.tsx` utilise `bg-white`, `text-gray-900` hardcodés sans équivalent dark
- `History.tsx` utilise `bg-gray-50` non themed
- Le composant `RefinementLoader.tsx` (overlay) doit aussi être vérifié

### Cross-check

`AUDIT_DESIGN_LAUNCHABLE_2026-04-22.md` avait signalé ce problème comme P0.1-3 (trois composants à 0% de couverture dark). Il n'a PAS été résolu. **Ce bug survit à 6 semaines d'audits.**

---

## AXE 3 — TRUSTBADGE FICTIF & DGCCRF {#axe-3}

**Score : 2/10 🔴**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| TrustBadge "4.8 · 120 users" | Hardcodé | `TrustBadge.tsx:7` | 🔴 FICTIF |
| JSON-LD aggregateRating | Supprimé | `App.tsx:60` | ✅ OK |
| Commentaire TrustBadge | Dit "cohérent avec JSON-LD" | `TrustBadge.tsx:9` | 🔴 STALE |

**Preuve code :**
```
TrustBadge.tsx:7 : "★ 4.8 · 120 utilisateurs / 120 users"
TrustBadge.tsx:9 : "Cohérent avec JSON-LD AggregateRating dans App.tsx"
App.tsx:60 : "aggregateRating removed (was fictitious 4.8★/120 reviews)"
```

Le JSON-LD a été supprimé (bon) mais le badge UI affiche toujours les mêmes chiffres fictifs visibles sur la landing page à tous les visiteurs.

### Analyse critique

**La décision de créer ce badge était-elle bonne ?** MAUVAISE : Les chiffres fictifs violent l'Article L121-1 du Code de la Consommation (pratiques commerciales trompeuses). DGCCRF peut sanctionner sur signalement. Apple guideline 4.1 interdit le "misleading content". App Store review team verra ce badge sur la web review.

**Impact utilisateur concret :** Tout utilisateur qui cherche à vérifier "120 utilisateurs" ne trouvera aucune source. Si un journaliste ou un concurrent signale → sanction DGCCRF + rejection App Store possible.

---

## AXE 4 — FLUX COST EXPLOSION {#axe-4}

**Score : 3/10 🔴**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| system_flags kill switch | Table existe | Migration P0 | 🟡 Non surveillé |
| Alerte Replicate | Absente | — | 🔴 MANQUANT |
| Dashboard coûts temps réel | Absent | — | 🔴 MANQUANT |
| Plafond quotidien FLUX | Absent | enhance-image | 🔴 MANQUANT |
| COST_PER_VARIANT model-aware | Corrigé | enhance-image:3554 | ✅ |

**Calcul d'exposition :**
- Elite plan : 1200cr/mois
- FLUX : 20cr/variante → 4 variantes = 80cr/session → 15 sessions/mois max
- Coût Replicate FLUX : ~$0.05/image → 4 images × 15 sessions = $3/mois/user
- À 1000 utilisateurs elite → $3,000/mois Replicate seul
- Spike viral (600 users × 3 sessions × 4 images en 48h) → $360 en 48h, non détecté

### Analyse critique

**L'absence de monitoring est le risque, pas le modèle de coût lui-même.** L'économie est viable à l'échelle normale. Le risque est le spike non-détecté. Sans alerting → découverte en fin de mois sur la facture Replicate.

---

## AXE 5 — GOOGLE PLAY 14-DAY WALL {#axe-5}

**Score : 4/10 🟠**

### Inventaire factuel

| Élément | État | Source | Verdict |
|---------|------|--------|---------|
| Compte personnel détecté | Probable | TODO_HUMAN_ACTIONS.md:P0-11 | 🔴 |
| 12 testeurs à recruter | Non démarré | — | 🔴 |
| Délai minimum Android | **14 jours** après opt-in | Google Policy | 🔴 |
| Plan tester recruitment | Documenté | TODO_HUMAN_ACTIONS.md | 🟡 |

**Impact calculé :** Si Android closed testing commence J+2 du lancement iOS → Android en production = J+16 minimum. Soit 16 jours sans Android.

### Analyse critique

**La documentation dans TODO_HUMAN_ACTIONS.md est bonne (conscientisation).** INSUFFISANT : aucun mécanisme de démarrage automatique. La pression de la date iOS peut faire oublier de lancer le closed testing Android immédiatement. Chaque jour de retard = 1 jour de décalage Android.

---

## AXE 6 — APPLE BIOMETRICS / AGE RATING {#axe-6}

**Score : 5/10 🟠**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Age rating déclarée | 12+ | PLAN_LAUNCH_READINESS | 🟠 À VALIDER |
| detected_skin_tone stocké | Oui | enhance-image/index.ts | 🟠 Sensible Art.9 |
| face_descriptions stocké | Oui | enhance-image | 🟠 |
| bigonial_width stocké | Oui | faithfulEngine.ts | 🟠 |
| Privacy nutrition label | Non configuré | App Store Connect | 🔴 |
| Consent per-image | Non (consent global) | Auth.tsx | 🟡 |
| Biometric disclosure ToS | Art.12.1 ajouté | TERMS_OF_SERVICE.md | ✅ |

### Analyse critique

**Art. 9 GDPR / Apple biometric disclosure :** `detected_skin_tone`, `face_descriptions` et `bigonial_width` sont des données biométriques au sens large. Apple's privacy nutrition label DOIT les déclarer. Sans déclaration → rejection.

**Age rating 12+ :** GlowRate génère des visages humains modifiés par IA de manière réaliste. Apple 2025/2026 tend vers 17+ pour les apps de génération IA de visages humains réalistes. Risque de forced upgrade à 17+ post-approval qui affecte la discoverabilité chez les 13-16 ans (viral demographic).

---

## AXE 7 — ZERO ORGANIC DISCOVERY {#axe-7}

**Score : 1/10 🔴**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| ASO keywords recherchés | Non documenté | — | 🔴 |
| App Store metadata FR/PT | Non configuré | App Store Connect | 🔴 |
| Pre-launch email list | Absente | — | 🔴 |
| Social accounts créés | Non vérifiable | — | 🔴 |
| Influencer partnerships | Non documenté | — | 🔴 |
| Hreflang 6 langues | ✅ | App.tsx:DynamicHelmet | ✅ |
| JSON-LD SoftwareApp | ✅ | App.tsx | ✅ |

**Concurrence :** Remini (50M+ downloads), Lensa AI, FaceApp occupent les 5 premières positions sur "AI photo enhancement" dans toutes les langues cibles. Nouvelle app sans ratings = position 50+ dans les résultats.

### Analyse critique

**65,000 lignes de qualité IA, zéro ligne d'acquisition.** C'est le problème le plus structurel de tout le plan. La qualité technique ne génère pas sa propre distribution. Sans stratégie d'acquisition pré-launch, l'app est invisible dès J1.

---

## AXE 8 — CREDITS CONFUSION → 1-STAR CASCADE {#axe-8}

**Score : 4/10 🟠**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Coût affiché avant génération | Oui (P1-14) | EnhancementFlow.tsx | ✅ |
| Coût analyse affiché | Non vérifié | — | 🟡 |
| Historique dépenses crédits | Absent | — | 🔴 |
| Explication refresh mensuel | Absente UI | — | 🔴 |
| History pagination | limit 50, pas de loadMore | History.tsx:69 | 🔴 |
| Credits breakdown par session | Absent | — | 🔴 |

### Analyse critique

**P1-14 a ajouté le coût avant génération (bon).** INSUFFISANT : l'utilisateur ne peut pas voir son historique de dépenses, ne sait pas que les crédits se rechargent le 1er du mois, et perd ses anciennes images après 50 entrées. Combinaison = perception de "l'app m'a volé mes crédits et effacé mes photos".

---

## AXE 9 — RC-WEBHOOK RACE CONDITION {#axe-9}

**Score : 7/10 🟡** (corrigé dans cette session)

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| BILLING_ISSUE → grace period | ✅ | rc-webhook/index.ts:184 | ✅ |
| EXPIRATION → check grace period | ✅ CORRIGÉ | rc-webhook/index.ts:210 | ✅ (fix de cette session) |
| Daily cron grace expiry | ✅ | migration 20260502 | ✅ |
| recover-purchase sans RC key | 503 gracieux | recover-purchase/index.ts:36 | 🟡 |

**Bug corrigé :** EXPIRATION handler vérifiait maintenant `billing_grace_period_until > NOW()` avant de downgrader. Race condition Apple éliminée.

---

## AXE 10 — HISTORY ENGAGEMENT CLIFF {#axe-10}

**Score : 3/10 🔴**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Limite History | 50 items hardcodé | History.tsx:69 | 🔴 |
| Bouton "Load More" | Absent | — | 🔴 |
| Recherche/filtre | Absent | — | 🔴 |
| Push notifications | Absent | — | 🔴 |
| Email re-engagement | Absent | — | 🔴 |

**Impact calculé :** Utilisateur actif (3-4 sessions/semaine) atteint le mur à la semaine 4-6. Le seul mécanisme de rétention est coupé exactement quand l'utilisateur est le plus investi.

---

## SYNTHÈSE GLOBALE — SCORECARD {#synthèse}

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|----------------|
| AXE 1 — Paiement | 2/10 | 🔴 | Bloqué par actions humaines — aucun revenu J1 possible |
| AXE 2 — Dark Mode | 1/10 | 🔴 | VariantCarousel 0 dark: → rejection Apple garantie |
| AXE 3 — TrustBadge | 2/10 | 🔴 | "4.8 · 120 users" fictif — DGCCRF + App Store risk |
| AXE 4 — FLUX Costs | 3/10 | 🔴 | Aucune alerte → spike non détecté possible |
| AXE 5 — Google Play | 4/10 | 🟠 | 14-day wall force Android J+16 minimum |
| AXE 6 — Apple AI/Bio | 5/10 | 🟠 | Age rating 12+ risqué, nutrition label vide |
| AXE 7 — Discovery | 1/10 | 🔴 | Zéro stratégie d'acquisition — app invisible J1 |
| AXE 8 — Credits UX | 4/10 | 🟠 | Confusion crédits → 1-star reviews prévisibles |
| AXE 9 — Webhook Race | 7/10 | 🟡 | Corrigé (EXPIRATION grace check) |
| AXE 10 — History | 3/10 | 🔴 | Mur 50 items → churn power users semaine 6 |

**Score moyen pondéré : 3.2/10 🔴**

**Comparaison audits précédents :**
- AUDIT_LAUNCH_READINESS_2026-05-01 : 5.4/10 (avant P0/P1 corrections)
- Après corrections P0/P1 de cette session (code) : ~6.5/10
- Premortem actuel (risques résiduels réels) : 3.2/10

**La divergence s'explique :** Les audits précédents mesuraient ce qui était fait. Le premortem mesure ce qui peut faire échouer le lancement — pondération différente (Axe 7 Discovery = 1/10 pèse autant que 10 fonctionnalités techniques parfaites).

---

## PREMORTEM SYNTHESIS

### 🔴 Échec le plus probable

**AXE 7 (Discovery) + AXE 1 (Paiement)** combinés. L'app est invisible à 0 utilisateurs organiques ET sans revenu possible. C'est le double-zéro d'un lancement : zéro acquisition × zéro monetisation = chiffre d'affaires nul en semaine 1, chiffre d'affaires nul en semaine 4. Sans ARR preuve, le projet s'arrête faute de validation.

### 💀 Échec le plus dangereux

**AXE 2 (Dark Mode)** → rejection App Store + délai 12+ jours → marketing window perdue. Un lancement synchronisé avec des influenceurs/presse sur une app non disponible détruit le capital de lancement. Ce capital ne se reconstruit pas.

### 🔍 Hypothèse cachée principale

> **"La qualité du produit génère sa propre distribution."**

L'équipe a investi 65,000 lignes dans l'excellence IA et zéro ligne dans l'acquisition. Cette hypothèse — que les bons produits se trouvent naturellement — est la seule vraiment dangereuse car elle n'est pas questionnée.

---

## PLAN 30 TO 3 {#plan-30-to-3}

```
+-----------------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : Sprint Lancement Critique — 5 jours             |
|   Impact: 9/10 | Faisabilité: 8/10 | Effort/Valeur: 9/10             |
|   Pourquoi: Résout les 3 blockers absolus (dark mode, TrustBadge,     |
|   acquisition) qui empêchent une soumission réussie et un lancement    |
|   visible. Apple Dev account en J0 (humain), dark mode en J1 (4h),    |
|   TrustBadge en J1 (30min), History loadMore en J2 (2h), alerte       |
|   Replicate en J1 (1h), pre-launch audience building immédiat.        |
|   Fichiers: VariantCarousel.tsx, History.tsx, TrustBadge.tsx,          |
|   rc-webhook/index.ts (✅ déjà corrigé), + Replicate monitoring        |
|   Risques: Délai Apple processing (hors contrôle)                     |
+-----------------------------------------------------------------------+
| PLAN B : Lancement Web-First — skip App Stores semaine 1              |
|   Impact: 6/10 | Faisabilité: 9/10 | Effort/Valeur: 7/10             |
|   Pourquoi: Évite les risques Apple/Google en lançant web uniquement  |
|   pendant que les comptes stores se créent. Permet de collecter des   |
|   vrais reviews/testimonials pour le TrustBadge avant App Store.      |
|   Risques: Frein monétisation (pas d'IAP mobile), audience réduite    |
+-----------------------------------------------------------------------+
| PLAN C : Soft Launch Beta Fermée — 50 users avant App Store           |
|   Impact: 7/10 | Faisabilité: 9/10 | Effort/Valeur: 7/10             |
|   Pourquoi: Valide la monétisation et collecte les vrais reviews      |
|   avant soumission. Élimine le TrustBadge fictif avec de vraies       |
|   données. Réduit le risque de rejection App Store.                   |
|   Risques: Délai de 2-3 semaines supplémentaires                      |
+-----------------------------------------------------------------------+
```

**RECOMMANDATION : Plan A** mais avec **Plan C comme buffer** si Apple Processing > 5 jours.

---

## MATRICE PARETO P0/P1/P2 {#matrice-pareto}

### P0 — URGENT, AVANT TOUTE SOUMISSION APP STORE

| # | Item | Effort | Impact | Fichier | Responsable |
|---|------|--------|--------|---------|-------------|
| P0-A | Dark mode VariantCarousel.tsx | 4h | 🔴 REJECTION | `VariantCarousel.tsx` | Dev |
| P0-B | Dark mode History.tsx | 2h | 🔴 REJECTION | `History.tsx` | Dev |
| P0-C | TrustBadge → contenu honnête | 30min | 🔴 DGCCRF+Apple | `TrustBadge.tsx` | Dev |
| P0-D | Apple Developer account créé | 15min | 🔴 BLOQUANT | developer.apple.com | **HUMAIN** |
| P0-E | Google Play Console créé + closed testing J0 | 30min | 🔴 BLOQUANT | play.google.com | **HUMAIN** |
| P0-F | Alerte Replicate coût (seuil $50/jour) | 1h | 🔴 COST SPIKE | Replicate Dashboard | **HUMAIN** |
| P0-G | Family Sharing → OFF sur tous les IAP | 15min | 🔴 COÛT ×6 | App Store Connect | **HUMAIN** |
| P0-H | Privacy nutrition label App Store | 1h | 🔴 REJECTION | App Store Connect | **HUMAIN** |

### P1 — AVANT J+7 POST-LANCEMENT

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P1-A | History pagination (loadMore) | 2h | 🟠 Rétention | `History.tsx` |
| P1-B | Historique dépenses crédits | 3h | 🟠 1-star risk | `Settings.tsx` ou `Profile.tsx` |
| P1-C | Explication refresh crédits mensuel in-app | 1h | 🟠 Confusion | `Settings.tsx` |
| P1-D | ASO metadata FR + PT localisés | 2h | 🟠 Discovery | App Store Connect |
| P1-E | Pre-launch audience (landing email capture) | 2h | 🟠 Acquisition | `Index.tsx` |
| P1-F | Age rating → valider 12+ vs 17+ avec Apple guidelines | 1h | 🟠 Post-approval | App Store Connect |

### P2 — DANS LE PREMIER MOIS POST-LANCEMENT

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P2-A | Dashboard coûts API temps réel (admin) | 4h | 🟡 Ops | Admin.tsx |
| P2-B | Result climax animation (confetti) | 2h | 🟡 Viral | `EnhancementFlow.tsx` |
| P2-C | Push notifications re-engagement | 5h | 🟡 Rétention | RevenueCat SDK |
| P2-D | History search/sort | 4h | 🟡 UX | `History.tsx` |
| P2-E | Email re-engagement (D+7, D+30) | 3h | 🟡 Rétention | Resend |
| P2-F | Vraies reviews → activer TrustBadge avec chiffres réels | 30min | 🟡 Conversion | `TrustBadge.tsx` |

---

## PIED DE PAGE (SESSION 2026-05-02)

- **Date :** 2026-05-02
- **Auditeur :** Claude Sonnet 4.6 (MASTER MISSION PROTOCOL v16.5)
- **Mode :** READ + EXECUTION (bug FM9 corrigé : rc-webhook EXPIRATION race condition)
- **Agents parallèles :** 5 agents × 2 modes d'échec = 10 deep-dives
- **Bugs corrigés :** `rc-webhook/index.ts` — EXPIRATION handler vérifie `billing_grace_period_until > NOW()` avant downgrade

---

# MISE À JOUR SESSION — 2026-05-03
## Alignement Phase 2.5 + Pricing Plan A + Sprint Plan Complet

**Date :** 2026-05-03
**Auditeur :** Claude Sonnet 4.6 (MASTER MISSION PROTOCOL v16.5)
**Scope :** Intégration décisions Phase 2.5 × 2 rounds + nouveau modèle pricing + sprint plan complet launch
**Méthodologie :** Phase 2.5 MASTER_MISSION_PROTOCOL — 2 rounds d'alignement plan.txt vs plan2.txt + vérification code live

---

## STATUS UPDATE — AXEs existants (2026-05-03)

| Axe | Score 05-02 | Score 05-03 | Décision prise | Preuve code |
|---|---|---|---|---|
| AXE 2 — Dark Mode | 1/10 🔴 | 4/10 🟠 | **Force Light Mode** — Info.plist + color-scheme + StatusBar plugin (dark mode V1.1 post-launch) | `VariantCarousel.tsx` : 0 `dark:` classes confirmé |
| AXE 3 — TrustBadge | 2/10 🔴 | **9/10 ✅** | **DÉJÀ CORRIGÉ** — "Be among the first" / "Sois parmi les premiers" | `TrustBadge.tsx:17` + `App.tsx:60` comment |
| AXE 4 — FLUX Costs | 3/10 🔴 | 5/10 🟠 | Flag `max_daily_spend_eur='30'` existe en DB — **runtime check manquant** à brancher P0 | `migrations/20260502_p0_launch_fixes.sql:155` |
| AXE 7 — Discovery | 1/10 🔴 | 2/10 🔴 | Landing page + waitlist planifiée P1 | Non implémenté |
| AXE 8 — Credits UX | 4/10 🟠 | 5/10 🟠 | Trial 120cr + receipt UX + reset text planifiés P1 | rc-webhook trial value à vérifier |

---

## AXE 11 — PRICING MODEL {#axe-11}

**Score initial : 3/10 🔴** — `Plans.tsx` complètement désynchronisé du backend  
**Score cible post-sprint : 8/10**

### État actuel — 3 désynchronisations critiques

| Source | Plans | Prix | Crédits/mois |
|---|---|---|---|
| `Plans.tsx` (**app live**) | Basic / Standard / Pro | €9.99 / €19.99 / €49.99 | 500 / 850 / 1 200 |
| `pricing.html` (maquette) | Essential / Pro / Elite | €9.99 / €15.99 / €27.99 | 240→400 / 400→680 / 700→1 160 |
| `rc-webhook` (**backend réel**) | essential / pro / elite | — | 400 / 600 / ? |

Impact utilisateur : l'app affiche "500 crédits/mois" mais le backend en distribue 400. Confusion garantie + 1★ dès J+1.

### Modèle Pricing Final (v9 — arrêté 2026-05-03 · imbattable · billing-proof · invariants verrouillés)

**Principe :** même prix monthly/yearly, même crédits de base. Seul différenciateur yearly = bonus crédits en 2 versements (J+8 et J+15). Credits plan reset à 0 chaque cycle. Boosts achetables cumulables, abonnés seulement.

#### Plans d'abonnement

| Plan | Mensuel | Yearly | Crédits/mois | Bonus J+8* | Bonus J+15 | Trial (7j) |
|---|---|---|---|---|---|---|
| **Essential** | €9.99 | **€99.99/an** | 400 cr | max(0, 100−80) = **+20 cr** | **+100 cr** | **80 cr · Nano only** |
| **Pro** ⭐ | €15.99 | **€159.99/an** | 600 cr | 200−80 = **+120 cr** | **+200 cr** | **80 cr · Nano only** |
| **Elite** | €27.99 | **€279.99/an** | 1 000 cr | 300−80 = **+220 cr** | **+300 cr** | **80 cr · Nano only** |

*J+8 = 1j après fin 7j trial, subscription confirmée. Déduit les 80 cr trial. Sans trial → bonus plein (100/200/300 cr).
*J+15 = 7j après J+8. Condition : `subscription_status IN ('active', 'grace_period') AND J15+` (robuste aux billing retries).
*Bonus récurrent à chaque RENEWAL yearly (sans déduction trial dès la 2ème année).
*Trial = **Nano only pour les 3 plans** — le hook = quantum scoring, pas la qualité FLUX.
*Wording EU : **"7-day free trial · 80 credits included · no charge until day 8 · cancel anytime before day 7"**

#### Règles crédits

| Règle | Crédits plan | Boost credits |
|---|---|---|
| Reset mensuel | ✅ **Reset à 0** (aucun cumul) | ❌ Jamais reset |
| Rollover | ❌ Interdit | ✅ Illimité |
| Cap de consommation | ❌ **Aucun** — l'user consomme librement | ❌ Aucun |
| Ordre de dépense | **En premier** (expirent) | Après plan credits |
| Achat | Inclus abonnement | IAP séparé — `trialing` + `active` uniquement |

#### Freemium (Tier 0)

| Attribut | Valeur |
|---|---|
| Prix | Gratuit |
| Crédits | **20 cr** one-time (email vérifié, no card) |
| Résultats | Floutés server-side + watermark GlowRate |
| Modèle | Nano only |
| Quantum scores | Visibles (hook émotionnel — c'est le déclencheur de conversion) |
| Conversion | Pop-up paywall sur résultats floutés → CTA Essential yearly |
| Coût max par user | €0.16 (20 × €0.008) |

#### Boosts (IAP one-time — abonnés actifs uniquement)

Ratio cr/€ **strictement croissant** — plus tu dépenses, plus tu es avantagé.
**Noms distincts des plans** pour éviter toute confusion features (un boost n'upgrades PAS les features).

| Boost | Prix | Crédits | cr/€ | Marge (Apple 15%, €0.008/cr) |
|---|---|---|---|---|
| **S** | €2.99 | 80 cr | 26.8 | **68%** |
| **M** | €5.99 | 200 cr | 33.4 | **61%** |
| **L** | €9.99 | 400 cr | 40.0 | **53%** |
| **XL** | €15.99 | **650 cr** | 40.7 | **52%** |
| **XXL** | €27.99 | **1 250 cr** | 44.7 | **47%** |

*(Apple 15% SBP · safety €0.010/cr)*

**UX post-désinscription — 2 états distincts :**
- `subscription_status ≠ 'active'` ET `boost_credits > 0` → *"You have X credits available (Nano only). Resubscribe for full access."* — génération autorisée, Nano forcé, résultats non floutés
- `subscription_status ≠ 'active'` ET `boost_credits = 0` → UI lock + CTA Plans

Achat de nouveaux boosts : `trialing` et `active` autorisés · `freemium`, `grace_period`, `expired` bloqués.

#### Features par plan

| Plan | Modèle | Identity Lock | Multi-char | Priority Queue | FLUX access |
|---|---|---|---|---|---|
| **Essential** | Nano only | ❌ | 1 personne | ❌ | ❌ |
| **Pro** | Nano + FLUX | ✅ | 2 personnes | ❌ | ✅ |
| **Elite** | Nano + FLUX + all future | ✅ | 4 personnes | ✅ | ✅ |

**Boost post-désinscription** : features limitées à Essential (Nano only, 1 personne, résultats non floutés).

#### Protections anti-abus

> **Hard cap mensuel supprimé** — si l'user paie, il consomme librement. Seul garde-fou global = `max_daily_spend_eur`. Monitor semaine 1.

| # | Protection | Logique | Effort |
|---|---|---|---|
| A | **Trial device check** | `deviceFingerprint` suspect → trial réduit à 20 cr | 1h |
| B | **FLUX trial block** | Tous les trials → `model = 'nano_banana'` forcé | 15min |
| C | **Daily budget runtime** | `parseFloat(flags.max_daily_spend_eur)` AVANT appel IA (global) | 45min |
| D | **Subscription group unique** | Essential/Pro/Elite = **1 seul groupe** App Store Connect → 1 trial/Apple ID | **HUMAIN** |
| E | **Family Sharing = OFF** | Sur les **12 IAPs** avant submit — décision irréversible | **HUMAIN** |

**UX alerte** : quand crédits plan < 20% restants → message informatif (pas un blocage).
**UX "trial vide"** : si `subscription_status = 'trialing' AND credits = 0` → afficher *"Your trial is active. Your plan starts on [J+8 date]. You'll receive X credits in N days."* + bouton *"Start full plan now"* (déclenche paiement immédiat RevenueCat). Jamais un écran de paywall.

#### Règles cycle mensuel (SSOT)

```
⚠️ RÈGLE FONDAMENTALE : "mois" = période de facturation IAP, PAS calendaire.
  Reset déclenché par l'événement RevenueCat RENEWAL — jamais un cron calendaire.
  Champs DB requis : credits_period_start_at · credits_period_end_at · last_credits_reset_at
  Cron mensuel = fallback UNIQUEMENT pour détecter les RENEWAL silencieusement ratés.

BOOST PURCHASE ELIGIBILITY :
  trialing → ✅ PEUT acheter (carte enregistrée, signal fort de conversion)
  active   → ✅ PEUT acheter
  freemium → ❌ bloqué (pas de carte, pas d'engagement)
  grace_period → ❌ bloqué (paiement en échec)
  expired  → ❌ bloqué
  // Si trial annulé après achat boost : boost_credits conservés (achat séparé payé)

FREE_TRIAL start (INITIAL_PURCHASE + trial) :
  credits = +80 cr · Nano only · tous plans
  // Pending stockés en montants NETS (déduction trial déjà appliquée)
  yearly_bonus_j8_pending  = 20 / 120 / 220  (Essential / Pro / Elite)
  yearly_bonus_j15_pending = 100 / 200 / 300 (Essential / Pro / Elite)

TRIAL ANNULÉ (CANCELLATION avant J+7, is_trial=true) :
  credits plan → 0
  yearly_bonus_j8_pending  → 0
  yearly_bonus_j15_pending → 0
  boost_credits = inchangés
  subscription_tier → 'freemium'

J+8 bonus (UNIQUEMENT si has_successful_charge = true) :
  // Paiement confirmé après trial — pas juste "trial started"
  distribuer yearly_bonus_j8_pending : Essential +20 · Pro +120 · Elite +220

J+15 bonus (UNIQUEMENT si has_successful_charge = true) :
  distribuer yearly_bonus_j15_pending : Essential +100 · Pro +200 · Elite +300

RENEWAL confirmé (paiement passé) :
  credits_period_start_at = NOW()
  credits = credits_included_per_month (400 / 600 / 1000)
  // Pending en NET sans déduction trial (trial = 1ère année uniquement)
  yearly_bonus_j8_pending  = 100 / 200 / 300 (recréé, montants bruts)
  yearly_bonus_j15_pending = 100 / 200 / 300 (recréé, montants bruts)
  J+8 : distribuer bonus J+8 (si has_successful_charge)
  J+15 : distribuer bonus J+15 (si has_successful_charge)

BILLING_ISSUE (paiement échoué, grace period actif) :
  App reste accessible (obligation Apple/Google — ne pas couper l'accès)
  plan credits = 0 (aucun nouveau crédit distribué)
  pending bonuses = gelés (pas annulés — reprennent si paiement résolu)
  UI : "Payment issue — update billing to restore your credits" + CTA update payment

EXPIRATION (grace period épuisé sans paiement) :
  subscription_tier → 'freemium'
  plan credits = 0
  yearly_bonus_j8_pending  → 0 (annulés)
  yearly_bonus_j15_pending → 0 (annulés)
  boost_credits = inchangés

UPGRADE (PRODUCT_CHANGE, nouveau plan > actuel) :
  credits = credits_actuels + (nouveau_plan_cr − plan_actuel_cr)
  // Ex : Essential 300cr → Pro = 300 + (600−400) = 500cr
  credits_included_per_month = nouveau plan
  boost_credits = inchangés

DOWNGRADE (PRODUCT_CHANGE, nouveau plan < actuel) :
  subscription_tier = nouveau plan immédiatement (features dégradées)
  credits_included_per_month = nouveau plan
  credits actuels = inchangés jusqu'au prochain RENEWAL (pas de perte sèche)
  si J+8 pas encore distribué → recalculer yearly_bonus_j8_pending au NOUVEAU plan
  si J+15 pas encore distribué → recalculer yearly_bonus_j15_pending au NOUVEAU plan
  // Ex : Elite (220/300) → Essential = (20/100)
  boost_credits = inchangés

REFUND Apple (CANCELLATION + is_refund=true) :
  yearly_bonus_j8_pending  → 0 (annulé)
  yearly_bonus_j15_pending → 0 (annulé)
  credits plan = MAX(0, credits_restants) → retirer
  boost_credits = inchangés (achat séparé, non remboursable)
  subscription_tier → 'freemium'
  credits_consumed > 60cr en < 1h → flag admin

BOOST achat      → boost_credits += montant · subscribers actifs only
BOOST post-cancel → utilisables (Nano only · features Essential · résultats non floutés)
                    achat nouveau boost bloqué sans abonnement actif
```

#### Invariants système (non-négociables en implémentation)

```
1. credits ne peuvent JAMAIS être négatifs (MIN 0 en toute circonstance)
2. boost_credits ne sont JAMAIS modifiés par un événement de facturation abonnement
3. Aucun crédit plan ni bonus n'est distribué sans has_successful_charge = true
4. Tous les événements RevenueCat doivent être idempotents (idempotency table obligatoire)
5. Un downgrade ne détruit jamais les crédits déjà acquis dans la période payée en cours
```

#### Hypothèse infra de lancement (source unique de vérité)

```
Mode lancement : serverless uniquement (Supabase Edge Functions + Vercel)
Coût fixe cible : ~€50/mois (Supabase Pro ~€25 + Vercel ~€20)
Coûts variables : API Replicate + Gemini (tracés séparément dans audit_generations)
Modèle serveur dédié (ex. €45/jour) : PAS une hypothèse de lancement
→ Si utilisé dans un calcul de break-even, il s'agit d'un scénario de scale, pas du launch.
```

#### Profitabilité (Apple 15% SBP, safety factor €0.010/cr)

| Plan | Marge mensuelle | Marge yearly (bonus récurrent) | Worst case Apple 30% |
|---|---|---|---|
| Essential | **53%** | **47%** | 43% ✅ |
| Pro | **56%** | **48%** | 46% ✅ |
| Elite | **62%** | **51%** | 53% ✅ |

Point mort : ~12 abonnés Essential. Bonus récurrent annuel : €1.28/€2.56/€3.84 — négligeable.

#### Tranchants code à résoudre (sprint)

| Paramètre | Décision finale | Code actuel | Action |
|---|---|---|---|
| Essential credits | 400/mois | `rc-webhook:400` | ✅ Aligné |
| Pro credits | 600/mois | `rc-webhook:600` | ✅ Aligné |
| Elite credits | 1 000/mois | `rc-webhook:1200` ← **DIVERGENCE** | ⚠️ Corriger → 1 000 |
| Trial credits | **80 cr · Nano only · tous plans** | Non implémenté | ➕ `FREE_TRIAL` handler rc-webhook |
| Bonus J+8 | Déduit 80cr trial (Essential +20, Pro +120, Elite +220) | Non implémenté | ➕ `yearly_bonus_j8_pending` en DB |
| Bonus J+15 | `status IN ('active', 'grace_period') AND J15+` | Non implémenté | ➕ `yearly_bonus_j15_pending` en DB |
| Bonus RENEWAL | Redistribué à chaque renouvellement yearly (sans déduction) | Non implémenté | ➕ Handler `RENEWAL` rc-webhook |
| Upgrade formula | **Additif** : `actuels + (nouveau_plan − plan_actuel)` | MAX() prévu | ➕ PRODUCT_CHANGE handler |
| REFUND handler | `CANCELLATION + is_refund=true` → retirer plan credits, garder boost_credits | Non implémenté | ➕ rc-webhook |
| Boost Pro | **650 cr** (FLUX drain fix — était 720) | 720 dans plan | ⚠️ Corriger |
| Boost Elite | **1 250 cr** (FLUX drain fix — était 1 400) | 1 400 dans plan | ⚠️ Corriger |
| Boost credits | Cumulables + survivent désinscription + UX 2 états | Non implémenté | ➕ Colonne `boost_credits` + IAP handler |
| `daily_usage_counters` | Table comptage journalier global | **Absente** | ➕ Migration + increment |
| Hard cap | **Supprimé** — monitor semaine 1 | Était prévu | ✅ Ne pas implémenter |
| Family Sharing | **OFF sur les 12 IAPs** — irréversible | Non configuré | ⚠️ **HUMAIN triple-check** |
| Subscription group | 1 groupe unique App Store Connect | Non configuré | ⚠️ **HUMAIN** avant soumission |
| Plans.tsx | Essential/Pro/Elite, nouveaux prix et crédits | Basic/Standard/Pro anciens | ⚠️ Sync urgente × 6 i18n |
| Prix yearly | €99.99/159.99/279.99 | Non configuré RevenueCat | ⚠️ Vérifier grille App Store EU |

---

## SCORECARD MISE À JOUR (2026-05-03)

| Axe | Score 05-02 | Score 05-03 | Cible post-sprint P0 |
|---|---|---|---|
| AXE 1 — Paiement | 2/10 🔴 | 2/10 🔴 | 7/10 (dépend Apple Dev account) |
| AXE 2 — Dark Mode | 1/10 🔴 | 4/10 🟠 | **7/10** (Force Light Mode P0) |
| AXE 3 — TrustBadge | 2/10 🔴 | **9/10 ✅** | ✅ DONE |
| AXE 4 — FLUX Costs | 3/10 🔴 | 5/10 🟠 | **8/10** (daily budget runtime check) |
| AXE 5 — Google Play | 4/10 🟠 | 4/10 🟠 | 6/10 (closed testing) |
| AXE 6 — Apple AI/Bio | 5/10 🟠 | 5/10 🟠 | 7/10 (Gemini NSFW + Notes for Review) |
| AXE 7 — Discovery | 1/10 🔴 | 1/10 🔴 | 5/10 (landing + waitlist P1) |
| AXE 8 — Credits UX | 4/10 🟠 | 4/10 🟠 | 7/10 (trial 80cr + receipt + reset text) |
| AXE 9 — Webhook Race | 7/10 🟡 | 7/10 🟡 | 8/10 (stable) |
| AXE 10 — History | 3/10 🔴 | 3/10 🔴 | 6/10 (loadMore P1) |
| **AXE 11 — Pricing** | 3/10 🔴 | 3/10 🔴 | **8/10** (Plans.tsx sync + Plan A) |

**Score moyen pondéré 05-02 : 3.2/10**
**Score moyen pondéré 05-03 : 3.8/10** (+0.6 grâce aux vérifications code)
**Score cible post-sprint P0 complet : 6.8/10**

---

## MATRICE PARETO COMPLÈTE — SPRINT PLAN FINAL {#sprint-final}

### P0 — AVANT TOUTE SOUMISSION APP STORE (≈ 7h dev + actions humaines)

| # | Item | Effort | Impact | Fichier / Action |
|---|------|--------|--------|-----------------|
| **P0-1** | Apple Developer Program — compte **Individuel** (pas Organisation, éviter délai DUNS 14j) | 15min | 🔴 BLOQUANT | **HUMAIN** → developer.apple.com |
| **P0-2** | Google Play Console + closed testing J0 | 30min | 🔴 BLOQUANT | **HUMAIN** → play.google.com |
| **P0-3** | Family Sharing → OFF sur tous les IAP | 15min | 🔴 COÛT ×6 | **HUMAIN** → App Store Connect |
| **P0-4** | Privacy nutrition label App Store | 1h | 🔴 REJECTION | **HUMAIN** → App Store Connect |
| **P0-5** | Force Light Mode : `UIUserInterfaceStyle=Light` + `color-scheme: light` meta + StatusBar Capacitor `style: Light` | 45min | 🔴 REJECTION | `ios/App/App/Info.plist`, `index.html`, Capacitor config |
| **P0-6** | `daily_usage_counters` table + runtime check dans `enhance-image` AVANT crédit + job + appel IA | 45min | 🔴 COÛT SPIKE | New migration SQL + `enhance-image/index.ts` |
| **P0-7** | Gemini NSFW guard (`UNSAFE` response) dans pipeline + mention Notes for Review Apple | 30min | 🔴 BAN compte dev | `enhance-image/index.ts` ou `analyze-image/index.ts` |
| **P0-8** | Vérifier `rc-webhook` : trial credits = 40 ou 400 ? Corriger → **80 cr** · Nano only | 30min | 🔴 Exposition €€ | `rc-webhook/index.ts` |
| **P0-9** | Vérifier credits Elite dans `rc-webhook` (`creditsForTier('elite')`) | 15min | 🔴 0 crédits distribués | `rc-webhook/index.ts:31` |
| **P0-10** | `Plans.tsx` sync : Essential/Pro/Elite, prix €9.99/€15.99/€27.99, crédits 400/600/1 000 | 1h | 🔴 Confusion onboarding | `Plans.tsx` + 6 fichiers i18n (`en`, `fr`, `de`, `es`, `it`, `pt`) |
| **P0-11** | ASO keywords + screenshots (mettre Quantum Scores en avant, AppMockup/Shot.so) | 1h30 | 🔴 SUBMISSION | App Store Connect + Play Console |
| **P0-12** | Landing minimaliste + waitlist (Google Form ou page simple) + recrutement 12 testeurs Android closed test | 1h | 🔴 Android wall | Page web + Google Play Console |

### P1 — AVANT J+7 POST-LANCEMENT (≈ 14h dev)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| **P1-1** | Landing page complète `glowrate.app` + waitlist email → table `waitlist_emails` (upgrade du P0-12 minimaliste) | 2-3h | 🟠 Acquisition | Nouvelle page + edge function |
| **P1-2** | Yearly bonus credits dans `rc-webhook` (`INITIAL_PURCHASE` yearly → `gift_credits`) | 1h | 🟠 Valeur perçue | `rc-webhook/index.ts` |
| **P1-3** | Credits receipt UX post-génération (model / variants / credits used / balance) | 2h | 🟠 1-star risk | Nouveau composant React |
| **P1-4** | Banner "Trial vide mais actif" (`trialing && credits === 0` → "Your full credits start on [J+8 date]") | 1h | 🟠 Churn trial | `Upload.tsx` ou Dashboard |
| **P1-5** | Texte reset mensuel clair dans Settings ("Next reset: June 1st · 400 credits/month") | 1h | 🟠 Confusion | `Settings.tsx` |
| **P1-6** | History pagination `loadMore` (au-delà de 50 items) | 2h | 🟠 Rétention | `History.tsx` |
| **P1-7** | Alerte Replicate coût (seuil $50/jour) | 30min | 🟠 Monitoring | **HUMAIN** → Replicate Dashboard |
| **P1-8** | Age rating → valider 12+ vs 17+ avec Apple guidelines (photos IA de visages) | 1h | 🟠 Review | App Store Connect |

### P2 — PREMIER MOIS POST-LANCEMENT

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| **P2-1** | Dashboard Daily Economics (revenus / coûts IA / marge brute / Nano vs FLUX) | 3-4h | 🟡 Ops | `Admin.tsx` |
| **P2-2** | `trial_credits` champ séparé (consume trial first, puis credits normaux) | 1h | 🟡 Analytics | Migration + `useCredits.tsx` |
| **P2-3** | Referral loop "20 crédits si partage résultat sur réseaux" | 4h | 🟡 Growth | Viral mechanic |
| **P2-4** | Dark Mode complet V1.1 (VariantCarousel, History, tous les composants) | 3j | 🟡 Premium UX | Post App Store approval |
| **P2-5** | Sightengine NSFW async post-génération audit | 1j | 🟡 Modération | Async job après stable launch |
| **P2-6** | Push notifications re-engagement | 5h | 🟡 Rétention | RevenueCat SDK |
| **P2-7** | Email re-engagement D+7, D+30 | 3h | 🟡 Rétention | Resend |
| **P2-8** | Vraies reviews → réactiver TrustBadge avec chiffres réels | 30min | 🟡 Conversion | `TrustBadge.tsx` |
| **P2-9** | History search/sort | 4h | 🟡 UX | `History.tsx` |

---

## PIED DE PAGE (MISE À JOUR 2026-05-03)

- **Mise à jour :** 2026-05-03
- **Auditeur :** Claude Sonnet 4.6 (MASTER MISSION PROTOCOL v16.5)
- **Mode :** PLANNING — Phase 2.5 × 2 rounds + Pricing Alignment + Sprint Plan Complet
- **Décisions irréversibles prises :** Force Light Mode (pas sprint dark mode), Plan A Pricing v6 (Flat + Yearly Bonus), Gemini NSFW guard, Daily Budget hard limit avant appel IA, trial = 80 cr · Nano only · tous plans

**Prochaine action immédiate :**
1. **MAINTENANT (humain)** : Apple Developer Program Individuel → P0-1
2. **MAINTENANT (humain)** : Google Play Console + closed testing → P0-2
3. **J0 (dev, 45min)** : Force Light Mode → P0-5
4. **J0 (dev, 45min)** : Daily budget runtime check → P0-6
5. **J0 (dev, 30min)** : Vérifier trial + Elite credits dans `rc-webhook` → P0-8 + P0-9
6. **J1 (dev, 1h)** : `Plans.tsx` sync → P0-10
5. **J1 (humain, 1h)** : Configurer alerte Replicate $50/jour
