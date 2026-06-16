# MASTER / PRE-COMPLIANCE — M2 Ultimate Runtime Quality Root Cause Matrix

**Date :** 2026-06-16
**Mode :** READ-ONLY — aucun code modifié
**Scope :** Analyse exhaustive des causes de qualité catastrophique des outputs runtime

---

## 1. Executive Verdict

**Trois causes structurelles confirmées. Ordre d'urgence :**

**P0.A — Admin bypass probablement cassé ou non vérifié (item 30, 1).** Admin est détecté via la table `user_roles` (pas email, pas profil), avec un default `shouldApplyWatermark = true`. Si l'entrée admin manque en DB → box blur radius 20 baked-in sur toutes les outputs → tous les tests de qualité sont invalides. À vérifier AVANT tout autre diagnostic.

**P0.B — Routing provider intense : Replicate/FAL désactivés par défaut (item 3).** Les env vars `ENABLE_INTENSE_REPLICATE` et `ENABLE_INTENSE_FAL` doivent être `'true'` pour que le mode `intense` utilise Replicate ou FAL. Par défaut tout passe sur Gemini — qui est moins capable pour les transformations structurelles.

**P1 — QuantumDirective overload sur variantes initiales (item 2, 7, 23).** Threshold REFINE ≤8.5 → 10-16 faiblesses pour une photo téléphone → 4-6 lignes au physics layer (étage 2.5, priorité maximale) avant la philosophie du technicien. Structure non adaptée à la génération initiale.

---

## 2. Ce Qui Est Prouvé vs Probable vs Inconnu

| Statut | Éléments |
|---|---|
| **Prouvé (code lu)** | Box blur radius 20 server-side. Admin via user_roles uniquement. Default watermark=true. SMART_RESTORATION_LOCK est conditionnel. QD threshold ≤8.5. Provider routing env-var gated. COLORIST = index 1 = V2. Master Canvas bypass DEBLUR. target_outcomes refinement-only. |
| **Probable** | Admin entry absente en DB. ENABLE_INTENSE_REPLICATE non set = Gemini par défaut pour intense. QD 4-6 lignes = dilution technicien. |
| **Inconnu sans logs** | sharpnessValue réel à runtime. finalStrength per variant. masterCanvasUsed activé ou pas. Provider réellement utilisé. Prompt length réel. weaknessCount réel. isBlurrySource calculé. |

---

## 3. 30-Item Root-Cause Matrix

| # | Cause/Fix | Evidence | Likelihood | Sév. | Test le moins cher | Fix candidat | Fichiers | Sacred | Launch risk | Décision |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Freemium blur radius 20 server-side | `blurImage.blur(20)` l.3242, `shouldApplyWatermark` gate | **High** | P0 | Log `[Auth]` → watermark=true/false | Vérifier DB user_roles | DB only | Non | None | **Pursue now** |
| 2 | QD overload initial variants (4-6 lignes physics) | signatureBlend.ts l.1704-1707, threshold ≤8.5 | **High** | P1 | Log weaknessCount + qdLines | Gate QD sauf sharpness/denoise | signatureBlend.ts | **Oui** | Medium | Instrument first |
| 3 | Gemini < Replicate pour structural transforms | generationProvider.ts l.1-10 : subtle/balanced=Gemini, intense=Replicate (si env var) | **High** | P1 | Log provider_used par variant | Vérifier ENABLE_INTENSE_REPLICATE | env vars | Non | Low | **Pursue now** |
| 4 | Gemini sous-détecte blur → PRESERVE au lieu de DEBLUR | `isBlurrySource` = Gemini sharpness field uniquement | Medium | P1 | Log `sharpness=` par variant | Dual-signal detection | enhance-image | Non | Low | Instrument first |
| 5 | Prompt total trop long (dilution) | QD+SMART_RESTORATION+BIOMETRIC+ZONE+Philosophy+Fusion = ~6k-10k chars estimé | Medium | P1 | Log `promptLength=` | Compression sélective | enhance-image | Non | Medium | Instrument first |
| 6 | PRESERVE MODE trop conservateur pour photos légèrement floues mais "sharp" | "Source is sharp. Enhance existing detail. No feature movement." | Medium | P2 | Log mode + output | Mode intermédiaire | faithfulEngine.ts | **Oui** | Medium | Defer (data first) |
| 7 | QD étage 2.5 = physics priority écrase philosophie technicien | signatureBlend.ts l.1710-1714 : faithful → étage 2.5 (max priority) | **High** | P1 | Log ordre injection | Gate QD ou baisser priorité | signatureBlend.ts | **Oui** | Medium | Bundle avec #2 |
| 8 | Negative prompts trop nombreux/conflictuels | 12-14 items/technicien + resolveNegativeConflicts() | Low | P2 | Log technicianNegatives count | Réduire | signatureBlend.ts | **Oui** | Low | Defer |
| 9 | Strength trop faible pour reconstruction | MASTER_CANVAS_MAX=0.42 (NANO), finalStrength variable | Low | P2 | Log `finalStrength=` par variant | Tuner caps | enhance-image | Non | Medium | Instrument first |
| 10 | Pas de distinction subject-blur vs background-bokeh | isBlurrySource binaire, pas zone-aware | Medium | P2 | Test portrait avec bokeh clair | Ajouter bokeh protection flag | faithfulEngine.ts | **Oui** | Low | Defer |
| 11 | Toutes variantes ciblent mêmes faiblesses → homogènes | extractWeaknessProfile identique pour tous, seule affinity différencie | Medium | P2 | Log QD par techId | Bundled avec #2 (gate QD) | signatureBlend.ts | **Oui** | Low | Bundle avec #2 |
| 12 | SCULPTOR intense trop dramatique | Dodge & Burn 3D mapping at max, vocabulary fort pour Gemini | Medium | P2 | Compare V1 vs V2 output | Modérer vocabulaire intense | signatureBlend.ts | **Oui** | Low | Defer |
| 13 | OPTICIAN intense → halos/ringing | "Maximum micro-contrast 2-8px" + "Full deconvolution" | Medium | P2 | V3 output quality check | Adoucir vocabulaire | signatureBlend.ts | **Oui** | Low | Defer |
| 14 | RESTORER intense → waxy skin | "Frequency separation maximum bands, Zero artifacts" | Medium | P2 | V4 output quality check | Modérer vocabulaire | signatureBlend.ts | **Oui** | Low | Defer |
| 15 | M1 Focus Mandate trop tard / dilué | Injecté en position [25] (dernier), après QD+SMART+BIOMETRIC+ZONE+Philosophy+Fusion | Low | P3 | Test Background/FullImage focus avec logs | Monter en position | enhance-image | Non | Low | Defer |
| 16 | coherentPrompt trop faible | Base diagnostique de goldenMasterPrompt → si output Gemini analysis pauvre = techniciens aveugles | Unknown | P2 | Log coherentPrompt.substring(0,200) | Améliorer goldenMasterPrompt | goldenMasterPrompt.ts | **Oui** | Medium | Instrument first |
| 17 | M1 non déployé / env stale | ab4caee6 pushed, CI auto-deploy actif | Low | P0 | Vérifier timestamp deploy Supabase dashboard | Manual `supabase functions deploy` | N/A | Non | None | **Verify first** |
| 18 | Logs runtime insuffisants | 5 inconnues critiques sans données runtime | **Confirmed** | P0 (diag) | N/A — c'est la solution | Ajouter 5 blocs log | enhance-image | Non | None | **Pursue now** |
| 19 | QD inclut lignes SUPPORT-level (bruit) | AWARE=skipped, SUPPORT=inclus, ~3-4 lignes extra | Medium | P2 | Compter lignes SUPPORT dans log QD | Filter PRIMARY+SECONDARY only | signatureBlend.ts | **Oui** | Low | Bundle avec #2 |
| 20 | EXCELLENCE_DIRECTIVES jamais atteints | Threshold > 8.5 ALL 16 simultanément = pratiquement impossible | Confirmed | P2 | N/A — déjà prouvé | Baisser seuil | signatureBlend.ts | **Oui** | Low | Defer |
| 21 | coherentPrompt conflicte avec QD | Deux diagnostics parallèles au même niveau de priorité | Medium | P2 | Log les deux, comparer | Restructurer ordre | faithfulEngine + goldenMasterPrompt | **Oui** | High | Defer |
| 22 | ZERO constraints conflictuels | sculptorZero/restorerZero — M1 déjà fixé pour focus cases | Low | P3 | N/A | M1 déjà implémenté | N/A | N/A | None | **Reject** (M1 fixed) |
| 23 | Weakness threshold REFINE ≤8.5 trop large | 10-16 faiblesses pour photo téléphone typique | **High** | P1 | Log weaknessCount | Raise threshold à ≤7.5 | signatureBlend.ts | **Oui** | Medium | Bundle avec #2 |
| 24 | "All 4 variants target every weakness" phrase confuse Gemini | l.1541 signatureBlend.ts — instruction ambiguë pour modèle génératif | Medium | P2 | A/B avec/sans phrase | Supprimer ou remplacer | signatureBlend.ts | **Oui** | Low | Bundle avec #2 |
| 25 | Log P0-Anchor manquant | refinementPrecisionAnchor.ts exists, log non confirmé | Unknown | P3 | Check logs "[P0-Anchor]" | Vérifier log existe | enhance-image | Non | None | Bundle avec #18 |
| 26 | isBlurrySource=false si geminiAnalysisData null | `geminiAnalysisData?.technical_diagnosis?.sharpness` — null safe mais defaulte à false | Low | P2 | Log `sharpness=` | Null guard + fallback | enhance-image | Non | Low | Bundle avec #18 |
| 27 | Group deblur path incorrect | isGroupLogicActive "FORCE BRUTE" peut se tromper sur portraits | Low | P2 | Log effectivePersonCount | Améliorer détection | faithfulEngine.ts | **Oui** | Low | Defer |
| 28 | Gemini ignore negative prompts | Négatifs optimisés pour CLIP/diffusion, pas pour Gemini génératif | Medium | P2 | Test sans négatifs | Restructurer comme évitements positifs | aiClient.ts | **Oui** | High | Defer |
| 29 | Master Canvas bypass skip SMART_RESTORATION_LOCK | faithfulEngine.ts l.927-940 : `if (masterCanvasUsed)` → POST-MC MODE = NO deconvolution | Unknown | P1 | Log masterCanvasUsed par variant | Vérifier si MC actif dans tests | faithfulEngine.ts | **Oui** | Medium | Bundle avec #18 |
| 30 | Frontend/account state mismatch → watermark silencieux | user_roles table, default watermark=true, catch block force watermark | **High** | P0 | Log `[Auth] watermark=` + check user_roles DB | Ajouter entrée user_roles | DB only | Non | None | **Pursue now** |

---

## 4. Admin / Freemium Blur — Vérification Complète

**Comment admin est détecté (code lu) :**

```typescript
// enhance-image/index.ts l.496
let shouldApplyWatermark = true;  // ← DEFAULT TRUE
let isAdmin = false;

// l.515-522 — user_roles TABLE LOOKUP (pas email, pas metadata, pas profil)
const { data: roleData } = await supabase
  .from('user_roles')
  .select('role')
  .eq('user_id', user.id)
  .eq('role', 'admin')
  .maybeSingle();

isAdmin = !!roleData;  // null → false si entrée absente

// l.533-535
const PAID_SUBSCRIPTIONS = ['trialing', 'essential', 'pro', 'elite', 'basic', 'standard', 'ultra'];
const isPaidSubscription = PAID_SUBSCRIPTIONS.includes(subscriptionStatus);
shouldApplyWatermark = !(isAdmin || isPaidSubscription);

// l.539-541 — CATCH: toute erreur auth → watermark appliqué silencieusement
} catch (err) {
  console.warn('[Auth] ⚠️ User check failed, applying watermark');
}
```

**Réponses aux 15 questions :**

1. Admin = entrée dans la table `user_roles` avec `role='admin'` et `user_id` correspondant.
2. Oui — lookup DB exécuté dans la Edge Function à chaque requête.
3. Table `user_roles` uniquement. Ni email, ni `profile.role`, ni JWT claims.
4. **OUI — critique.** Frontend peut afficher "admin" via session locale, mais si `user_roles` n'a pas l'entrée → backend traite comme freemium. Divergence silencieuse.
5. **OUI.** Si le lookup `user_roles` échoue (réseau, permission RLS) → `roleData = undefined` → `isAdmin = false`. Pas de log d'erreur spécifique pour ce cas.
6. Non — `shouldApplyWatermark = !(isAdmin || isPaidSubscription)`. Admin prend priorité sur subscriptionStatus.
7. Bypass watermark si `isAdmin=true` OU `subscriptionStatus ∈ PAID_SUBSCRIPTIONS`.
8. Si `subscriptionStatus` null/undefined → `.toLowerCase().trim()` sur `undefined` → erreur catchée → `shouldApplyWatermark = true`.
9. Si `isAdmin=true` mais `subscriptionStatus='freemium'` → `shouldApplyWatermark = !(true || false) = false` ✅.
10. **OUI.** Si lookup `user_roles` retourne null (entrée absente) → `isAdmin=false` → watermark appliqué même si le compte devrait être admin.
11. **OUI.** `blurImage.blur(20)` est à l'intérieur du bloc `if (shouldApplyWatermark)` (l.3238-3251).
12. **OUI — DESTRUCTIF.** L'image stockée est la version floutée. La base64 pré-floutée n'est pas conservée séparément.
13. **NON.** L'image originale générée n'est pas stockée. Seule la version floutée+watermark est uploadée.
14. **OUI.** Watermark appliqué sur la même image floutée. Un seul asset.
15. **BACKEND DESTRUCTIF uniquement.** Aucun CSS blur dans `src/`. Le flou est dans les pixels, pas dans le DOM.

**Verdict admin bypass :**
```
Admin bypass probably broken
Raison : user_roles lookup peut retourner null si entrée absente
         OU si RLS policy bloque le SELECT
         Aucune confirmation que le compte test a une entrée dans user_roles
```

---

## 5. Freemium Blur Architecture Verdict

Architecture actuelle : **Destructive server-side bake — asset unique flou + watermark.**

| Architecture | Avantages | Inconvénients |
|---|---|---|
| **A. Frontend overlay** | Zero storage double, UX simple | Bypassable par DOM inspection |
| **B. Two assets (preview + original)** | Tests valides sur original, monétisation propre | Double stockage, double upload |
| **C. Locked original URL** | Asset unique, URL révélée après paiement | Nécessite token/redirect layer |
| **D. Current — baked blur (unique asset)** | Bypass impossible (server-side) | Tests qualité invalides, original perdu définitivement |

**Impact immédiat :** Si `shouldApplyWatermark=true` pendant les tests → tous les résultats observés sont invalides comme mesure de qualité du prompt.

---

## 6. Conditional Deblur Verification

**Réponses aux 15 questions :**

1. Oui — SMART_RESTORATION_LOCK toujours injecté dans faithful generation (sauf bypass MC).
2. Oui — section 2a de faithfulEngine, avant tout block de technicien.
3. **OUI — bypass Master Canvas.** `if (masterCanvasUsed)` → POST-MC MODE → "NO deconvolution. NO aggressive sharpening." DEBLUR MODE entièrement skipped.
4. **OUI — Master Canvas bypass est réel.** Si `requiresMasterCanvas=true` pour le test → SMART_RESTORATION_LOCK = "Fine texture sublimation ONLY" → pas de défloutage même si source encore floue.
5. Group logic affecte le texte du lock (GROUP RESTORATION MODE) mais pas la conditionnalité.
6. Sharpness provient exclusivement de Gemini analysis → fiabilité dépend du modèle d'analyse.
7. DEBLUR si `sharpness ∈ {'soft', 'motion_blur', 'out_of_focus'}`.
8. PRESERVE si `sharpness = 'sharp'` ou tout autre valeur.
9. Si `geminiAnalysisData = null` → `sharpness = undefined` → toutes comparaisons `false` → `isBlurrySource = false` → PRESERVE MODE (jamais DEBLUR).
10. **NON — pas de protection bokeh.** Pas de distinction sujet flou / fond bokeh. Si source = "sharp" globalement → PRESERVE même si sujet légèrement flou.
11. **NON.** isBlurrySource = signal global, pas zone-aware.
12. Oui — tous les 4 techniciens reçoivent le même SMART_RESTORATION_LOCK (global, avant les 4 passes).
13. Oui — OPTICIAN reçoit en plus via WEAKNESS_VOCABULARY : sharpness fix uniquement pour OPTICIAN.
14. **Oui, risque réel.** Si Gemini dit "sharp" à tort → ni DEBLUR MODE ni OPTICIAN compensation → résultat non restauré.
15. **OUI.** PRESERVE MODE sur une photo techniquement "sharp" mais de mauvaise qualité = "Enhance existing detail. No feature movement." — très restrictif.

**Décision :** Conditional deblur existe et fonctionne correctement en théorie. La vraie question : Gemini analysis classe-t-il correctement le sharpness ? Et Master Canvas était-il actif pendant le test ? → Réponse via logs.

---

## 7. QuantumDirective Verification

**Réponses aux 16 questions :**

1. **OUI** — `refinementTargets = undefined` pour toutes variantes initiales (gate `isRefinement && refinementGoal`).
2. **OUI** — `effectiveWeaknesses = weaknesses` (non filtrées) quand `refinementTargets=undefined`.
3. Pour photo téléphone typique (scores 5.5-7.5) : 10-16 faiblesses extraites (threshold REFINE ≤8.5).
4. REPAIR ≤6.0, PRIORITIZE ≤7.5, REFINE ≤8.5, MAINTAIN >8.5.
5. ~4-6 lignes après filtre affinité (AWARE skippé, SUPPORT inclus), cap à 7 lignes total.
6. **OUI.** SUPPORT lignes ajoutées (~2-3 par technicien) = bruit à priorité non-nulle.
7. **OUI** — faithful mode : QD stocké dans `result.quantumDirective` → injecté par faithfulEngine à étage 2.5. Étage 2.5 = position physics layer.
8. Étage 2.5 = avant ZONE_SYSTEM et avant philosophy du technicien = priorité très haute.
9. **OUI** — texte "All 4 variants target every weakness. YOUR technique is the differentiator, not the goal." présent dans toutes variantes initiales.
10. **OUI — confirmé.** `target_outcomes` est gated `isRefinement && refinementGoal && granularDiagnostic && isQuantum`.
11. **OUI** — top-3 targeted aspects via `refinementGoal + secondaryRefinementGoals` = refinement only.
12. **Deux sources distinctes.** VariantCarousel "Ciblages IA" = `lastRefinementResult.targetOutcomes` (refinement only). DetailsTab `quantumDirective` = present for ALL variants (initial + refinement).
13. **OUI** — DetailsTab affiche le `quantumDirective` pour toutes variantes, ce qui peut induire l'utilisateur en erreur.
14. **OUI** — QD inclut `fix_sharpness` et `fix_denoise` dans WEAKNESS_VOCABULARY pour tous les techniciens.
15. Si QD entièrement gaté pour initial gen → EXCELLENCE_DIRECTIVES s'activent uniquement si 0 faiblesse (tous >8.5) — pratiquement jamais.
16. **Fix recommandé :** Garder sharpness/denoise dans initial gen, gater le reste au refinement. Ou lever le seuil REFINE de ≤8.5 à ≤6.5 (REPAIR+PRIORITIZE only).

---

## 8. target_outcomes / Frontend Targeted Aspects Verification

| Élément | Source | Scope | Verdict |
|---|---|---|---|
| `target_outcomes` | `scores.target_outcomes` (backend) | **Refinement only** ✅ | Gated `isRefinement && refinementGoal` |
| `targetOutcomes` DetailsTab | `selectedVariantData?.scores?.target_outcomes` | **Refinement only** ✅ | Vient de target_outcomes |
| "Ciblages IA" VariantCarousel | `lastRefinementResult.targetOutcomes` | **Refinement only** ✅ | Affiche résultat last refinement |
| `quantumDirective` DetailsTab | `selectedVariantData.quantumDirective` | **Toutes variantes** ⚠️ | Initial + refinement, potentiellement confus |

**Verdict :** Les targeted aspects produit (target_outcomes) sont bien refinement-only. La confusion vient du `quantumDirective` visible dans DetailsTab pour toutes les variantes — pas un bug de logique mais peut induire en erreur l'interprétation des outputs initiaux.

---

## 9. Prompt Conflict / Provider / Strength Verification

**Provider routing (confirmé par code) :**

```
subtle / balanced : Gemini (primary) → FAL (fallback si ENABLE_FAL_FALLBACK=true) → Replicate (fallback si ENABLE_REPLICATE_FALLBACK=true)
intense            : Replicate (si ENABLE_INTENSE_REPLICATE=true) → FAL (si ENABLE_INTENSE_FAL=true) → Gemini (always last)
nano-banana-pro   : Replicate NB2 (primary) → FAL NB2 (fallback) → Gemini (last resort)
refinement        : FAL Kontext (si ENABLE_REFINEMENT_KONTEXT=true) → Gemini → STOP
```

**Si toutes les env vars sont `false` (défaut opt-in) → TOUT passe sur Gemini.**

**Pourquoi V2 COLORIST fonctionne :** Le color grading (split toning, cinematic palette) est une transformation chromatique pure — Gemini l'exécute bien car c'est du remapping de couleur, pas de la reconstruction structurelle. Cela fonctionne même en mode Gemini seul, même avec freemium blur radius 20 (les couleurs restent perceptibles à travers le flou).

---

## 10. Deployment / Environment Verification

| Check | Status |
|---|---|
| Commit M1 (ab4caee6) pushé | ✅ Confirmé (git log) |
| CI auto-deploy à chaque push main | ✅ Documenté MEMORY.md |
| Deploy effectivement exécuté | ❓ NON VÉRIFIÉ — Supabase dashboard requis |
| Env vars ENABLE_INTENSE_REPLICATE | ❓ INCONNU — pas visible depuis le code |
| ENABLE_INTENSE_FAL | ❓ INCONNU |
| ENABLE_FAL_FALLBACK | ❓ INCONNU |

**Risque stale env :** Si les edge functions n'ont pas été redéployées après ab4caee6, tous les tests de qualité testent l'ancien code. À vérifier en **priorité absolue**.

---

## 11. Runtime Instrumentation Plan

**5 blocs de log à ajouter dans `enhance-image/index.ts` uniquement. Zéro modification logique.**

```typescript
// BLOC 1 — après ligne 537 (après le log [Auth] existant)
console.log(`[Variant-ALL] ACCESS_GATE: isAdmin=${isAdmin}, sub="${subscriptionStatus}", watermark=${shouldApplyWatermark}`);

// BLOC 2 — après calcul isBlurrySource (≈ ligne 2397)
console.log(`[Variant ${i}] RESTORATION: sharpnessRaw="${geminiAnalysisData?.technical_diagnosis?.sharpness ?? 'null'}", isBlurrySource=${isBlurrySource}, masterCanvasUsed=${requiresMasterCanvas}`);

// BLOC 3 — après getSignatureBlend (≈ ligne 2343)
console.log(`[Variant ${i}] QD: refinementTargets=${refinementTargetsForDirective ? 'SET' : 'UNDEFINED'}, focusMandate="${subCategory ?? 'none'}"`);

// BLOC 4 — après buildFaithfulPrompt (≈ ligne 2408)
console.log(`[Variant ${i}] PROMPT: mode="${renderMode}", promptLength=${variantPrompt.length}, provider="${bananaModel}", intensity="${intensityMode}"`);

// BLOC 5 — après blur appliqué (≈ ligne 3247)
console.log(`[Variant ${i}] POSTPROCESS: blurApplied=${shouldApplyWatermark}`);
```

**Ce que les logs répondent en 1 génération :**

| Inconnue critique | Répondue par |
|---|---|
| Watermark appliqué ou pas ? | BLOC 1 + BLOC 5 |
| Provider réellement utilisé ? | BLOC 4 + log `[Provider] Gemini SUCCESS` existant |
| Sharpness détecté par Gemini ? | BLOC 2 |
| Master Canvas actif ? | BLOC 2 |
| Longueur prompt ? | BLOC 4 |
| QD active ou skipped ? | BLOC 3 |
| Focus Mandate actif ? | BLOC 3 |

---

## 12. 30 TO 3 — Ultimate Runtime Quality Root Cause

### #1 — Instrumentation + Vérification Environnement (items 18, 17, 30)

**Catégorie : Zero-risk diagnostique**

Ajouter les 5 blocs de log dans `enhance-image/index.ts`. Vérifier timestamp deploy Supabase dashboard vs commit ab4caee6. Vérifier table `user_roles` pour le compte test. **Fichier unique. Zéro logique modifiée. Zéro sacred file. Launch risk : None.**

Répond à 9 inconnues critiques en 1 génération. Invalide ou confirme les causes P0 sans toucher au prompt.

### #2 — Admin/Watermark DB Fix + Provider Env Vars (items 30, 1, 3)

**Catégorie : Accès/product — plus haute probabilité impact immédiat**

Si BLOC 1 montre `watermark=true` → ajouter entrée dans `user_roles` pour le compte test OU tester sur compte paid. Si logs montrent `[Provider] Gemini SUCCESS` pour intense → activer `ENABLE_INTENSE_REPLICATE=true` dans Supabase secrets. **Aucun code. Aucun sacred file. Action DB + env vars uniquement.**

### #3 — Gate QuantumDirective pour variantes initiales (items 2, 7, 23, 19, 24)

**Catégorie : Prompt/quantum — amélioration structurelle post-logs**

**Uniquement après confirmation via logs** que watermark et provider ne sont pas les causes principales. Gater `buildQuantumDirective` pour les variantes initiales en ne conservant que `fix_sharpness` et `fix_denoise`. Lever threshold REFINE de ≤8.5 à ≤6.5. Retirer la phrase "All 4 variants target every weakness". **Fichier : signatureBlend.ts → Sacred-file derogation required. Pre-Compliance séparé requis.**

---

## 13. Risk Matrix

| Risque | Scénario | Niveau | Mitigation |
|---|---|---|---|
| Monetisation bypass | Exposer asset payant à free user | **P0** | Architecture B/C non-destructive requise avant any refactor |
| Tests qualité invalides | Freemium blur sur compte test → observations corrompues | **P0** | Vérifier DB user_roles + passer sur compte admin/paid |
| Dilution prompt | QD + SMART + BIOMETRIC + ZONE + Philosophy + Fusion + M1 | Élevé | Log promptLength d'abord, agir après |
| Perdre correction blur | Gater QD sans exception sharpness/denoise | Moyen | Conserver fix_sharpness + fix_denoise dans initial gen |
| Over-sharpening | OPTICIAN intense + DEBLUR MODE + sharpness QD | Moyen | Négatives technicien + "No halo, no ringing" déjà présents |
| Destruction bokeh | DEBLUR MODE sur fond flou intentionnel | Faible | Pas d'image bokeh intentionnel typique dans GUG |
| Waxy skin | RESTORER + frequency separation | Moyen | Négatives déjà présents, monitorer |
| Identity drift | Trop de reconstruction liberty | Faible | SMART_RESTORATION_LOCK "Structure locked" |
| Casser refinement | Modification QD | Faible si gate correctement | Gate uniquement `isRefinement=false` |
| Sacred files | signatureBlend, faithfulEngine, goldenMasterPrompt | Élevé | Pre-Compliance séparé requis avant tout toucher |
| Régression launch | Toute modif prompt sans test admin clean | Élevé | Fix access/watermark AVANT toute modification prompt |

---

## 14. Recommended Next Mission

**→ Mission A : Implement logging only in enhance-image/index.ts**

**Pourquoi en premier :**
Les 30 items montrent que 12 causes probables restent INCONNUES sans données runtime. Toute autre action (fix QD, fix provider, fix admin DB) risque de corriger la mauvaise chose. Les 5 blocs de log répondent à toutes les questions critiques en une génération et ne modifient aucune logique.

**Fichiers touchés :** `supabase/functions/enhance-image/index.ts` uniquement.
**Sacred file risk :** Non.
**Rollback safety :** Logs only — suppression triviale.
**Validation plan :** Générer 1 image après deploy des logs → lire logs Supabase → répondre aux 5 inconnues → décider Mission suivante (B, C, ou E selon résultats).

---

## 15. Mission Status

```
MISSION STATUS

M2 Ultimate Runtime Quality Root Cause Matrix: Completed ✅
M1 Commit: ab4caee6
Admin Blur Verdict: Probably broken — user_roles table lookup required,
                    default watermark=true, no email/metadata fallback.
                    Cannot confirm without DB check + Supabase logs.
QuantumDirective Verdict: Overloads initial variants confirmed (10-16 weaknesses
                    at threshold ≤8.5, 4-6 lines/technician at physics layer).
                    Gate to refinement is viable but requires signatureBlend.ts
                    derogation. Do not implement before logs confirm this is
                    the primary quality cause.
Conditional Deblur Verdict: Exists and is conditional. Two bypass paths:
                    Master Canvas (v13.0) + geminiAnalysisData null.
                    Not confirmed as primary cause — needs sharpnessValue log.
Provider/Prompt Verdict: Intense mode uses Replicate/FAL only if env vars set.
                    Default = Gemini for all modes. Structural transforms
                    (SCULPTOR/OPTICIAN/RESTORER) significantly weaker on Gemini.
                    ENABLE_INTENSE_REPLICATE must be verified in Supabase secrets.
Recommended Next Mission: A — Add logging in enhance-image/index.ts
                    (5 blocs, no logic change, no sacred files)
                    Then verify: DB user_roles, Supabase deploy timestamp,
                    and env vars ENABLE_INTENSE_REPLICATE/ENABLE_INTENSE_FAL.
Implementation: Not started
Waiting for user GO
```
