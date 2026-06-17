# MASTER AUDIT — Intelligent Technician Logic Restoration

**Date :** 2026-06-16
**Mode :** READ-ONLY — aucun code modifié
**Scope :** Spatial intelligence, priority vs exclusivity, technician over-application, QD/Focus Mandate/Fusion Bridge dilution

---

## 1. Executive Verdict

**La logique intelligente des techniciens n'a pas été supprimée — elle a été enterrée sous un empilement de directives globales non qualifiées.** Aucune couche récente ne dit explicitement "applique partout" — mais aucune ne dit "n'applique que là où c'est nécessaire". Le résultat est le même.

**Cause primaire identifiée :** Trois couches distinctes poussent dans la même direction globale sans contra-poids spatial :
1. **QD étage 2.5** (physique, priorité maximale) — 7 directives globales incluant "Zero flat zones" et "Amplify volumetric contrast on **all** facial planes"
2. **Philosophy SCULPTOR** — `sculptTag` hardcodé : "Cheekbones lifted, jawline defined, nose contoured." — **inconditionnellement**, indépendamment des scores
3. **faithfulGoal intense (dating/party)** — "+0.7 EV dodge on jawline + cheekbone ridges. 3-stop shadow crush. Highlight/shadow ratio 5:1"

**La pression cumulée** de ces trois couches, sans aucun langage de sélectivité spatiale, conduit le modèle à interpréter "priorité" comme "intensité globale maximale".

---

## 2. What The User Is Actually Trying To Preserve

Le produit GUG doit fonctionner comme un retoucheur professionnel expert :
- Il lit l'image entière
- Il **décide** ce qui mérite une intervention forte, modérée, légère, ou nulle
- Il applique sa spécialité avec **intensité variable** selon ce qu'il voit
- Il ne touche pas ce qui est déjà réussi
- Sa spécialité définit **comment** il travaille, pas **où** ni **combien**

**Priorité ≠ exclusivité. Spécialité ≠ sur-application. Amélioration globale ≠ intensité uniforme.**

---

## 3. Current Suspected Failure Mode

**Mode d'échec confirmé par le code :** Accumulation directive sans modulation spatiale.

Pour V1 SCULPTOR sur une photo téléphone typique (scores 5.5-7.5) :

| Couche | Position | Ce que ça dit |
|---|---|---|
| QD étage 2.5 (physique) | Priorité maximale | "Rebuild 3D volume. **Zero flat zones.** Amplify volumetric contrast on **all** facial planes. Brow ridge, cheekbone, jawline accentuation." |
| QD footer | Toujours présent (initial gen) | "**All** 4 variants target **every** weakness. YOUR technique is the differentiator, not the goal." |
| Philosophy SCULPTOR | ZONE_SYSTEM | "**Cheekbones lifted, jawline defined, nose contoured.**" — inconditionnellement |
| faithfulGoal intense | technicalDirectives | "+0.7 EV dodge jawline + cheekbones. 3-stop shadow crush. 5:1 ratio" |

**Le modèle suit parfaitement ces instructions** — c'est le problème. Il lit "Zero flat zones" + "all facial planes" + "cheekbones lifted" + "+0.7 EV" et applique chaque directive globalement. Résultat : un Dodge & Burn dramatique sur tout le visage, y compris les zones déjà satisfaisantes.

---

## 4. What Is Likely Still Working and Must Be Preserved

| Composant | Statut | Rôle |
|---|---|---|
| BIOMETRIC_FORTRESS (faithfulEngine) | ✅ Fonctionnel | Protège la structure osseuse (SACRED) |
| CLOTHING_LOCK + DEPTH_MASKING | ✅ Fonctionnel | Protège les vêtements et l'arrière-plan de la couleur globale |
| coherentPrompt spatial (Gemini) | ✅ Fonctionnel | Diagnostic spatialement précis ("harsh nose shadow", "oily T-zone") |
| SMART_RESTORATION_LOCK | ✅ Fonctionnel | DEBLUR/PRESERVE conditionnel |
| Negative prompts technicien | ✅ Fonctionnel | Prévient certaines sur-applications stylistiques |
| Derivative differentiation (faithfulGoal) | ✅ Fonctionnel | Différenciation par use case (LinkedIn ≠ party) |
| M1 Focus Mandates (M1) | ✅ Fonctionnel | Background / Full Image boss-level |
| P0 Precision Anchor (refinement) | ✅ Fonctionnel | Ancrage chiffré pour le refinement |
| QD en mode refinement (V29 gate) | ✅ Fonctionnel | Cible les top-3 uniquement en refinement |
| VARIANT_TECHNICIAN_MAP | ✅ Correct | Mapping 0→sculptor, 1→colorist, 2→optician, 3→restorer |

**Ces éléments ne doivent PAS être touchés.**

---

## 5. Where Intelligent Technician Logic May Have Been Diluted

**Preuve par le code :**

### 5.1 — Le `sculptTag` est inconditionnellement global

```typescript
// signatureBlend.ts ligne 1848
const sculptTag = isHumanCategory
  ? 'Cheekbones lifted, jawline defined, nose contoured.'  // ← TOUJOURS, score 3.0 ou 9.5
  : 'Edges defined, surfaces polished, materials respected.';
```

Cette ligne existait avant V20. **Ce n'est pas une régression récente** — c'est une fragilité latente qui est amplifiée par les couches ajoutées après.

### 5.2 — QD WEAKNESS_VOCABULARY pour SCULPTOR : langage global

```typescript
// signatureBlend.ts lignes 1331-1346
LIGHTING_MATCH: 'Rebuild 3D volume via directional dodge & burn. Key/fill/rim separation. Zero flat zones.'
VISUAL_POP:     'Amplify volumetric contrast on facial planes. Brow ridge, cheekbone, jawline accentuation.'
```

"**Zero flat zones**" = instruction globale absolue. Pas de zone acceptable.
"**Amplify volumetric contrast on facial planes**" = toutes les zones du visage.

### 5.3 — QD footer ajoute une pression globale contradictoire

```typescript
// signatureBlend.ts ligne 1541
lines.push('All 4 variants target every weakness. YOUR technique is the differentiator, not the goal.');
```

Cette phrase **a été conçue** pour signifier "ta spécialité définit comment tu travailles, pas quoi" — mais le modèle l'interprète comme "applique ta spécialité (volume/relief) à tout". L'intention est correcte, le wording est ambigu.

### 5.4 — faithfulGoal intense : valeurs non conditionnées

```typescript
// signatureBlend.ts ligne 987 (photography/dating intense)
v1: 'Accentuate angular geometry — +0.7 EV dodge on jawline + cheekbone ridges. 3-stop shadow crush on orbital sockets and sub-mandibular zone. Highlight/shadow ratio 5:1 for dramatic bone-sculpted harshness.'
```

Ces chiffres (+0.7 EV, 3-stop crush, 5:1 ratio) sont appliqués **qu'il y ait besoin ou non**. Pour une photo dont la structure faciale score 8.5/10, ces valeurs vont sur-accentuer ce qui est déjà bon.

---

## 6. Priority vs Exclusivity Audit

**Question clé : A-t-on remplacé une hiérarchie d'intervention par une logique exclusive ?**

**Réponse : Probable mais pas intentionnel.**

Avant V20 (sans QD) : La philosophy SCULPTOR seule → 4-5 lignes → le modèle pouvait les interpréter sélectivement (pas de cumul directif).

Après V20 (avec QD) : QD (7 lignes) + philosophy (4-5 lignes) + faithfulGoal (1-2 lignes) = **12-14 directives** toutes dans la même direction, sans aucun "mais seulement là où c'est nécessaire".

**Le QD a introduit une logique de type "fixer tout" (all weaknesses, all planes, zero flat zones) qui, placée au physics layer (priorité maximale), donne le ton à tout ce qui suit.**

La hiérarchie PRIMARY/SECONDARY/SUPPORT existe dans le QD, mais elle dit "corriger davantage les primaires, corriger quand même les secondaires" — pas "ne pas toucher les zones déjà bonnes". Ce n'est pas une hiérarchie d'intervention spatiale, c'est une hiérarchie d'intensité relative sur les faiblesses.

---

## 7. Spatial Selectivity / Variable Intensity Audit

**Résultat : Absent de toutes les couches pour la génération initiale.**

| Recherche | Trouvé ? | Dans quelle couche |
|---|---|---|
| "apply only where needed" | ❌ Non | Nulle part |
| "preserve already satisfactory" | ❌ Non | Nulle part |
| "variable intensity based on score" | ❌ Non | Nulle part |
| "do not touch already good zones" | ❌ Non | Nulle part |
| "localized treatment" | ❌ Non | Nulle part |
| Spatial qualifiers QD vocabulary | ❌ Non (global) | Nulle part |

**Exception** (couche RESTORER) : L'`getIntensityModulation` pour `blendType='skin'` contient "Fix ONLY critical skin issues... Philosophy: 'If you can't see the flaw at arm's length, don't fix it'" — mais cela ne s'applique qu'à la V4 RESTORER dans certains contextes, pas aux autres techniciens.

**Ce qui était implicitement intelligent avant V20** : Avec seulement 4-5 lignes de philosophy et un coherentPrompt Gemini spécifique, le modèle pouvait naturellement interpréter "cheekbones lifted" comme une suggestion contextuelle. Avec 14 directives cumulées toutes poussant vers PLUS, il n'a plus de signal lui permettant de moduler.

---

## 8. Technician Over-Application Risk Audit

| Technicien | Risque | Mécanisme | Sévérité |
|---|---|---|---|
| **SCULPTOR (V1)** | ⚠️ **Élevé** | `sculptTag` inconditionnnel + "Zero flat zones" + +0.7 EV/3-stop crush non conditionnels | **PRIMARY — confirmé** |
| **OPTICIAN (V3)** | ⚠️ Moyen | "Maximum micro-contrast in 2-8px band" + "Full deconvolution" dans EXCELLENCE et WEAKNESS_VOCABULARY intense | Secondaire |
| **RESTORER (V4)** | ⚠️ Faible | Frequency separation appliquée globalement mais avec CAP 40% et formulation plus conditionnelle | Faible |
| **COLORIST (V2)** | ✅ Acceptable | Color grading = transformation chromatique globale par nature (intentionnel et attendu) | Acceptable |

**Cas emblématique confirmé V1 SCULPTOR :** "Cheekbones lifted, jawline defined, nose contoured." + "Zero flat zones" + "Amplify volumetric contrast on all facial planes" + "+0.7 EV on jawline/cheekbones" = sur-accentuation globale des reliefs, même sur une structure osseuse déjà bien définie.

---

## 9. Sacred File Risk Map

| Fichier | Statut | Couches concernées | Risque si touché |
|---|---|---|---|
| `_shared/signatureBlend.ts` | 🔴 SACRED | QD vocabulary, QD footer, philosophy sculptTag, faithfulGoal | **Requires Strategic Derogation** |
| `_shared/faithfulEngine.ts` | 🔴 SACRED | ZONE_SYSTEM injection, étage 2.5 placement | **Requires Strategic Derogation** |
| `_shared/goldenMasterPrompt.ts` | 🔴 SACRED | coherentPrompt generation | **Requires Strategic Derogation** |
| `supabase/functions/enhance-image/index.ts` | 🟡 Modifiable | Logging, M1 mandates | Faible si additif seulement |

**Note :** Plan A cible uniquement `signatureBlend.ts` (1 sacred file). Plan B cible `signatureBlend.ts` + `faithfulEngine.ts` (2 sacred files). Plan C = tous.

---

## 10. 30 TO 3 — Intelligent Technician Logic Restoration

**30 pistes simulées :**

```
1.  Ajouter "apply only where needed" au sculptTag
2.  Remplacer QD footer "all 4 variants target every weakness" par langage variable-intensity
3.  Ajouter qualificatif spatial à SCULPTOR LIGHTING_MATCH ("where flat" au lieu de "zero flat zones")
4.  Ajouter qualificatif spatial à SCULPTOR VISUAL_POP ("on weak facial planes" au lieu de "on facial planes")
5.  Gater QD entièrement sur refinement uniquement
6.  Lever threshold QD de ≤8.5 à ≤6.5 (REPAIR+PRIORITIZE seulement)
7.  Supprimer lignes SUPPORT du QD (ne garder que PRIMARY+SECONDARY)
8.  Conditionner sculptTag au score osteological (<7.0 = appliquer, ≥7.0 = préserver)
9.  Ajouter "preserve zones already scoring above 7.5" à philosophy SCULPTOR
10. Ajouter "variable intensity block" au QD (fort sur PRIMARY, modéré sur SECONDARY, minimal sur SUPPORT)
11. Déplacer QD de étage 2.5 vers après ZONE_SYSTEM (priorité plus basse)
12. Conditionner faithfulGoal intense (0.7 EV, 3-stop) au score LIGHTING_MATCH réel
13. Ajouter bloc "ZONES ALREADY SATISFACTORY — PRESERVE" après ZONE_SYSTEM
14. Remplacer "Zero flat zones" par "Restore depth to visually flat zones while preserving depth-rich areas"
15. Ajouter "Do not intensify already-defined features" à SCULPTOR technicalDirectives
16. Ajouter un "SPATIAL_INTELLIGENCE_MANDATE" global dans faithfulEngine (section 4.5)
17. Réduire prompt total via compression pour laisser plus de liberté interprétative
18. Ajouter intensity modulation SCULPTOR (comme RESTORER a getIntensityModulation)
19. Remplacer "Amplify volumetric contrast on facial planes" par "Rebuild volumetric contrast on low-depth zones"
20. Ajouter sentence contextuelle au QD header ("Apply with spatial awareness — your technique adapts to what you see")
21. Gater faithfulGoal intense derrière présence de weakness PRIMARY réelle
22. Ajouter "SELECTIVE APPLICATION RULE" au SCULPTOR blendPurist return
23. Intégrer spatial intelligence directement dans coherentPrompt instructions (goldenMasterPrompt)
24. Créer un SCULPTOR_SELECTIVE mode (vs SCULPTOR_GLOBAL actuel) basé sur score osteological
25. Ajouter per-criterion "if score > X, preserve this area" dans QD output
26. Compresser tout le stack via semantic compression pour réduire signal redundancy
27. Rebalancer proportion ZONE_SYSTEM vs QD via placement (QD moins dominant)
28. Supprimer QD pour initial gen, restaurer coherentPrompt comme seul signal diagnostic
29. Ajouter "graduated application" dans SCULPTOR philosophy (fort=sous 6.5, modéré=6.5-8.0, nul=au-dessus)
30. Rollback complet de QD + restaurer architecture V19
```

---

### Plan A — Surgical Intelligence Restoration ⭐ RECOMMANDÉ

**Objectif :** Restaurer "quoi / où / combien" par 3 changements minimaux dans `signatureBlend.ts` uniquement.

**Changements :**

**A1 — QD footer : remplacer la phrase globale par une phrase de sélectivité variable**

Actuel (ligne 1541) :
```
All 4 variants target every weakness. YOUR technique is the differentiator, not the goal.
```
Nouveau :
```
Apply with variable intensity: strong on PRIMARY weaknesses, moderate on SECONDARY, minimal on SUPPORT. Preserve areas already scoring well. YOUR technique determines how you fix, not how much you apply everywhere.
```

**A2 — QD vocabulary SCULPTOR : retirer les qualificatifs globaux absolus**

`LIGHTING_MATCH` : "Rebuild 3D volume via directional dodge & burn where depth is lacking. Key/fill/rim separation. Preserve zones already showing good depth."

`VISUAL_POP` : "Amplify volumetric contrast on visually flat facial zones. Brow ridge, cheekbone, jawline — only where definition is lacking."

**A3 — SCULPTOR philosophy : ajouter une ligne de sélectivité finale**

Après `${depthTag}` (ligne 1859), ajouter :
```
Selectively applied: strong where weak, minimal where already successful.
```

**Scope :** `signatureBlend.ts` uniquement. 3 micro-modifications textuelles. Zéro logique modifiée.
**Sacred risk :** `signatureBlend.ts` → **Requires Strategic Derogation**
**Launch safety :** Élevée (wording, pas de logique)
**Testabilité :** Haute (1 génération suffit pour voir la différence)
**Regression risk :** Très faible (additif pour A3, substitution textuelle pour A1/A2)

---

### Plan B — Prompt Weight / QD Position Rebalance

**Objectif :** Conserver le même vocabulary QD mais le repositionner ou le filtrer pour réduire son emprise.

**Changements :**

**B1 — Lever threshold QD de ≤8.5 à ≤7.0 pour la génération initiale** (signatureBlend.ts)
→ Réduit le nombre de weaknesses de 10-16 à 3-6 pour une photo typique.

**B2 — Filtrer QD à PRIMARY+SECONDARY uniquement pour initial gen** (signatureBlend.ts)
→ Supprime les lignes SUPPORT qui amplifient la pression globale.

**B3 — Déplacer QD de étage 2.5 (physics) à après ZONE_SYSTEM** (faithfulEngine.ts)
→ QD devient signal de guidance, pas commandement physique.

**Scope :** `signatureBlend.ts` + `faithfulEngine.ts` (2 sacred files)
**Sacred risk :** 2 fichiers sacrés → **Requires 2 Strategic Derogations**
**Launch safety :** Moyenne (changement de priorité peut avoir effets de bord imprévus)
**Testabilité :** Moyenne (effet difficile à isoler visuellement de A)
**Regression risk :** Moyen (position dans le prompt a des effets non-linéaires sur Gemini)

---

### Plan C — Broader Technician Architecture Recovery

**Objectif :** Correction profonde — réintroduire une logique de sélectivité spatiale explicite dans chaque technicien.

**Changements :**

**C1 — Conditionner sculptTag au score osteological** (signatureBlend.ts)
→ Si `osteological > 7.5` : "Preserve existing bone geometry definition." sinon "Cheekbones lifted, jawline defined, nose contoured."

**C2 — Conditionner faithfulGoal intense au weakness niveau** (signatureBlend.ts)
→ Si `lighting_match > 7.0` : fallback vers faithfulGoal balanced. Si < 6.0 → valeurs intensives.

**C3 — Ajouter SPATIAL_INTELLIGENCE_MANDATE dans faithfulEngine** (faithfulEngine.ts)
→ Section 4.5 entre LIGHTING_LOGIC et ZONE_SYSTEM : "Apply all directives with spatial awareness. Zone-specific intervention only. Do not apply correction to areas already performing above threshold."

**C4 — Enrichir coherentPrompt avec instruction de sélectivité** (goldenMasterPrompt.ts)
→ "Note which zones are already successful and should not be intensified."

**Scope :** `signatureBlend.ts` + `faithfulEngine.ts` + `goldenMasterPrompt.ts` (3 sacred files)
**Sacred risk :** 3 fichiers sacrés → **Requires 3 Strategic Derogations**
**Launch safety :** Faible (trop de changements simultanés, effet imprévisible)
**Testabilité :** Difficile (plusieurs variables changent en même temps)
**Regression risk :** Élevé

---

## 11. Recommended Plan

**→ Plan A — Surgical Intelligence Restoration**

**Pourquoi Plan A uniquement :**

1. La cause primaire confirmée par code est textuelle, pas logique. Les directives sont globales car leur wording est global — pas parce que la structure est défectueuse.
2. Les 3 changements A1/A2/A3 s'auto-renforcent : A1 (QD footer) donne le ton, A2 (vocabulary) retire les absolus globaux, A3 (philosophy) confirme la sélectivité.
3. Fichier unique → une dérogation Sacred, Pre-Compliance ciblée.
4. Testable en 1 génération avant/après.
5. La `buildPuristBlend` (V1 SCULPTOR) est la variante sur-reportée → Plan A la cible directement.

**Pourquoi pas Plan B :** Le repositionnement de QD dans faithfulEngine peut avoir des effets de bord non-linéaires. La position étage 2.5 a été établie intentionnellement (V25.0 fix). Le toucher sans données runtime confirme serait imprudent.

**Pourquoi pas Plan C :** Trop large. Masque la cause primaire. Impossible de tester isolément.

---

## 12. What Must NOT Be Reverted

| Élément | Pourquoi |
|---|---|
| QD architecture globale (V20.0) | Toujours utile en refinement (V29 gate). Problème = initial gen uniquement. |
| QD étage 2.5 position (V25.0) | Fix intentionnel pour priorité en faithful mode. Ne pas déplacer sans preuves. |
| DEPTH_MASKING + FACE_CONTRAST_PROTECTION | Protège correctement la couleur et le contraste de fond |
| BIOMETRIC_FORTRESS | Protection structure osseuse — intact |
| SMART_RESTORATION_LOCK | Déblur conditionnel — intact |
| coherentPrompt spatial (goldenMasterPrompt) | Diagnostic Gemini spatial — intact |
| M1 Focus Mandates | Background/Full Image boss-level — intact |
| P0 Precision Anchor | Refinement precision — intact |
| Negative prompts SCULPTOR | Anti-color grading — intact |
| V29 QD gate en refinement | `refinementTargets` gating — intact |

---

## 13. What Likely Needs to Be Restored

**Par ordre d'impact :**

**P0 — Ajouter "variable intensity" et "preserve satisfactory zones" au QD footer** (ligne 1541 signatureBlend.ts)
→ C'est le signal le plus lu par le modèle (dernière ligne du QD). Retirer "ALL 4 variants target EVERY weakness" comme instruction globale.

**P1 — Retirer "Zero flat zones" du SCULPTOR LIGHTING_MATCH vocabulary** (ligne 1331)
→ "Zero" est un absolu. Il force une intervention sur TOUTES les zones plates, même celles déjà acceptables.

**P2 — Retirer "on facial planes" universel du SCULPTOR VISUAL_POP vocabulary** (ligne 1334)
→ Changer en zones visiblement faibles uniquement.

**P3 — Ajouter "Selectively applied" à la SCULPTOR philosophy** (ligne 1859 buildPuristBlend return)
→ Donne au modèle l'autorisation implicite d'interpréter les directives avec dosage.

---

## 14. Pre-Compliance Preview

**Périmètre de la prochaine étape si GO :**

```
Fichier : supabase/functions/_shared/signatureBlend.ts
Type    : Substitution textuelle — 3 micro-changements, 0 logique modifiée
```

| Loc | Action | Ligne approx. |
|---|---|---|
| `WEAKNESS_VOCABULARY.sculptor.LIGHTING_MATCH` | Replace "Zero flat zones" → "Preserve depth-rich zones." | 1331 |
| `WEAKNESS_VOCABULARY.sculptor.VISUAL_POP` | Replace "on facial planes" → "on visually flat facial zones" | 1334 |
| `buildQuantumDirective` footer (non-refinement) | Replace "All 4 variants target every weakness..." → variable-intensity + preserve phrase | 1541 |
| `buildPuristBlend` philosophy return | Append "Selectively applied: strong where weak, minimal where already successful." | 1859 |

**Validation post-impl :**
1. TSC noEmit → 0 erreurs
2. `deno test supabase/functions/_shared/` → tests existants verts
3. Grep confirmant les 4 changements
4. Génération runtime V1 → observer si l'accentuation reste localisée aux vraies zones faibles

**Sacred file : oui (signatureBlend.ts) → Strategic Derogation requise avant Pre-Compliance.**

---

## 15. Mission Status

```
MISSION STATUS

Master Audit — Intelligent Technician Logic Restoration : Completed ✅
30→3                                                      : Completed ✅
Plan recommandé                                           : Plan A — Surgical Intelligence Restoration
Fichier ciblé                                             : signatureBlend.ts (Sacred → Derogation requise)
Sacred file risk                                          : 1 fichier (signatureBlend.ts)
Pre-Compliance                                            : Not started
Implementation                                            : Not started
Waiting for user validation
```
