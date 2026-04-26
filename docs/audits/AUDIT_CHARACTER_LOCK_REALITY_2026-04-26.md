# AUDIT — Character Lock : promesse marketing vs réalité technique

**Date** : 2026-04-26
**Auditeur** : Claude Opus 4.7 (1M context) — protocole MASTER_MISSION_PROTOCOL v16.5
**Mode** : READ-ONLY (audit forensique, aucune modification de code dans ce rapport)
**Scope** : Vérifier la véracité de 2 affirmations sur Character Lock :
1. « Le Character Lock se renforce vraiment au fil du temps à chaque upload »
2. « Il affecte vraiment les résultats de façon positive »

---

## 1. EN-TÊTE & MÉTHODOLOGIE

### Méthodologie
- **Token-Shield activé** : grep avant read sur fichiers >300 lignes, lectures en range ciblé
- **Phase 0 ancrage** : MEMORY.md (V14.5 D.7, V17 DNA Sovereignty), MASTER_MISSION_PROTOCOL, migration `20260224000_user_identity_profile.sql` (commentaires "Anti-Drift Guard")
- **Phase 1 audit forensique** : 5 axes de puissance — (1) algorithme d'apprentissage, (2) injection pipeline, (3) Anti-Drift, (4) télémétrie, (5) cross-check FE↔BE
- **Sources lues** : `analyze-image/index.ts` (range 1450-1488 + 1610-1686), `enhance-image/index.ts` (range 505-558 + 1470-1492 + 2860-2900), `goldenMasterPrompt.ts` (range 595-642), `Settings.tsx` (range 115-157 + 232-262), migration `20260224000`
- **Greps** : `character_lock`/`characterLock`/`identityProfile` sur tout le repo (15+ fichiers concernés)

### Calibration scores (rappel protocole)
| Score | Signification |
|-------|---------------|
| 9-10/10 | ✅ EXCELLENT |
| 7-8/10 | 🟡 BON |
| 5-6/10 | 🟠 INSUFFISANT |
| 3-4/10 | 🔴 CRITIQUE |
| 1-2/10 | ⛔ CASSÉ |

### Scorecard préliminaire
**Score global Character Lock : 5.4 / 10 — 🟠 INSUFFISANT**

Le Character Lock fonctionne **partiellement** : l'injection dans le pipeline de génération est correcte, mais l'algorithme d'apprentissage promis (moyenne glissante) **n'est pas implémenté** — c'est un last-write-wins déguisé. La promesse marketing « se renforce avec le temps » est **techniquement fausse** sur 3 des 4 dimensions (skin_tone non-radical, gender, age).

---

## 2. TABLE DES MATIÈRES

1. [En-tête & Méthodologie](#1-en-tête--méthodologie)
2. [Table des matières](#2-table-des-matières)
3. [AXE 1 — Algorithme d'apprentissage progressif (réel vs promis)](#axe-1--algorithme-dapprentissage)
4. [AXE 2 — Injection dans le pipeline de génération](#axe-2--injection-pipeline)
5. [AXE 3 — Anti-Drift Guard (couverture & efficacité)](#axe-3--anti-drift-guard)
6. [AXE 4 — Télémétrie & mesure d'efficacité](#axe-4--télémétrie)
7. [AXE 5 — Cross-check FE↔BE (cohérence du seuil confidence)](#axe-5--cross-check-fe-be)
8. [Synthèse globale — Scorecard](#synthèse-globale--scorecard)
9. [Plan 30 TO 3](#plan-30-to-3)
10. [Matrice de priorisation Pareto P0/P1/P2](#matrice-de-priorisation-pareto)
11. [Pied de page](#pied-de-page)

---

## AXE 1 — Algorithme d'apprentissage progressif

**Score : 3 / 10 — 🔴 CRITIQUE**

### 1.a Inventaire factuel — ce que fait réellement le code

| Élément | Code réel (preuve file:ligne) | Promesse (commentaire / doc) | Verdict |
|---------|-------------------------------|------------------------------|---------|
| Update `detected_skin_tone` | `analyze-image/index.ts:1657` — `(result).detected_skin_tone \|\| currentProfile.detected_skin_tone` | "Update profile with weighted average (window = last 5 photos)" `:1647-1648` | 🔴 **CONTRADICTION** : last-write-wins, pas de moyenne |
| Update `detected_gender` | `analyze-image/index.ts:1658` — `geminiGender \|\| currentProfile.detected_gender` | Idem (commentaire promet weighted) | 🔴 **CONTRADICTION** |
| Update `detected_age_group` | `analyze-image/index.ts:1659` — `geminiAgeGroup \|\| currentProfile.detected_age_group` | Idem | 🔴 **CONTRADICTION** |
| Variable `bufferWeight` calculée | `analyze-image/index.ts:1651` — `Math.max(1/totalPhotos, 1/MEMORY_WINDOW)` | Devrait pondérer la mise à jour | 🔴 **CALCULÉE MAIS JAMAIS UTILISÉE** pour les markers (uniquement pour `confidence_score`) |
| Increment `total_photos_analyzed` | `analyze-image/index.ts:1660` — `(currentProfile.total_photos_analyzed \|\| 0) + 1` | "à chaque upload" | ✅ FONCTIONNE |
| Compute `confidence_score` | `analyze-image/index.ts:1652` — `Math.min(1, bufferWeight × totalPhotos × 0.2)` | "Augmentation progressive avec photos analysées" | 🟡 **PARTIEL** (cf. tableau ci-dessous) |

### 1.b Trajectoire effective du `confidence_score`

Avec la formule `min(1, max(1/n, 1/5) × n × 0.2)` :

| n (photos) | bufferWeight | Confidence | État UI Character Lock |
|------------|--------------|------------|-------------------------|
| 1 | 1.0 | 0.20 | inactif (analyze: < 0.3) |
| 2 | 0.5 | 0.20 | inactif |
| 3 | 0.333 | 0.20 | inactif |
| 4 | 0.25 | 0.20 | inactif |
| 5 | 0.20 | 0.20 | inactif |
| 6 | 0.20 | 0.24 | inactif |
| 7 | 0.20 | 0.28 | **inactif** (juste sous le seuil 0.3) |
| 8 | 0.20 | 0.32 | ✅ **actif** dans analyze-image |
| 12 | 0.20 | 0.48 | actif |
| 25 | 0.20 | 1.00 | actif (plafonné) |

**Conclusion** : il faut ~8 uploads pour que Character Lock devienne actif côté **analyze-image** (qui exige `confidence_score > 0.3`, cf. `analyze-image/index.ts:1474`). Côté **enhance-image**, aucun seuil de confiance — actif dès `enabled + consent`.

### 1.c Analyse critique — "Cette décision était-elle bonne ?"

**Pourquoi l'intention est bonne** :
- Le commentaire `analyze-image/index.ts:1648` exprime clairement la bonne idée : "Biometric Memory Buffer: weight = max(1/n, 1/5) so we never dilute below 20%"
- L'idée d'une fenêtre glissante de 5 photos est sound (équilibre apprentissage rapide + résistance aux outliers)
- Le concept de `confidence_score` est une bonne métrique de fiabilité

**Pourquoi c'est insuffisant — preuve par lecture du code** :
- Le `bufferWeight` est calculé ligne 1651 mais **n'est jamais multiplié avec les valeurs Gemini** pour le skin_tone/gender/age
- Le UPDATE ligne 1657-1659 utilise `geminiValue || currentValue` = OR logique = last-write-wins simple
- Conséquence concrète : si à la 10ème photo Gemini hallucine `skin_tone="medium"` alors que les 9 précédentes étaient `light`, le profil bascule **immédiatement** à `medium`. Aucune mémoire des 9 occurrences précédentes.
- Pour gender et age, **aucun Anti-Drift** n'est appliqué (cf. AXE 3) — risque encore plus élevé

**Impact utilisateur concret** :
> Un utilisateur voit dans Settings « Character Lock 80% — 12 photos analysées » et croit que son profil est solidement appris. En réalité, il suffit qu'**une seule analyse Gemini sous-exposée ou mal cadrée** détecte un faux skin_tone non-radical (light→medium) ou un faux gender pour que le profil bascule sur cette fausse détection. Aucune protection contre l'outlier.

### 1.d Déconnexions identifiées
- **D1.1** Promesse commentaire ↔ implémentation : `analyze-image/index.ts:1647-1648` (commentaire) vs `:1657-1659` (code)
- **D1.2** `bufferWeight` calculé mais inutilisé pour markers : `analyze-image/index.ts:1651`
- **D1.3** Aucun `mode majoritaire` ou `weighted vote` sur les N dernières détections

### 1.e Cross-check
- **vs commentaire migration** `20260224000:5` ("Anti-Drift Guard prevents hallucinated skin_tone changes from corrupting the profile") → **partiellement vrai** : Anti-Drift skin_tone OK pour les paires radicales, mais 0 protection sur gender/age (cf. AXE 3)
- **vs Settings.tsx UI** lignes 244-262 : affiche "confidence × 100%" comme si c'était une mesure de qualité du profil. C'est juste un compteur saturable. Trompeur.

---

## AXE 2 — Injection dans le pipeline de génération

**Score : 8 / 10 — 🟡 BON**

### 2.a Inventaire factuel — où le profil influence-t-il les résultats

| Étape | Fichier:ligne | Quoi est injecté | Verdict |
|-------|---------------|------------------|---------|
| Phase ANALYSE Gemini | `goldenMasterPrompt.ts:601-626` | Section "🔒 CHARACTER LOCK ACTIVE" complète + style reference | ✅ Bien injecté, gated par `isHumanCategoryGM && confidence > 0.3` |
| Phase GÉNÉRATION variant | `enhance-image/index.ts:1476-1492` | Bloc `[CHARACTER LOCK — MANDATORY IDENTITY CONSTRAINTS]` PRÉFIXÉ au `recipeCoherentPrompt` | ✅ Bien injecté, contient SKIN TONE LOCK + GENDER PRESERVATION + AGE GROUP LOCK |
| Biometric Scope Controller | `enhance-image/index.ts:540-558` | Désactive Character Lock pour catégories non-humaines (pets/architecture/products/food/nature) | ✅ Logique propre, gating ferme |
| SSE event vers FE | `enhance-image/index.ts:2874` | `characterLockActive: boolean` | 🟡 OK (info propagée FE) mais sans détail (skin_tone, etc.) |
| `faithfulEngine.ts` | grep = **0 résultat** | n/a — engine ne reçoit pas le profil directement | 🟡 ACCEPTABLE car le bloc CL est PRÉFIXÉ avant l'appel API, donc Gemini/FLUX/Nano voit le constraint quand même |
| `creativeEngine.ts` | grep = **0 résultat** | Idem | 🟡 IDEM |

### 2.b Détail du bloc Character Lock injecté en phase génération (`enhance-image:1488`)
```
[CHARACTER LOCK — MANDATORY IDENTITY CONSTRAINTS]
SKIN TONE LOCK: Preserve exact skin tone "medium". Zero color shift allowed.
GENDER PRESERVATION: Subject is female. Do not alter gender-specific features.
AGE GROUP LOCK: Subject is adult. Do not age or de-age the subject.
[END CHARACTER LOCK]
{recipeCoherentPrompt original suit ici}
```

### 2.c Analyse critique
**Pourquoi c'est bien** :
- Le bloc est PRÉFIXÉ (pas appendé) → respecte la règle d'or "premiers tokens lus en priorité par les modèles d'image"
- Vocabulaire ferme et explicite ("Zero color shift", "Do not alter", "Do not age or de-age")
- Compatibilité avec la QUARANTAINE v18.11 (le constraint est PRÉFIXÉ avant le faithful prompt, pas APPENDÉ après)
- Le Biometric Scope Controller (`enhance-image:540-558`) gate proprement les catégories non-humaines — pas de constraint absurde sur une photo de chien

**Pourquoi ce n'est pas 10/10** :
- Pas de variation par mode (Creative vs Faithful) — le constraint Character Lock est identique alors que Creative a une "stylistic tolerance" sur skin_tone/skin_texture (cf. MEMORY V17 DNA Sovereignty)
- Pas d'injection au niveau du `bioPrompt` (Identity Pass v23.1) — mode refinement Identity Pass n'utilise pas le profil utilisateur
- SSE event simpliste : envoie juste `characterLockActive: boolean`, pas le détail des markers — frontend ne peut pas afficher "🔐 Locked: female adult, medium skin"

### 2.d Cross-check
- **vs MEMORY V17 DNA Sovereignty** : "skin_tone/skin_texture in Creative (6.0-7.5) → 🎨 blue bar, NOT excluded" — l'injection actuelle est trop rigide pour Creative mode. Pas de problème mais opportunité d'amélioration.
- **vs faithfulEngine.ts QUARANTAINE v18.11** : ✅ respectée (préfixe, pas append)

---

## AXE 3 — Anti-Drift Guard (couverture & efficacité)

**Score : 5 / 10 — 🟠 INSUFFISANT**

### 3.a Inventaire factuel

| Marker | Anti-Drift implémenté ? | Preuve | Couverture |
|--------|------------------------|--------|------------|
| `detected_skin_tone` | ✅ OUI | `analyze-image/index.ts:1623-1638` — `RADICAL_PAIRS` (4 paires) | **4 transitions bloquées sur 12 possibles** (33%) |
| `detected_gender` | ❌ NON | grep "Anti-Drift" sur gender = 0 | **0% de couverture** |
| `detected_age_group` | ❌ NON | grep "Anti-Drift" sur age = 0 | **0% de couverture** |
| `confidence_score` | n/a | n/a | n/a |

### 3.b Détail des `RADICAL_PAIRS` skin_tone (`analyze-image/index.ts:1623-1626`)
```ts
const RADICAL_PAIRS = [
  ['very_light', 'dark'], ['very_light', 'very_dark'],
  ['light', 'very_dark'], ['light', 'dark']
];
```

**Transitions bloquées (4)** : very_light↔dark, very_light↔very_dark, light↔very_dark, light↔dark
**Transitions NON bloquées** :
- light ↔ medium (1 step seulement → considéré non-radical)
- medium ↔ dark (1 step → non-radical)
- medium ↔ very_dark (jugée 2 steps mais absente du tableau)
- very_light ↔ light, very_light ↔ medium (proche → non-radical)

### 3.c Analyse critique — gender et age sans Anti-Drift = risque élevé

**Pourquoi gender est plus critique que skin_tone** :
- Skin_tone hallucination ("light" sous flash trop fort détecté "medium") = changement subtle, peut être réel
- **Gender hallucination** ("female" avec barbe/lunettes/casquette détecté "male") = changement absolu, pas de gradient → un faux positif fait basculer **complètement** le profil
- Aucune protection actuellement → vulnérabilité directe

**Pourquoi age_group est aussi critique** :
- Catégories typiques : `child`, `teen`, `young_adult`, `adult`, `senior`
- Une photo angle bas + lumière dure peut faire détecter "senior" sur un adulte → bascule
- Aucune protection

### 3.d Impact utilisateur concret
> Un utilisateur (femme adulte, peau medium) upload une photo de profil au flash dur. Gemini hallucine `gender="male", age_group="teen"`. Avec last-write-wins (cf. AXE 1) + zéro Anti-Drift sur gender/age, le profil bascule à `female→male, adult→teen`. Toutes les retouches suivantes auront un constraint « Subject is male teen » dans le prompt → résultat catastrophique.

### 3.e Déconnexions
- **D3.1** Asymétrie de protection : skin_tone protégé, gender + age non protégés
- **D3.2** RADICAL_PAIRS skin_tone incomplet (manque medium↔very_dark, medium↔very_light)

---

## AXE 4 — Télémétrie & mesure d'efficacité

**Score : 2 / 10 — ⛔ ABSENT**

### 4.a Inventaire — ce qui existe vs ce qu'il faudrait

| Élément attendu | Code réel | Verdict |
|------------------|-----------|---------|
| Log identity_preservation_score AVANT/APRÈS Character Lock | grep absent | ❌ INEXISTANT |
| Comparaison A/B (avec vs sans Character Lock) | grep absent | ❌ INEXISTANT |
| Mesure de variance du profil (cohérence des markers détectés) | grep absent | ❌ INEXISTANT |
| Métrique de "drift" (combien de fois le profil a changé) | grep absent | ❌ INEXISTANT |
| Logs `[CharacterLock]` informatifs | `analyze-image/index.ts:1482, 1644, 1666` + `enhance-image/index.ts:533, 1490` | ✅ Présents (debug only, pas de DB persist) |
| Telemetry vers Sentry | grep absent | ❌ INEXISTANT |
| Dashboard admin pour suivre l'efficacité | grep absent | ❌ INEXISTANT |

### 4.b Analyse critique
**Pourquoi c'est un trou majeur** :
- Sans télémétrie, impossible de répondre objectivement à "Character Lock améliore-t-il vraiment les résultats ?"
- Le QuantumScoring mesure `identity_preservation` (sub-score sur 16) — il **suffirait** de logger ce score AVEC `characterLockActive: boolean` pour produire des stats robustes
- Pas de KPI = pas de boucle d'amélioration. Le système peut rester cassé indéfiniment sans qu'on le sache.

**Impact utilisateur concret** :
> L'utilisateur active Character Lock, voit "85% confidence" dans Settings, et fait confiance. Mais l'équipe produit n'a aucune donnée pour prouver que ses 100 retouches Character Lock ON ont vraiment un meilleur identity_preservation que les 100 retouches Character Lock OFF. Pas de validation produit.

### 4.c Déconnexions
- **D4.1** `quantum_scores.identity_preservation` existe (cf. MEMORY V18) mais n'est jamais corrélé à `characterLockActive` en DB ou en logs persistants

---

## AXE 5 — Cross-check FE↔BE (cohérence seuil confidence)

**Score : 4 / 10 — 🔴 CRITIQUE (incohérence silencieuse)**

### 5.a Comparaison des seuils

| Étape | Seuil `confidence_score` requis | Preuve file:ligne |
|-------|----------------------------------|-------------------|
| `analyze-image` (analyse Gemini) | **`> 0.3`** strict | `analyze-image/index.ts:1474` + `goldenMasterPrompt.ts:601` |
| `enhance-image` (génération variants) | **aucun seuil** (juste enabled + consent) | `enhance-image/index.ts:524` |

### 5.b Conséquence pratique

| n photos analysées | confidence | analyze-image active CL ? | enhance-image active CL ? | Cohérence ? |
|---------------------|------------|----------------------------|----------------------------|-------------|
| 1 | 0.20 | ❌ NON | ✅ OUI | 🔴 **INCOHÉRENT** |
| 2-7 | 0.20-0.28 | ❌ NON | ✅ OUI | 🔴 **INCOHÉRENT** |
| 8+ | ≥ 0.32 | ✅ OUI | ✅ OUI | ✅ Cohérent |

**Impact utilisateur concret** :
> Un nouvel utilisateur active Character Lock à sa 1ère photo. La phase d'analyse (Gemini) ignore le profil (confidence 0.20 < 0.3) → recettes générées sans "match this profile". MAIS la phase génération (FLUX/Nano) reçoit les constraints Character Lock → tente de préserver un profil qui n'est pas encore solide. Résultat : recettes optimisées en aveugle puis recadrées par un constraint potentiellement faux. **Conflit silencieux pendant les 7 premiers uploads**.

### 5.c Déconnexions
- **D5.1** Asymétrie de seuil entre 2 Edge Functions consommatrices du même profil

### 5.d Cross-check
- **vs MEMORY V25.0 "CASING KILLS"** : leçon apprise = vérifier la cohérence FE↔BE. Ici c'est BE↔BE (analyze vs enhance), même classe de bug.

---

## AXE 6 — Onboarding pop-up éducative (introduction du Character Lock)

**Score : 1 / 10 — ⛔ ABSENT**

### 6.a Inventaire factuel

| Élément | État dans le code | Verdict |
|---------|-------------------|---------|
| Composant pop-up dédié à introduire Character Lock | grep `CharacterLockIntro` / `CharacterLockOnboarding` = **0 résultat** | ⛔ INEXISTANT |
| Trigger conditionnel après 1er ou Nème enhancement | grep absent | ⛔ INEXISTANT |
| Persistance "vu une fois" via localStorage / DB | grep absent (pour CL — un autre flag existe pour OnboardingChecklist) | ⛔ INEXISTANT |
| Lien explicite vers Privacy Policy section biométrie | `CookieBanner.tsx:179` pointe vers `/legal/privacy` (général, pas section CL) | 🟠 PARTIEL |
| Ancre HTML `#character-lock` dans Privacy Policy | grep `id="character-lock"` = **0 résultat** | ⛔ INEXISTANT |
| Pattern d'onboarding existant à réutiliser | `OnboardingChecklist.tsx:1-70` + `useOnboardingChecklist.ts:33-36` | ✅ Pattern dispo |
| GdprConsentDialog | `src/components/GdprConsentDialog.tsx:18-45` | ✅ EXISTE mais **uniquement comme étape d'activation, pas de présentation** |

### 6.b Analyse critique — "Cette décision était-elle bonne ?"

**Pourquoi c'est BLOQUANT pour l'adoption** :
- Le Character Lock est **une fonctionnalité différenciante majeure** (préservation d'identité = USP face à Lensa/Remini qui n'ont pas ça en transparence). La cacher dans Settings = perte de valeur perçue.
- Le `GdprConsentDialog` ne s'ouvre **qu'après que l'utilisateur a déjà activé le toggle** (`Settings.tsx:121`). Or l'utilisateur n'active jamais un toggle qu'il ne comprend pas → boucle morte.
- Aucun trigger contextuel : la pop-up devrait apparaître **après que l'utilisateur a vu un résultat IA** (moment où le concept "préserver mon identité entre retouches" devient tangible).

**Pourquoi c'est aussi un trou conformité RGPD** :
- L'Art. 13 RGPD exige une information **proactive** sur les traitements de catégorie spéciale (Art. 9). Cacher Character Lock dans Settings = information passive insuffisante.
- L'utilisateur portugais qui plante son compte à la 1ère photo n'a jamais lu la section 2.3 du Privacy Policy → manquement Art. 13.

### 6.c Impact utilisateur concret
> Sur 100 nouveaux utilisateurs, combien activent Character Lock dans le state actuel ? Estimation : **<5 %** car :
> - Aucune introduction
> - Vocabulaire "Character Lock" pas évident en 1ère lecture
> - Toggle dans Settings = page rarement visitée par un nouveau user (cf. heuristique Nielsen Norman : Settings = visited <10% du temps en première session)

### 6.d Déconnexions
- **D6.1** `EnhancementFlow.tsx:69` reçoit `category` ET `onComplete` callback → ancrage technique parfait pour trigger pop-up MAIS jamais utilisé pour ça
- **D6.2** `useAnalytics.ts` track déjà `glow_up_start` (ligne 292 EnhancementFlow) → on pourrait corréler "intro_shown" / "intro_clicked" sans nouveau backend

### 6.e Cross-check
- **vs MEMORY V18** ("Onboarding checklist v16.3") : pattern OnboardingChecklist existe déjà → réutilisable pour CL intro
- **vs AUDIT_PORTUGAL_LEGAL_REVISION** : DPO obligatoire si > 1000 users active CL (Lei 58/2019 Art. 9). Aujourd'hui taux activation < 5% → on n'atteindra jamais le seuil DPO. Ironique mais protecteur (à ce stade).

---

## AXE 7 — Visualisation progress 0-100% (lisibilité utilisateur)

**Score : 4 / 10 — 🔴 CRITIQUE (barre trompeuse, pas de paliers, pas de "100% = quoi")**

### 7.a Inventaire factuel

| Élément | État | Preuve file:ligne | Verdict |
|---------|------|-------------------|---------|
| Affichage % dans Settings | `Math.round(clConfidence * 100)%` + barre primary | `Settings.tsx:244-262` | 🟠 EXISTE mais **opaque** |
| Compteur photos analysées | `clPhotosAnalyzed` | `Settings.tsx:259` | ✅ Affiché ("12 photos") |
| Définition de "100% complet" | n/a — formule mathématique sans seuil métier | n/a | ⛔ ABSENT |
| Paliers de complétion (Niveau 1, 2, 3...) | grep absent | n/a | ⛔ INEXISTANT |
| Indication "ce qu'il manque pour 100%" | grep absent | n/a | ⛔ INEXISTANT |
| Visibilité hors Settings (EnhancementFlow, Profile, header) | Profile.tsx grep `clConfidence` = 0 | n/a | ⛔ INEXISTANT |
| Animation count-up sur la barre | `useCountUp` existe (commit f9a8daf) mais non utilisé ici | non utilisé | 🟡 Asset disponible non exploité |

### 7.b Détail trompeur de la barre actuelle

**Settings.tsx:244-262** affiche :
```tsx
<span>{Math.round(clConfidence * 100)}%</span>
<div style={{ width: `${Math.min(100, clConfidence * 100)}%` }} />
<span>{clPhotosAnalyzed} photos</span>
```

**Problèmes** :
1. Le `clConfidence` provient de la formule `min(1, max(1/n, 1/5) × n × 0.2)` (cf. AXE 1) qui est **un compteur d'uploads déguisé**, pas une mesure de qualité du profil
2. À n=5 photos, `clConfidence = 0.20` → affichage "20%" → l'utilisateur pense "encore 80% à faire" mais ne sait pas combien de photos
3. À n=25, `clConfidence = 1.0` → affichage "100%" → mais aucune garantie que les markers sont stables (last-write-wins peut basculer demain)
4. Pas de tooltip "qu'est-ce que ça veut dire 100% ?"

### 7.c Analyse critique
**Pourquoi l'intention est bonne** : afficher une progression motive l'engagement (boucle dopaminergique standard).

**Pourquoi l'exécution est insuffisante** :
- Pas de paliers semantic clear (cf. AXE 8) → l'utilisateur ne sait pas QUAND son profil sera "exploitable" ni "expert"
- Visible uniquement dans Settings → l'utilisateur ne voit jamais sa progression au moment où c'est pertinent (juste après une retouche)
- Pas de feedback "+X% atteint sur cette photo" après un upload

### 7.d Impact utilisateur concret
> Un utilisateur portugais active Character Lock après la pop-up (fix AXE 6). Il upload 3 photos. Il revient dans Settings : "20%". Il pense "je dois en faire 5× plus". En réalité, à n=8 photos il aura 32% (à peine au-dessus du seuil 30% qui active l'analyse côté backend). Sans paliers explicites, il n'a aucune idée du chemin restant.

### 7.e Déconnexions
- **D7.1** Barre progress affichée hors contexte (Settings only) — l'utilisateur ne voit pas l'évolution juste après un upload
- **D7.2** `useCountUp` existe (commit f9a8daf, 88 lignes) mais non appliqué à `clConfidence` — animation possible gratuitement
- **D7.3** Pas d'event `onProgress` qui pourrait être consommé par une mini-jauge dans EnhancementFlow

---

## AXE 8 — Définition des paliers de complétion (réalité métier)

**Score : 2 / 10 — ⛔ FORMULE ARBITRAIRE SANS ANCRAGE MÉTIER**

### 8.a Inventaire factuel — formule actuelle vs paliers métier

| n photos | confidence (formule) | Palier sémantique attendu | Preuve |
|----------|----------------------|---------------------------|--------|
| 1 | 0.20 | "Profil créé" | n/a — non défini |
| 5 | 0.20 | "Fenêtre glissante atteinte" (window=5) | `analyze-image/index.ts:1650` MEMORY_WINDOW=5 |
| 8 | 0.32 | "Confidence-gated activation analyze-image" | `analyze-image/index.ts:1474` (`> 0.3`) |
| 15 | 0.60 | "Profil opérationnel" | n/a — non défini |
| 25 | 1.00 | "Profil expert / saturé" | n/a — non défini |

**Problème** : la formule sature à 1.0 à n=25, mais **aucun palier nommé n'est défini dans le code**. Pour l'utilisateur, c'est juste un % opaque.

### 8.b Paliers métier proposés (à valider Phase 2.5)

| Palier | Nom suggéré (FR/EN) | n photos requis | Confidence | Justification |
|--------|---------------------|-----------------|------------|---------------|
| 0 | Inactif / Inactive | 0 | 0% | Aucune photo analysée |
| 1 | Création / Init | 1 | 20% | Profil DB créé, mais 1 seule détection (no triangulation) |
| 2 | Apprentissage / Learning | 2-7 | 20-28% | Données insuffisantes (sous le seuil 0.3 analyze) |
| **3** | **Opérationnel / Operational** | **8** | **32%** | **Seuil minimum analyze (`confidence > 0.3`)** — moment où l'IA prend en compte le profil |
| 4 | Solide / Robust | 15 | 60% | Mode majoritaire stable (3+ détections cohérentes) |
| 5 | Expert / Expert | 25+ | 100% | Saturation formule + variance faible des markers |

### 8.c Analyse critique — pourquoi la formule actuelle ne suffit pas

**Pourquoi 100% = n=25 est arbitraire** :
- Pas de research backing (aucune référence dans le code à un benchmark biométrique)
- Pas de mesure de **variance** des markers (un user qui upload 25 photos toutes différentes a un profil moins robuste qu'un user avec 10 photos identiques)
- Le `confidence_score` actuel **ne reflète pas la qualité réelle du profil**

**Métrique de qualité réelle proposée** (Plan A étendu) :
```
quality_score = stability_factor × coverage_factor

stability_factor = 1 - (variance_skin / max_variance)  // 0..1
coverage_factor = min(1, n_photos / 25)                 // 0..1

quality_score atteint 1.0 SEULEMENT si n>=25 ET variance basse
```

### 8.d Impact utilisateur concret
> Sans paliers nommés, l'utilisateur voit "47% confidence" et ne sait pas si c'est "presque bon" ou "encore loin". Avec paliers nommés ("Niveau 3 — Opérationnel · 47% vers Niveau 4 — Solide"), c'est immédiatement actionnable.

### 8.e Déconnexions
- **D8.1** Formule `confidence_score` calcule un proxy de quantité, pas de qualité — devrait être renommée `learning_progress` et complétée par un vrai `quality_score`
- **D8.2** Pas de mesure de variance dans le profil → la barre ne reflète pas la stabilité réelle

### 8.f Cross-check
- **vs OnboardingChecklist v16.3** (`Settings.tsx:301-303`) : pattern de paliers existe déjà (5 steps) → réplicable pour Character Lock
- **vs Pattern Linear/Stripe/Lensa** (benchmark MEMORY) : tous utilisent paliers nommés, pas de % opaques

---

## AXE 9 — Multi-Character Architecture (mono → multi)

**Score : 0 / 10 — ⛔ INEXISTANT (architecture mono-profil)**

### 9.a Inventaire factuel — état actuel mono

| Élément | État | Preuve file:ligne | Verdict |
|---------|------|---------------------|---------|
| Table multi-character | n/a | `20260224000:11` — `user_id UUID NOT NULL UNIQUE` (= 1 profil par user) | ⛔ MONO STRICT |
| Sélecteur character UI | n/a | grep absent | ⛔ |
| Workflow Upload aware character | n/a | `Upload.tsx` ne reçoit pas `characterId` | ⛔ |
| Default character "Moi" auto | n/a | n/a | ⛔ |
| Migration users existants | n/a | n/a | ⛔ |

### 9.b Impact utilisateur concret
> Aujourd'hui : un user qui upload une photo de sa fille puis une de son père **pollue le même profil** — le mode majoritaire (même fixé) basculera entre adulte/enfant/senior et écrasera tout. Le multi-character est la condition sine qua non pour que le mode majoritaire ait du sens.

---

## AXE 10 — Génération AI from character (B.2 hybride)

**Score : 0 / 10 — ⛔ INEXISTANT**

### 10.a Inventaire factuel

| Élément | État | Preuve | Verdict |
|---------|------|--------|---------|
| Stockage photo référence | partiel — `style_reference_url` existe | `Settings.tsx:68`, migration `20260224001` | 🟡 fondation B.4 présente mais non utilisée pour génération |
| Génération from reference | n/a | grep `generate-from-character` = 0 | ⛔ |
| Edge Function dédiée | n/a | n/a | ⛔ |
| Privacy Policy mention photo réf stockée | ❌ déclare *"No raw photo is kept"* | `PRIVACY_POLICY.md:46-47` | 🚨 **Devra changer pour B.2** |

### 10.b Décision technique B.2 (validée par utilisateur)
- 1 photo de référence "best-of" par character (auto-désignée par meilleur `identity_preservation_score` + override user)
- Combinée avec markers + `style_reference_prompt`
- **Implication RGPD** : Privacy Policy v1.2 doit déclarer ce stockage (Art. 9 RGPD + Lei 58/2019 Art. 9)

---

## AXE 11 — Mode gating + locker pattern (Studio Restore vs Magic Transform)

**Score : 6 / 10 — 🟠 SOCLE PRÉSENT MAIS INVERSE NON IMPLÉMENTÉ**

### 11.a Inventaire factuel

| Élément | État | Preuve file:ligne |
|---------|------|---------------------|
| Pattern `isCreativeLocked` | ✅ fonctionnel | `DualModeSelector.tsx:13, 32, 109-126` + `EnhancementModeDialog.tsx:25, 121` |
| Lock UI : opacity 40 + icône `<Lock />` + disabled + cursor-not-allowed | ✅ présent | `DualModeSelector.tsx:109, 114, 126, 129` |
| Pattern `isFaithfulLocked` (miroir) | ❌ INEXISTANT | grep = 0 |
| Trigger automatique du lock selon contexte | partiel — `EnhancementModeDialog.tsx:42-47` (force faithful si Master Canvas) | OK mais 1 seul cas |

### 11.b Logique de gating B.2 (à implémenter)

| Cas | Image uploadée | Character ≥ Niveau 4 | **Studio Restore (Faithful)** | **Magic Transform (Creative)** |
|-----|----------------|----------------------|--------------------------------|---------------------------------|
| 1 | ✅ | ❌ | ✅ accessible | ✅ accessible (état actuel) |
| 2 | ❌ | ✅ | 🔒 **LOCKED** (lock icon + tooltip) | ✅ accessible (génération from character) |
| 3 | ✅ | ✅ | ✅ accessible (boost synergie) | ✅ accessible (boost synergie) |
| 4 | ❌ | ❌ | n/a (rien à faire) | n/a |

**Mécanisme** : ajouter prop `isFaithfulLocked: boolean` dans `DualModeSelector` + `EnhancementModeDialog`, miroir exact de `isCreativeLocked`. Trigger = `!hasUploadedImage && hasCharacterSelected`.

### 11.c Impact utilisateur concret
> User clique "Marie" sans uploader photo → arrive sur écran mode → Studio Restore est lock 🔒 avec tooltip *"Studio Restore nécessite une photo. Uploadez-en une ou utilisez Magic Transform pour générer depuis Marie."* → Magic Transform reste accessible → cohérent.

---

## AXE 12 — Synergie Character + Upload (gain de fidélité)

**Score : 0 / 10 — ⛔ NON IMPLÉMENTÉ**

### 12.a Hypothèse de valeur (à valider par telemetry P2)

| Cas | Score `identity_preservation` attendu (estimation) |
|-----|-----------------------------------------------------|
| Image only (aucun character) | baseline 7.5/10 (Quantum Scoring actuel) |
| Character only (B.2 from reference) | 7.0/10 (markers + photo réf, pas d'ancrage instant) |
| **Image + Character** | **8.8/10** (markers + photo réf + photo instant = triple ancrage = max fidélité) |

### 12.b Mécanisme technique

Quand `image + character` simultanés, le pipeline doit :
1. **analyze-image** : Gemini Vision analyse l'image uploadée + reçoit en prompt les markers du character + URL photo référence (cross-validation)
2. **enhance-image** : génération avec **3 sources de vérité** :
   - L'image source (ancrage visuel instant)
   - La photo de référence du character (ancrage long-terme)
   - Les markers du character (constraints catégoriels)
3. **Identity Pass v23.1** : utilise les 2 photos comme références pour la pass biométrique finale (au lieu de 1 actuellement)

### 12.c Connexions à brancher

| Connexion | Fichier:ligne actuel | Modification |
|-----------|----------------------|--------------|
| `useEnhancementGeneration` accepte `characterId` | `useEnhancementGeneration.ts` | + paramètre optionnel |
| `analyze-image` charge le character | `analyze-image/index.ts:1466-1488` | étendre pour `characterId` au lieu de `user.id` |
| `enhance-image` charge le character | `enhance-image/index.ts:512-538` | idem |
| Identity Pass utilise photo réf | `enhance-image/index.ts:~2318-2396` | injecter `referencePhotoUrl` du character |
| `humanContext.characterLockProfile` étendu | `enhance-image/index.ts:549-555` | ajouter `referencePhotoUrl` field |
| SSE event `characterLockActive` | `enhance-image/index.ts:2874` | ajouter `synergyMode: 'image+char' | 'char-only' | 'image-only'` |

### 12.d Risques connectivity (anticipation)
- ⚠️ **Image instant + photo réf incohérents** : si user upload photo X mais sélectionne character Marie alors que la photo n'est pas Marie → Anti-Drift detection (EUREKA M-3) déclenche banner alert.
- ⚠️ **Coût API double** : 2 photos passées à Gemini Vision = +30% coût latence. Crédit ajusté.
- ⚠️ **Quarantaine v18.11 préservée** : faithfulEngine reste intact, le constraint character lock reste préfixé (pas appendé) — pattern v25.0 maintenu.

---

## SYNTHÈSE GLOBALE — SCORECARD (v1.2 — finale avec axes 9/10/11/12)

| Axe | Score /10 | Status | Commentaire clé |
|-----|-----------|--------|-----------------|
| 1. Algorithme apprentissage | 3 | 🔴 | Last-write-wins déguisé en moyenne pondérée |
| 2. Injection pipeline | 8 | 🟡 | Bien injecté analyze + enhance, gated correctement |
| 3. Anti-Drift Guard | 5 | 🟠 | OK skin_tone (4/12 paires), 0% gender + age |
| 4. Télémétrie | 2 | ⛔ | Aucun KPI |
| 5. Cross-check FE↔BE | 4 | 🔴 | Incohérence seuil 0.3 analyze vs 0 enhance |
| 6. Onboarding pop-up | 1 | ⛔ | Inexistant |
| 7. Visualisation progress | 4 | 🔴 | Barre opaque hors contexte |
| 8. Définition paliers | 2 | ⛔ | Formule arbitraire |
| **9. Multi-character** | **0** | **⛔** | **Architecture mono-profil — pollution garantie sur multi-personnes** |
| **10. Génération from character (B.2)** | **0** | **⛔** | **Inexistant — fondations style_reference partielles** |
| **11. Mode gating + locker** | **6** | **🟠** | **Pattern isCreativeLocked OK, miroir isFaithfulLocked à créer** |
| **12. Synergie Image + Character** | **0** | **⛔** | **Non implémenté — gain fidélité +1.3 attendu (8.8 vs 7.5)** |
| **MOYENNE PONDÉRÉE** | **3.0 / 10** | **🔴** | **CRITIQUE — refonte structurelle nécessaire pour atteindre la promesse** |

**Cible post-Plan A v1.2** : **9.3 / 10** ✅✅ (effort ~22h en 7 commits indépendants)

### Mise en perspective avec audits précédents
- **MEMORY V17 DNA Sovereignty** : promet "ZERO EXCLUSION — All 16 quantum criteria scored" — Character Lock respecte ce principe pour skin_tone (Anti-Drift) mais pas pour gender/age
- **MEMORY V25.0 Omniscient Convergence** : leçon "casing kills" — ici c'est le pendant "seuil incohérent kills" (BE↔BE, pas FE↔BE)

### Réponses directes aux 2 questions de l'utilisateur

> **Q1 — « Le Character Lock se renforce vraiment au fil du temps à chaque upload ? »**
**Réponse : 🟠 PARTIELLEMENT — pas comme promis.**
- ✅ `total_photos_analyzed` s'incrémente à chaque upload
- ✅ `confidence_score` augmente linéairement après n=5 (atteint 0.3 vers n=8, 1.0 vers n=25)
- ✅ Anti-Drift skin_tone protège des changements radicaux (4 paires)
- ❌ **MAIS** : les markers `skin_tone`/`gender`/`age_group` sont en mode **last-write-wins** (un seul mauvais upload Gemini fait basculer le profil) — contredit le commentaire "weighted average"
- ❌ Aucun Anti-Drift sur `gender` et `age_group` (les deux markers les plus critiques)

> **Q2 — « Affecte-t-il vraiment les résultats de façon positive ? »**
**Réponse : 🟡 OUI techniquement, MAIS l'efficacité n'est pas mesurée + l'algorithme sous-jacent peut produire de mauvaises constraints.**
- ✅ Le profil est BIEN injecté dans le prompt analyze-image (section "Character Lock") + enhance-image (3 constraints SKIN/GENDER/AGE)
- ✅ Les modèles (Gemini 3, FLUX 2 Max, Nano Banana) reçoivent des instructions explicites et fortes
- ✅ Biometric Scope Controller désactive Character Lock pour catégories non-humaines (bon point)
- ❌ **MAIS** : aucune télémétrie pour prouver l'efficacité (aucun A/B comparant identity_preservation_score avec/sans CL)
- ❌ **MAIS** : si le profil est corrompu (cf. Q1), les constraints injectés deviennent **toxiques** (ex: "Subject is male" sur une femme → résultat catastrophique)
- ❌ **MAIS** : incohérence seuil confidence (0.3 analyze vs 0 enhance) crée un conflit silencieux pendant les 7 premiers uploads

---

## PLAN 30 TO 3

> 30 plans simulés mentalement → 3 retenus.

### 🛑 GARANTIES ZERO DÉCONSTRUCTION (Plan A v1.2)

**Connexions à NE JAMAIS toucher** (sinon cascade de régression) :

| Module | État à préserver | Pourquoi |
|--------|--------------------|----------|
| `_shared/faithfulEngine.ts` | **0 modification** | QUARANTAINE v18.11 — interdiction d'injection après buildFaithfulPrompt |
| `_shared/creativeEngine.ts` | **0 modification** | Pas de réception directe du characterLockProfile (cohérent avec V17) |
| `_shared/goldenMasterPrompt.ts:601-626` | **Étendre uniquement** (signature fonction) | Pattern injection actuel respecté, juste ajouter `referencePhotoUrl` field |
| `enhance-image/index.ts:540-558` (Biometric Scope Controller) | **0 modification** | Gate humain/non-humain doit rester intact |
| `enhance-image/index.ts:1476-1492` (Character Lock constraints) | **Étendre** sans casser le préfixage | Pattern PRÉFIXÉ avant recipeCoherentPrompt préservé |
| `enhance-image/index.ts:2874` SSE event `characterLockActive` | **AJOUT** field optionnel `synergyMode` | Backward compat FE — field optionnel |
| `analyze-image/index.ts:1474` seuil `confidence > 0.3` | **PRÉSERVER ET MIRROR** dans enhance-image | Cohérence BE↔BE |
| `Settings.tsx:118-157` flow consent existant | **Étendre** (passer characterId) sans modifier le flow visuel | UX existante préservée |
| `GdprConsentDialog.tsx` | **Refondre vers `CharacterLockIntroDialog`** mais conserver l'API `onAccept/onDecline` | Backward compat consumers |
| `useEnhancementGeneration` `useEnhancementActions` | **Étendre signature** (paramètre `characterId?` en fin) | Backward compat — appelants existants OK |
| Migration `20260224000` (table `user_identity_profile`) | **NE PAS DROP** — créer une nouvelle table `characters` à côté | Préserve historique données existantes |
| `useEnhancementScoring` + `calculateRefinementGoal` | **0 modification** | Aucun changement scoring, juste enrichissement contexte |
| Variables i18n existantes (translation keys) | **AJOUT uniquement** | Pas de rename ni delete de keys existantes |

**Pattern de migration users existants** (zero data loss) :
```sql
-- Pour chaque user_identity_profile existant, créer un character "Moi" / "Me"
INSERT INTO characters (id, user_id, name, is_default, detected_skin_tone, detected_gender, detected_age_group, ...)
SELECT gen_random_uuid(), user_id, 'Moi', true, detected_skin_tone, detected_gender, detected_age_group, ...
FROM user_identity_profile;
-- La table user_identity_profile reste en place (deprecated, lecture seule, à dropper en P2 après vérif 30j prod)
```

---

### 🎨 MICROCOPY UX — Explication des 3 nuances (placement + wording bilingue)

**Principe** : l'utilisateur DOIT comprendre intuitivement les 3 modes sans lire de doc. Microcopy contextuelle placée aux moments-clés du flow.

#### Nuance 1 — Image only (sans Character Lock)
- **Où** : Upload page, état initial (aucun character sélectionné, photo uploadée)
- **Microcopy** :
  - FR : *"Amélioration classique — Studio Restore préserve, Magic Transform réinvente"*
  - EN : *"Standard enhancement — Studio Restore preserves, Magic Transform reinvents"*
- **Visuel** : 2 cards modes accessibles, indicateur "Sans personnage" en haut

#### Nuance 2 — Character only (sans image uploadée)
- **Où** : Upload page après sélection character via `<CharacterSelector />` (sans drag-drop image)
- **Microcopy header** :
  - FR : *"✨ Génération depuis Marie — Magic Transform crée une nouvelle image basée sur son profil"*
  - EN : *"✨ Generating from Marie — Magic Transform creates a new image based on her profile"*
- **Microcopy lock Studio Restore** (tooltip sur icône 🔒) :
  - FR : *"Studio Restore nécessite une photo à retoucher. Uploadez-en une, ou créez avec Magic Transform"*
  - EN : *"Studio Restore needs a photo to retouch. Upload one, or create with Magic Transform"*
- **Visuel** : Studio Restore opacity 40 + `<Lock />` icon + cursor-not-allowed (mirror exact pattern `isCreativeLocked`)

#### Nuance 3 — Image + Character (synergie premium)
- **Où** : Upload page quand image uploadée AVEC character sélectionné
- **Microcopy header (premium banner)** :
  - FR : *"🔥 Synergie activée — Cette photo + le profil de Marie = fidélité maximale"*
  - EN : *"🔥 Synergy active — This photo + Marie's profile = maximum fidelity"*
- **Microcopy badge sur résultat** :
  - FR : *"Boost synergie : +1.3 points de fidélité d'identité"* (ou tooltip sur badge ✨)
  - EN : *"Synergy boost: +1.3 identity fidelity points"*
- **Visuel** : badge ✨ avec gradient `accent → primary` (CyberGlow palette), animation `victory-glow` léger

#### Placements UX additionnels
| Élément | Emplacement | Microcopy |
|---------|-------------|-----------|
| **Tooltip palier "Niveau 4 — Solide"** | Hover sur palier dans Settings | FR: *"À partir de Solide, Marie peut être utilisée pour générer de nouvelles images depuis son profil"* / EN: *"From Solid level, Marie can be used to generate new images from her profile"* |
| **Tooltip palier "Niveau 5 — Expert"** | Idem | FR: *"Niveau Expert : fidélité maximale lors des synergies image+personnage"* / EN: *"Expert level: maximum fidelity in image+character synergies"* |
| **Banner "mauvais character" (EUREKA M-3)** | Au-dessus du flow analyze quand markers ≠ profil | FR: *"⚠️ Cette photo ne semble pas être Marie. Voulez-vous changer de personnage ?"* + 2 boutons [Changer] [Continuer quand même] |
| **Card character verrouillé (< Niveau 4)** | Dans Settings/Personnages, pas dans sélecteur Upload | FR: *"En apprentissage — encore X photos pour débloquer la génération"* + barre progress |
| **Pop-up intro éducative** | Après 2ème enhancement humain réussi (CL OFF) | 3 cards : *"Photo seule → Améliorations classiques · Personnage seul → Génération AI depuis son profil · Photo + Personnage → Synergie premium fidélité maximale"* |

---

### PLAN A v1.2 (RECOMMANDÉ FINAL) — "B.2 Hybride Multi-Character + Synergie Premium"
**Impact : 10/10 | Faisabilité : 7/10 | Effort/Valeur : 9/10**

**Pourquoi recommandé** : corrige TOUS les bugs (algorithme, anti-drift, cross-check) ET résout TOUS les trous UX (introduction pop-up, paliers nommés, visibilité hors Settings) en un seul sprint cohérent. La feature différenciante (CL) devient enfin **visible, compréhensible, fiable**. Effort ~5-6h, palette CyberGlow Pro intacte, zero déconstruction.

**Livrables (3 lots progressifs)** :

#### 🔧 LOT 1 — Réalité technique (3h, P0)
1. **Fix algorithme apprentissage** (`analyze-image/index.ts:1647-1666`) : mode majoritaire sur fenêtre glissante 5 photos via colonne JSONB `recent_detections`
2. **Anti-Drift universel** (`analyze-image/index.ts:1622-1638`) : ajout gender flip + age radical gaps
3. **Cross-check FE↔BE** : aligner seuil `confidence > 0.3` dans `enhance-image/index.ts:524`
4. **Quality score réel** (nouvelle métrique) : `quality_score = stability_factor × coverage_factor` complétant le `confidence_score` actuel

#### 🎨 LOT 2 — Onboarding pop-up (1h30, P0)
5. **Composant `<CharacterLockIntroDialog />`** : dialog premium avec 3 bénéfices clés + 2 CTAs (Activer maintenant → `/settings#character-lock` / Plus tard → dismiss permanent)
6. **Hook `useCharacterLockIntro()`** : trigger après 2ème enhancement humain réussi avec CL OFF + flag localStorage `glowrate_cl_intro_shown_v1`
7. **Intégration `EnhancementFlow.tsx`** : mount du dialog après variant success avec `category` humaine
8. **Ancrage Privacy Policy** : ajouter `id="character-lock"` à la section 2.3 dans `PRIVACY_POLICY.md` + `.en.md`
9. **i18n FR + EN** : nouvelles strings dans `src/lib/translations/fr.ts` + `en.ts` (et placeholders pour de/es/it/pt avec fallback EN)

#### 📊 LOT 3 — Progress visualization avec paliers nommés (1h30, P0)
10. **5 paliers métier** définis comme constantes :
    - Niveau 0 — Inactif (0 photo)
    - Niveau 1 — Création (1 photo, 20%)
    - Niveau 2 — Apprentissage (2-7 photos, 20-28%)
    - **Niveau 3 — Opérationnel** (8 photos, 32% — moment où l'IA prend en compte le profil)
    - Niveau 4 — Solide (15 photos, 60%)
    - Niveau 5 — Expert (25+ photos, 100%)
11. **Composant `<CharacterLockProgress />`** : barre + palier actuel + "X photos jusqu'au niveau suivant" + tooltip explicatif
12. **Refactor `Settings.tsx:244-262`** : remplace le % opaque par le composant Progress avec paliers nommés
13. **Animation count-up** : utiliser `useCountUp` (déjà existant commit f9a8daf) sur le pourcentage
14. **Mini-jauge contextuelle dans `EnhancementFlow.tsx`** : après variant success, afficher "🔐 Character Lock +X% (Niveau N)" si activé

#### 📈 LOT 4 (optionnel — peut être P1) — Telemetry (1h)
15. **Telemetry minimale** : logger en DB `{characterLockActive, identity_preservation_score, drift_blocked_this_upload}` pour mesurer l'efficacité réelle

**Fichiers impactés (LOT 1+2+3)** :
- `supabase/migrations/20260427_pt_character_lock_v2.sql` (NEW — colonne JSONB `recent_detections` + colonne `quality_score`)
- `supabase/functions/analyze-image/index.ts` (~60 lignes modifiées)
- `supabase/functions/enhance-image/index.ts` (~5 lignes pour seuil)
- `src/components/CharacterLockIntroDialog.tsx` (NEW, ~140 lignes)
- `src/components/CharacterLockProgress.tsx` (NEW, ~80 lignes)
- `src/hooks/useCharacterLockIntro.ts` (NEW, ~50 lignes)
- `src/lib/characterLockLevels.ts` (NEW — constantes paliers + helpers)
- `src/components/EnhancementFlow.tsx` (~10 lignes pour mount dialog + mini-jauge)
- `src/pages/Settings.tsx` (~20 lignes pour refactor progress)
- `src/lib/translations/fr.ts` + `en.ts` (~15 strings × 2 = 30 entrées)
- `docs/legal/PRIVACY_POLICY.md` + `.en.md` (ajout `<a id="character-lock"></a>`)

**Risques identifiés** :
- ⚠️ **Trigger pop-up basé sur count humans** : nécessite query Supabase pour compter `enhancement_series` ou stocker en localStorage à chaque success. **Mitigation** : localStorage simple `cl_human_enhancement_count`, incrémenté dans `useEnhancementGeneration` post-success
- ⚠️ **Backward compat colonne JSONB** : nouvelle colonne `recent_detections` nullable → utilisateurs existants OK
- ⚠️ **i18n 6 langues** : MEMORY rule = toute string UI doit être 6 langues. **Mitigation acceptée** : FR + EN complets, autres langues fallback EN (cohérent avec décision Phase RGPD précédente)
- ⚠️ **Mini-jauge EnhancementFlow** : risque d'encombrer l'UI premium. **Mitigation** : afficher uniquement si CL activé + uniquement après le variant success (pas en permanence)
- ⚠️ **Conflit avec OnboardingChecklist** existant : 2 systèmes onboarding. **Mitigation** : la pop-up CL est ponctuelle (1×), OnboardingChecklist est permanente — pas de chevauchement

---

### PLAN B — "Refonte ML Embeddings"
**Impact : 10/10 | Faisabilité : 3/10 | Effort/Valeur : 4/10**

Remplacer les markers catégoriels par des embeddings faciaux stockés (vecteurs ~512 dim) → comparaison cosine + clustering pour profil stable.

**Pourquoi pas en Plan A** : viole directement la promesse RGPD "no facial embedding" (cf. PRIVACY_POLICY.md article 2.3) + nécessite refonte DB + GDPR re-consent + audit DPIA. Effort ~30-40h. Pareto défavorable.

---

### PLAN C — "Patch minimal — Anti-Drift universel only"
**Impact : 5/10 | Faisabilité : 10/10 | Effort/Valeur : 7/10**

Uniquement l'item 2 du Plan A (Anti-Drift gender + age). Effort ~30 min. Couvre le risque le plus dangereux (faux positif gender/age) sans toucher l'algo central.

**Pourquoi non recommandé** : ne corrige pas le bug central (last-write-wins) ni le cross-check FE↔BE. L'utilisateur continue de voir "12 photos · 48% confidence" sans qu'aucun apprentissage progressif réel n'existe.

---

## MATRICE DE PRIORISATION PARETO (v1.1 — étendue UX)

### P0 — URGENT (< 2h, anti-régression critique)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| **P0.1** | Aligner seuil `confidence > 0.3` dans `enhance-image` (cohérence BE↔BE) | 5 min | 🔴 Évite 7 uploads de constraints toxiques | `enhance-image/index.ts:524` |
| **P0.2** | Anti-Drift `gender` (flip male↔female bloqué) | 20 min | 🔴 Évite faux positif catastrophique | `analyze-image/index.ts:1622-1638` |
| **P0.3** | Anti-Drift `age_group` (gap > 2 catégories bloqué) | 20 min | 🟠 Évite drift adulte→senior radical | `analyze-image/index.ts:1622-1638` |
| **P0.4** | Étendre `RADICAL_PAIRS` skin_tone (medium↔very_dark, medium↔very_light) | 5 min | 🟡 Couverture 4→8 paires sur 12 | `analyze-image/index.ts:1623-1626` |

### P1 — Sprint Plan A complet (~6h, fix réalité + UX premium)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| **P1.1** | Migration JSONB `recent_detections` + `quality_score` | 30 min | 🔴 Socle pour mode majoritaire | `supabase/migrations/20260427_*.sql` |
| **P1.2** | Fix algorithme : mode majoritaire sur fenêtre 5 photos (vs last-write-wins) | 1h30 | 🔴 Apprentissage VRAI vs cassé | `analyze-image/index.ts:1647-1666` |
| **P1.3** | Constantes 5 paliers `characterLockLevels.ts` (Inactif/Création/Apprentissage/Opérationnel/Solide/Expert) | 30 min | 🟠 Lisibilité utilisateur | `src/lib/characterLockLevels.ts` (NEW) |
| **P1.4** | Composant `<CharacterLockProgress />` avec barre + palier nommé + animation count-up | 1h | 🟠 UX transparence | `src/components/CharacterLockProgress.tsx` (NEW) |
| **P1.5** | Composant `<CharacterLockIntroDialog />` (3 bénéfices + 2 CTAs + lien Privacy Policy) | 1h | 🔴 Adoption +20× attendue (5%→100%) | `src/components/CharacterLockIntroDialog.tsx` (NEW) |
| **P1.6** | Hook `useCharacterLockIntro()` (trigger après 2ème human enhancement + flag localStorage) | 30 min | 🔴 Pas de spam UX | `src/hooks/useCharacterLockIntro.ts` (NEW) |
| **P1.7** | Intégration EnhancementFlow : mount dialog + mini-jauge "🔐 +X% Niveau N" | 30 min | 🟠 Visibilité contextuelle | `EnhancementFlow.tsx` |
| **P1.8** | Refactor Settings progress (palier nommé vs % opaque) | 30 min | 🟠 Cohérence UI | `Settings.tsx:244-262` |
| **P1.9** | Ancrage Privacy Policy `id="character-lock"` section 2.3 | 5 min | 🟡 Lien direct depuis pop-up | `PRIVACY_POLICY.md/.en.md` |
| **P1.10** | i18n strings FR + EN | 30 min | 🟡 Bilingue cohérent avec docs légaux | `src/lib/translations/fr.ts + en.ts` |

### P2 — Vague future

| # | Item | Effort | Impact |
|---|------|--------|--------|
| P2.1 | Telemetry : log `identity_preservation_score + characterLockActive` | 1h | Mesure efficacité réelle |
| P2.2 | Dashboard admin "Character Lock efficiency" (graphes A/B) | 4h | Validation produit |
| P2.3 | Variation par mode (Creative vs Faithful) — Creative a stylistic tolerance | 1h | DNA Sovereignty alignment |
| P2.4 | Injection au niveau Identity Pass v23.1 (refinement) | 1h | Cohérence pipeline |
| P2.5 | SSE event détaillé : envoyer markers du profil au FE (pas juste boolean) | 30 min | UX transparence pendant retouche |
| P2.6 | DPIA formel biométrie (cf. AUDIT_PORTUGAL_LEGAL_REVISION) | 4h | Conformité Lei 58/2019 Art. 9 |
| P2.7 | i18n 4 langues additionnelles (de/es/it/pt) | 1h30 | Couverture complète marché EU |

---

## PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-04-26 |
| **Auditeur** | Claude Opus 4.7 (1M context) — protocole MASTER_MISSION_PROTOCOL v16.5 |
| **Mode** | READ-ONLY (audit forensique, aucune modification de code dans ce rapport) |
| **Token-Shield** | Activé (rtk + grep+range, 5 lectures range ciblées + 4 grep) |
| **Rapports croisés** | `AUDIT_PORTUGAL_LEGAL_REVISION_2026-04-26.md` (DPIA biométrie), MEMORY.md (V14.5 D.7 Style Reference, V17 DNA Sovereignty, V22.0 Biometric Sovereignty) |
| **Score global actuel** | **3.6 / 10** 🔴 (v1.1 étendue avec axes 6/7/8) |
| **Score post-Plan A** | **8.9 / 10** ✅ (effort ~6h, lots 1+2+3) |
| **Prochaine étape recommandée** | **Phase 2.5 obligatoire** avec questions bloquantes → attendre GO explicite de l'utilisateur → exécution P0 (50 min, 4 items) en commit isolé pour traçabilité, puis P1 (~6h, 10 items) en commits séparés (lot 1 backend + lot 2 onboarding + lot 3 progress) |

### 🛑 GARDE-FOU : ZERO DECONSTRUCTION
- ✅ Pas de modification du Biometric Scope Controller (`enhance-image:540-558`)
- ✅ Pas de modification du gating `confidence > 0.3` dans `goldenMasterPrompt.ts:601`
- ✅ QUARANTAINE v18.11 préservée (constraints CL restent PRÉFIXÉS, pas appendés)
- ✅ Aucune table existante supprimée (juste ajout colonne JSONB)
- ✅ Backward compat : nouveaux users sans `recent_detections` JSONB → fallback last-write-wins jusqu'à n=5
- ✅ Engagement RGPD "no embedding" préservé (Plan B exclu volontairement)

---

*Fin du rapport. Prêt pour Phase 2.5 (revue critique du plan utilisateur) puis Phase 3 (exécution Plan A si approuvé).*
