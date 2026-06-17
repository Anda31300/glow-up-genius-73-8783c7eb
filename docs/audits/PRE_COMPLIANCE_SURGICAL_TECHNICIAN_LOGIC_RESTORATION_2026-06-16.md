# PRE-COMPLIANCE — Surgical Intelligent Technician Logic Restoration

**Date :** 2026-06-16
**Mode :** READ-ONLY — aucun code modifié
**Scope :** Plan A — Surgical Intelligence Restoration (signatureBlend.ts)
**Basé sur :** MASTER_AUDIT_INTELLIGENT_TECHNICIAN_LOGIC_RESTORATION_2026-06-16.md

---

## 1. Executive Verdict

**READY pour implementation, avec une condition :**
Le patch A1 nécessite la mise à jour d'un test unitaire existant (`signatureBlend_v29_test.ts:46`) qui ASSERT la présence exacte de la phrase remplacée. Ce test doit être mis à jour pendant l'implémentation. Ce n'est pas un blocage — c'est une extension du scope : **2 fichiers au lieu de 1** (`signatureBlend.ts` + `signatureBlend_v29_test.ts`).

A2, A3, A4 : zéro impact sur les tests. Code exact confirmé par lecture directe.

---

## 2. Strategic Derogation — `signatureBlend.ts`

**1. Pourquoi ce fichier sacré est concerné**

`signatureBlend.ts` est la source de trois des quatre problèmes confirmés :
- `WEAKNESS_VOCABULARY.sculptor` (A2, A3) : langage global absolu injecté dans le QD
- `buildQuantumDirective` footer (A1) : phrase "All 4 variants target every weakness" interprétable comme "applique partout"
- `buildPuristBlend` philosophy (A4) : absence de sélectivité spatiale dans le philosophy SCULPTOR

Il n'existe pas d'autre fichier qui contrôle ce contenu.

**2. Pourquoi le problème ne peut pas être corrigé dans `enhance-image/index.ts`**

`enhance-image/index.ts` est le consommateur de `getSignatureBlend()` — il reçoit un objet `SignatureBlend` déjà construit, incluant `.quantumDirective` et `.philosophy`. Il ne peut pas réécrire le contenu de ces champs après coup sans devenir un proxy de réécriture des prompts — ce qui serait plus risqué et moins lisible que corriger la source.

**3. Pourquoi il ne faut pas toucher `faithfulEngine.ts` à ce stade**

`faithfulEngine.ts` (étage 2.5, ZONE_SYSTEM) est le consommateur des directives produites par `signatureBlend.ts`. Le problème est dans le *contenu* des directives, pas dans leur *emplacement* dans le prompt. Déplacer le QD dans la stack (étage 2.5 → après ZONE_SYSTEM) sans corriger le wording ne résoudrait pas le problème et perturberait la priorité intentionnelle établie par V25.0.

**4. Pourquoi il ne faut pas toucher `goldenMasterPrompt.ts` à ce stade**

`goldenMasterPrompt.ts` produit le `coherentPrompt` (diagnostic spatial Gemini). Il fonctionne correctement : il identifie des zones spécifiques ("harsh nose shadow", "oily T-zone"). Le problème n'est pas là. Corriger là sans corriger `signatureBlend.ts` laisserait le coherentPrompt se battre contre des directives globales de plus haute priorité.

**5. Pourquoi il ne faut pas rollback QuantumDirective**

Le QD est essentiel en mode refinement (V29 gate : `isRefinementFocused=true` → cible les top-3 uniquement). C'est un système fonctionnel. Le problème est son *wording* pour la génération initiale, pas son existence.

**6. Pourquoi il ne faut pas supprimer les techniciens actuels**

Les 4 techniciens ont des identités distinctes, des negative prompts différents, des faithfulGoals différents, des vocabularies différents. Les supprimer ou les fusionner détruirait la différenciation qui est le cœur de l'architecture V1-V4.

**7. Pourquoi le patch est textuel/chirurgical et non architectural**

Les 4 changements sont des substitutions de chaînes de caractères dans des string literals TypeScript :
- A1 : 1 ligne remplacée dans un `else` branch
- A2 : 1 valeur de dictionnaire remplacée
- A3 : 1 valeur de dictionnaire remplacée
- A4 : 1 ligne ajoutée dans un template literal

Zéro changement de logique. Zéro changement de structure. Zéro changement de type.

**8. Pourquoi ce changement est launch-safe**

- Wording only → impossible de casser la compilation
- TSC ne peut pas détecter de régression (pas de changement de types)
- Tests existants verts sauf 1 (mis à jour dans le même commit)
- Rollback immédiat par `git revert` si runtime dégrade

**9. Comment rollback en cas de mauvais résultat**

```bash
rtk git revert HEAD
rtk git push
```
CI auto-deploy restaure la version précédente en 2-3 minutes. Zéro perte de données, zéro impact SSE/DB/billing.

**10. Pourquoi l'implementation doit être séparée**

La Pre-Compliance est read-only. L'implémentation est un acte irréversible sur un fichier sacré. La séparation garantit que l'utilisateur valide le périmètre exact avant toute modification. C'est le protocole Approbation Explicite.

---

## 3. Final Scope

```
Fichiers modifiés : 2
  - supabase/functions/_shared/signatureBlend.ts  (sacré — 4 wording changes)
  - supabase/functions/_shared/signatureBlend_v29_test.ts  (test — 1 assertion update)

Type de changement : text-only substitution + additive line + test update
Changement logique : NON
Changement de types : NON
Changement SSE / DB / billing / scoring : NON
Changement provider routing : NON
Changement QD architecture : NON
Changement thresholds QD : NON
```

**Runtime behavior expected :**
V1 SCULPTOR produira des reliefs sélectivement concentrés sur les zones réellement faibles, au lieu d'une accentuation volumétrique globale. V2/V3/V4 inchangés. Refinement inchangé.

---

## 4. Current Code Verification

| Target | Texte actuel exact | Localisation | Problème |
|---|---|---|---|
| A1 — QD footer | `'All 4 variants target every weakness. YOUR technique is the differentiator, not the goal.'` | `signatureBlend.ts:1541` — branche `else` (`!isRefinementFocused`) | Interprété comme "applique ta spécialité partout, sur toutes les faiblesses" |
| A2 — SCULPTOR LIGHTING_MATCH | `'Rebuild 3D volume via directional dodge & burn. Key/fill/rim separation. Zero flat zones.'` | `signatureBlend.ts:1331` — `WEAKNESS_VOCABULARY.sculptor.LIGHTING_MATCH` | "Zero flat zones" = absolu global, aucune zone plate n'est tolérée |
| A3 — SCULPTOR VISUAL_POP | `'Amplify volumetric contrast on facial planes. Brow ridge, cheekbone, jawline accentuation.'` | `signatureBlend.ts:1334` — `WEAKNESS_VOCABULARY.sculptor.VISUAL_POP` | "on facial planes" = toutes les zones du visage sans exception |
| A4 — SCULPTOR philosophy | Philosophy se termine par : `${skinTag} ${depthTag}` — aucune instruction de sélectivité spatiale | `signatureBlend.ts:1855-1859` — return de `buildPuristBlend` | Zéro signal "où" ni "combien" — le modèle maximise globalement |

**Test impacté confirmé :**
`signatureBlend_v29_test.ts:46` :
```typescript
assertStringIncludes(directive, 'All 4 variants target every weakness');
```
→ FAILING après A1. Doit être mis à jour.

---

## 5. Proposed Surgical Patch

| Patch | Actuel | Proposé | Raison | Risque |
|---|---|---|---|---|
| **A1** | `'All 4 variants target every weakness. YOUR technique is the differentiator, not the goal.'` | `'Apply with variable intensity: strong on PRIMARY weaknesses, moderate on SECONDARY, minimal on SUPPORT. Preserve areas already scoring well. YOUR technique determines how you fix, not how much you apply everywhere.'` | Remplace la logique "tout cibler" par une hiérarchie d'intensité + préservation spatiale | Très faible — refinement non affecté (gate `isRefinementFocused`) |
| **A2** | `'Rebuild 3D volume via directional dodge & burn. Key/fill/rim separation. Zero flat zones.'` | `'Rebuild 3D volume via directional dodge & burn where depth is lacking. Key/fill/rim separation. Preserve zones already showing good depth.'` | Retire l'absolu "Zero flat zones", ajoute qualification spatiale | Très faible — préserve l'action de rebuilding 3D où nécessaire |
| **A3** | `'Amplify volumetric contrast on facial planes. Brow ridge, cheekbone, jawline accentuation.'` | `'Amplify volumetric contrast on visually flat facial zones. Brow ridge, cheekbone, jawline — only where definition is lacking.'` | Retire "on facial planes" universel, cible "flat zones" uniquement | Très faible — préserve l'identité anatomique SCULPTOR |
| **A4** | Philosophy se termine : `${skinTag} ${depthTag}` | Ajouter APRÈS `${depthTag}` : nouvelle ligne `Selectively applied: strong where weak, minimal where already successful.` | Donne l'autorisation implicite au modèle de doser son intervention | Faible — s'applique aussi en Creative pour V1 (comportement souhaitable) |

---

## 6. A1 — QD Footer Verification

**Localisation confirmée :** `signatureBlend.ts:1537-1542`

```typescript
if (isRefinementFocused) {
    lines.push('FOCUS: Only these targets matter for this surgical refinement pass. Hold all other areas absolutely stable. Safety locks (BIOMETRIC, SCENE, POSE, CLOTHING) remain ABSOLUTE.');
  } else {
    lines.push('All 4 variants target every weakness. YOUR technique is the differentiator, not the goal.');  // ← ligne 1541
  }
```

**A1 s'applique-t-il uniquement à la génération initiale ou aussi au refinement ?**
→ **Génération initiale UNIQUEMENT.** La branche `else` ne fire que quand `isRefinementFocused = false` (= `refinementTargets === undefined`). Le refinement prend le `if` branch (FOCUS directive). A1 ne touche pas au refinement. ✅

**Le wording proposé préserve-t-il la valeur du QD ?**
→ Oui. Le QD continue de lister toutes les faiblesses avec leurs labels PRIMARY/SECONDARY/SUPPORT. La nouvelle phrase les orchestre en intensité variable au lieu de les traiter égaux. ✅

**Risque de confuser le modèle ?**
→ Non. "PRIMARY = strong, SECONDARY = moderate, SUPPORT = minimal" est explicite, pas ambigu. ✅

**Risque d'affaiblir des corrections utiles ?**
→ Non. "Strong on PRIMARY" = autant de puissance que maintenant sur la vraie faiblesse. SECONDARY et SUPPORT sont modérés et minimaux, pas annulés. ✅

**Test impacté :**
`signatureBlend_v29_test.ts:43-47` — assertion doit devenir :
```typescript
// Updated: V20 anti-focus phrase replaced by variable-intensity directive
assertStringIncludes(directive, 'Apply with variable intensity');
assertStringIncludes(directive, 'Preserve areas already scoring well');
assert(!directive.includes('All 4 variants target every weakness'));
```

---

## 7. A2 — SCULPTOR LIGHTING_MATCH Verification

**Localisation confirmée :** `signatureBlend.ts:1331`

```typescript
LIGHTING_MATCH:   'Rebuild 3D volume via directional dodge & burn. Key/fill/rim separation. Zero flat zones.',
```

**Affecte-t-il uniquement SCULPTOR ?**
→ Oui. COLORIST `LIGHTING_MATCH` (ligne 1349) : `'Match scene color temperature. Warm practicals vs cool ambient color separation.'` — inchangé. ✅

**Le wording proposé préserve-t-il l'amélioration de profondeur ?**
→ Oui. "Rebuild 3D volume via directional dodge & burn **where depth is lacking**" — l'action de rebuild est maintenue, conditionnée à l'existence d'un manque. ✅

**Prévient-il la sur-application globale ?**
→ Oui. "Preserve zones already showing good depth" remplace "Zero flat zones". ✅

**Pas d'impact tests.**

---

## 8. A3 — SCULPTOR VISUAL_POP Verification

**Localisation confirmée :** `signatureBlend.ts:1334`

```typescript
VISUAL_POP:       'Amplify volumetric contrast on facial planes. Brow ridge, cheekbone, jawline accentuation.',
```

**Note : VISUAL_POP est SECONDARY pour SCULPTOR** (ligne 1313). Priorité modérée dans le QD. Le problème est que le wording actuel est global ("on facial planes" = toutes les zones).

**Affecte-t-il uniquement SCULPTOR ?**
→ Oui. COLORIST `VISUAL_POP` (ligne 1352) : `'Push chroma-contrast separation at subject edges. Teal shadows against warm skin.'` — inchangé. ✅

**Évite-t-il l'amplification uniforme ?**
→ Oui. "on visually flat facial zones" + "only where definition is lacking" concentre l'action sur les zones réellement manquant de définition. ✅

**Préserve-t-il la signature SCULPTOR ?**
→ Oui. Les landmarks anatomiques (Brow ridge, cheekbone, jawline) sont maintenus. ✅

**Pas d'impact tests.**

---

## 9. A4 — SCULPTOR Philosophy Selectivity Verification

**Localisation confirmée :** `signatureBlend.ts:1855-1859`

```typescript
philosophy: `SCULPTOR: Light and shadow dimension.
${warmthTag} ${tintTag}
${shadowTag} Midtones lifted. Highlights protected.
${sculptTag}
${skinTag} ${depthTag}`,
```

**Point d'insertion exact proposé :**
```typescript
philosophy: `SCULPTOR: Light and shadow dimension.
${warmthTag} ${tintTag}
${shadowTag} Midtones lifted. Highlights protected.
${sculptTag}
${skinTag} ${depthTag}
Selectively applied: strong where weak, minimal where already successful.`,
```

**Affecte-t-il uniquement SCULPTOR ?**
→ Oui. `buildPuristBlend` est la seule fonction qui contient ce bloc. V2 (`buildSculptorBlend`), V3 (`buildEditorialBlend`), V4 (`buildCorrectorBlend`) sont des fonctions séparées, inchangées. ✅

**Risque d'affaiblir V1 en intense mode ?**
→ Faible. "Strong where weak" = si une zone est réellement faible, l'application reste forte. Le `sculptTag` ("Cheekbones lifted, jawline defined, nose contoured.") reste présent et inconditionnnel. ✅

**Conflit avec intense modes ?**
→ Non. `faithfulGoals.v1` dans `technicalDirectives` portent les valeurs numériques élevées (+0.7 EV, etc.). La phrase de philosophy est une directive qualitative. Les deux coexistent sans conflit. ✅

**Doit-on l'appliquer aux autres techniciens dans cette mission ?**
→ Non. Scope limité à SCULPTOR. V3 OPTICIAN (risque secondaire) sera traité séparément après validation runtime V1 si nécessaire. ✅

**Pas d'impact tests.**

---

## 10. What Stays Untouched — Confirmation Explicite

| Système | Statut |
|---|---|
| `faithfulEngine.ts` | ✅ INCHANGÉ |
| `goldenMasterPrompt.ts` | ✅ INCHANGÉ |
| `enhance-image/index.ts` | ✅ INCHANGÉ |
| `aiClient.ts` | ✅ INCHANGÉ |
| `universalMatrix.ts` | ✅ INCHANGÉ |
| `contextualDerivatives.ts` | ✅ INCHANGÉ |
| `scoringConstants.ts` | ✅ INCHANGÉ |
| `types/gemini.ts` | ✅ INCHANGÉ |
| Frontend (`src/`) | ✅ INCHANGÉ |
| SSE payload / format | ✅ INCHANGÉ |
| DB / billing / credits | ✅ INCHANGÉS |
| QD architecture / placement | ✅ INCHANGÉ |
| QD thresholds (≤8.5) | ✅ INCHANGÉ |
| QD support filtering | ✅ INCHANGÉ |
| Refinement path (`isRefinementFocused`) | ✅ INCHANGÉ |
| target_outcomes / P0 Precision Anchor | ✅ INCHANGÉ |
| refinementGoal / secondaryGoals | ✅ INCHANGÉS |
| SMART_RESTORATION_LOCK | ✅ INCHANGÉ |
| BIOMETRIC_FORTRESS | ✅ INCHANGÉ |
| DEPTH_MASKING | ✅ INCHANGÉ |
| M1 Focus Mandates (lignes 2652-2695) | ✅ INCHANGÉS |
| M2-A RuntimeDiag logs (7 blocs) | ✅ INCHANGÉS |
| Makeup mandates (lignes 2606-2627) | ✅ INCHANGÉS |
| Hair mandates (lignes 2628-2650) | ✅ INCHANGÉS |
| V2 COLORIST vocabulary | ✅ INCHANGÉ |
| V3 OPTICIAN vocabulary | ✅ INCHANGÉ |
| V4 RESTORER vocabulary | ✅ INCHANGÉ |
| `sculptTag` (unconditional) | ✅ INCHANGÉ (hors scope cette mission) |
| `proportionalBlending_v30_test.ts` | ✅ INCHANGÉ (tests continuent de passer) |

---

## 11. Regression Risk Matrix

| Scénario | Risque | Mitigation |
|---|---|---|
| V1 devient trop faible sur photo avec structure osseuse RÉELLEMENT mauvaise | Faible | "Strong on PRIMARY weaknesses" + sculptTag restent intacts |
| V1 encore trop fort malgré les changements | Moyen | QD header + philosophy + faithfulGoal intense ne changent pas → nécessiterait A4 renforcé ou conditionnement sculptTag (hors scope actuel) |
| QD perd de la valeur diagnostique | Faible | Les directives PRIMARY/SECONDARY/SUPPORT restent présentes, seule la phrase footer change |
| "minimal on SUPPORT" rend le modèle passif sur les SUPPORT weaknesses | Faible | SUPPORT = capacité limitée du technicien par nature — minimal est correct |
| A1 casse refinement | Zéro | Gate `isRefinementFocused` confirmé par lecture du code |
| A4 affecte V2/V3/V4 | Zéro | `buildPuristBlend` est la seule fonction qui contient ce bloc philosophy |
| V30 `proportionalBlending` tests failure | Zéro | Ces tests vérifient que la phrase N'apparaît PAS dans les accent blocks |
| `signatureBlend_v29_test.ts:46` failure | Confirmé | → Must update test in same implementation |
| Creative mode V1 sur-affaibli | Faible | "Strong where weak" en creative = forte transformation là où l'image est réellement plate |

---

## 12. Test Plan After Implementation

**Step 1 — TypeScript**
```bash
node_modules/.bin/tsc --noEmit
```
→ Zéro erreur requise.

**Step 2 — Tests Deno**
```bash
deno test supabase/functions/_shared/signatureBlend_v29_test.ts --allow-read --allow-net
deno test supabase/functions/_shared/proportionalBlending_v30_test.ts --allow-read --allow-net
deno test supabase/functions/_shared/ --allow-read --allow-net
```
→ Tous verts requis (après mise à jour `signatureBlend_v29_test.ts:46`).

**Step 3 — Grep de confirmation des 4 patches**
```bash
rtk grep "Apply with variable intensity" supabase/functions/_shared/signatureBlend.ts
rtk grep "where depth is lacking" supabase/functions/_shared/signatureBlend.ts
rtk grep "visually flat facial zones" supabase/functions/_shared/signatureBlend.ts
rtk grep "Selectively applied" supabase/functions/_shared/signatureBlend.ts
```
→ 1 occurrence chacun, localisations confirmées.

**Step 4 — Grep de confirmation des absences (régression check)**
```bash
rtk grep "Zero flat zones" supabase/functions/_shared/signatureBlend.ts
rtk grep "All 4 variants target every weakness" supabase/functions/_shared/signatureBlend.ts
```
→ 0 occurrence requise.

**Step 5 — Grep confirmant M2-A logs intouchés**
```bash
rtk grep "RuntimeDiag" supabase/functions/enhance-image/index.ts
```
→ 7 blocs présents.

**Step 6 — Grep confirmant M1 mandates intouchés**
```bash
rtk grep "LIGHT SEPARATION ARCHITECT\|REMBRANDT PORTRAITIST" supabase/functions/enhance-image/index.ts
```
→ Présents à leurs lignes.

**Step 7 — Runtime V1 comparison (après deploy CI)**

Tester une photo portrait en `faithful` / `intense` avec une structure faciale déjà bien définie.

Avant : V1 accentue cheekbones + jawline même si déjà proéminents.
Après : V1 concentre le dodge & burn sur les zones réellement plates.

Vérifier dans les logs Supabase `[Variant 0] [RuntimeDiag] QD:` → qdChars réduit ou stable, techId = SCULPTOR.

**Step 8 — Vérifier V2 COLORIST inchangé**

V2 (Variant 1) doit produire son comportement color-grading habituel, sans changement observable.

---

## 13. Rollback Plan

**Si la génération V1 dégrade (sur-affaiblissement ou comportement inattendu) :**

```bash
rtk git revert HEAD
rtk git push
```

CI auto-deploy restaure la version précédente. Le revert est propre car c'est un commit unique à un seul sujet.

**Délai de rollback :** ~2-3 minutes (CI pipeline).
**Impact data :** Zéro — aucune donnée DB modifiée.
**Impact users en cours :** Zéro — les générations SSE en flight ne sont pas affectées par un revert.

---

## 14. Implementation Readiness

**READY** — sous réserve de la mise à jour de `signatureBlend_v29_test.ts:46` dans le même commit.

**Scope final confirmé :**
```
1. supabase/functions/_shared/signatureBlend.ts
   - A1 : ligne 1541 — remplacer la phrase QD footer (else branch)
   - A2 : ligne 1331 — remplacer SCULPTOR LIGHTING_MATCH value
   - A3 : ligne 1334 — remplacer SCULPTOR VISUAL_POP value
   - A4 : ligne 1859 — ajouter ligne après ${depthTag} dans philosophy SCULPTOR

2. supabase/functions/_shared/signatureBlend_v29_test.ts
   - Ligne 46 : mettre à jour l'assertion pour matcher le nouveau wording A1
```

**Ce qui NE sera PAS fait dans cette implémentation :**
- sculptTag conditionnel
- faithfulGoal intense conditionnel
- V3 OPTICIAN vocabulary changes
- QD threshold changes
- Tout autre système listé en section 10

---

## 15. Mission Status

```
MISSION STATUS

Strategic Derogation: Completed ✅
Pre-Compliance: Completed ✅
Implementation: Not started
Commit: Not started
Waiting for user GO
```
