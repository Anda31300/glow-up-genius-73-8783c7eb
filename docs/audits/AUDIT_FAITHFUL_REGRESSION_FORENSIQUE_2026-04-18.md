# AUDIT FORENSIQUE : RÉGRESSION MODE FAITHFUL POST-SPRINT v27-v28

**Date :** 2026-04-18
**Auteur :** Claude Opus 4.6 (Lead Architect)
**Scope :** Régression qualité mode Faithful signalée par l'utilisateur après les sessions d'audit/résolution du 16-17 avril 2026
**Méthodologie :** 4 agents forensiques parallèles, 955 lignes de diff analysées, 10 commits tracés, 6 audits croisés
**Conformité :** MASTER_MISSION_PROTOCOL.md v16.5 — Phase 1 + Phase 1.5

---

## TABLE DES MATIÈRES

1. [AXE A — Pipeline Faithful Prompt : Vocabulaire Technique](#axe-a)
2. [AXE B — Descriptions SSE (Cartes Variants UI)](#axe-b)
3. [AXE C — Pont Analyse Gemini ↔ Technicien (Combis)](#axe-c)
4. [AXE D — Positionnement Quantum Directive (Étage 2.5)](#axe-d)
5. [AXE E — Green Build (Erreurs TypeScript)](#axe-e)
6. [AXE F — Intégrité faithfulGoals (48 Mandats)](#axe-f)
7. [Synthèse Globale — Scorecard](#synthese)
8. [Plan 30 TO 3](#plan-30-to-3)
9. [Matrice Pareto](#matrice-pareto)

---

<a id="axe-a"></a>
## AXE A — Pipeline Faithful Prompt : Vocabulaire Technique

### Score : 5/10 🟠 INSUFFISANT

### Inventaire Factuel

| Élément | État avant v28.1b | État actuel (HEAD) | Fichier:Ligne | Verdict |
|---------|--------------------|--------------------|---------------|---------|
| TRACE tier (<15%) vocab | ZÉRO texte | ZÉRO texte | faithfulEngine.ts:1258 | ✅ Correct |
| ACCENT tier (15-30%) vocab | CCT condensé (`5200K subtle shift`) | **ZÉRO texte** | faithfulEngine.ts:1258 | 🔴 SUR-CORRECTION |
| ACCENT physics context | CCT condensé | **ZÉRO texte** | contextualDerivatives.ts:3369 | 🔴 SUR-CORRECTION |
| ACCENT creative vocab | 2 keywords condensés | **ZÉRO texte** | derivativeBlender.ts:389 | 🔴 SUR-CORRECTION |
| SIGNIFICANT tier (30-55%) | Mandat standard | Mandat standard | faithfulEngine.ts:1266 | ✅ Correct |
| DOMINANT tier (>55%) | Mandat + header ⚡ | Mandat + header ⚡ | faithfulEngine.ts:1264 | ✅ Correct |
| Single derivative (100%) | Mandat complet | Mandat complet | faithfulEngine.ts:1278-1286 | ✅ Correct |

### Analyse Critique

**Le commit coupable : `c45b02e` (17 avril, 02:24)**

Le raisonnement documenté dans le commit était :
> "even condensed ACCENT vocab ('cyberpunk 16% subtle accent') contains the derivative NAME which is an extremely powerful style trigger for FLUX/Nano. A single 'cyberpunk' or 'neon' in the prompt overpowers paragraphs of 'fête' text."

**Le diagnostic était partiellement correct :** oui, le NOM du dérivé (ex: "cyberpunk") est un trigger stylistique puissant. Mais la SOLUTION était une sur-correction : supprimer TOUT le vocabulaire, y compris les paramètres physiques (CCT en Kelvin) qui n'ont aucun pouvoir de style-hijacking.

**Avant v28.1b (état v28.0, commit bc0c261) :**
```javascript
// ACCENT tier recevait un CCT condensé SANS le nom du dérivé
if (tier === 'accent') {
  const cctMatch = physics.match(/\d+K/);
  blendParts.push(`${name} (${Math.round(weight)}% — subtle accent): ${cctMatch ? cctMatch[0] + ' subtle shift' : 'minimal modulation'}`);
}
```
**Problème :** le `${name}` contenait le nom du dérivé → style trigger.

**Après v28.1b (état actuel) :**
```javascript
if (tier === 'trace' || tier === 'accent') continue; // TOUT supprimé
```

**La bonne solution aurait été :**
```javascript
if (tier === 'accent') {
  const cctMatch = physics.match(/(\d+K)/);
  if (cctMatch) {
    blendParts.push(`${cctMatch[0]} accent modulation (${Math.round(weight)}%)`);
    // CCT physique SANS nom de dérivé → pas de style trigger
  }
}
```

### Impact Utilisateur Concret

Quand l'utilisateur configure 3 dérivés (ex: LinkedIn 50%, Dating 30%, Vacation 20%) :
- **Avant v28.1b :** Le prompt contenait les specs physiques des 3 dérivés (5600K, 3200K, 5000K)
- **Après v28.1b :** Le dérivé Vacation (20%, ACCENT) perd TOUT son vocabulaire technique. Le prompt ne contient plus que 2 sources de specs physiques au lieu de 3. Le modèle IA reçoit un prompt **appauvri**.

### Cross-Check

- `buildFaithfulDerivativeContext()` (contextualDerivatives.ts:3368-3369) : même gating ACCENT → ZERO
- `blendDerivatives()` (derivativeBlender.ts:388-389) : même gating ACCENT → ZERO
- **3 fichiers touchés simultanément** par la même sur-correction

### Décision Rétrospective

**DISCUTABLE** — Le diagnostic du problème (nom du dérivé = style trigger) était correct. Mais la réponse (supprimer TOUT le vocabulaire) était disproportionnée. Il fallait supprimer le NOM du dérivé tout en gardant les paramètres physiques (CCT, contrast, etc.).

---

<a id="axe-b"></a>
## AXE B — Descriptions SSE (Cartes Variants UI)

### Score : 6/10 🟠 INSUFFISANT

### Inventaire Factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Construction faithfulDescription | `${der} — ${goal}` | enhance-image/index.ts:1857 | ✅ Logique correcte |
| Source du dérivé | `derivatives?.[0]` (ordre arbitraire) | enhance-image/index.ts:1852 | 🟠 BUG : devrait utiliser `derivative` (PRIMARY par poids v28.0) |
| Source du goal | `dzpMeta?.faithfulGoals?.[techKey]` | enhance-image/index.ts:1856 | ✅ Per-technician |
| Fallback sans dérivé | `signatureBlend.subtitle` ("Cinéma", "Clarté HD") | enhance-image/index.ts:1859 | ✅ Correct |
| SSE variant_start | `description: faithfulDescription` | enhance-image/index.ts:1865 | ✅ Connecté |
| SSE variant_complete | `description: faithfulDescription` | enhance-image/index.ts:2804 | ✅ Connecté |

### Analyse Critique

**Le code de construction n'a PAS changé depuis v25.0.** La fonction IIFE à la ligne 1850 est identique dans tous les commits v27-v28. Les cartes variants DEVRAIENT toujours afficher les faithfulGoals avec K, °, etc.

**CEPENDANT, 2 problèmes identifiés :**

**BUG 1 — `derivatives?.[0]` vs `derivative` :**
La ligne 1852 utilise `derivatives?.[0]` (premier élément du tableau, ordre arbitraire côté frontend) au lieu de `derivative` (le PRIMARY par poids, calculé ligne 678-681 depuis v28.0). Pour un blend "LinkedIn 70% + Dating 30%", si Dating est en position [0] du tableau, la carte affiche le goal de Dating au lieu de LinkedIn.

**BUG 2 — Fallback sans dérivé :**
Si `derivatives` est un tableau vide ou undefined (cas sans combis), la description retombe sur `signatureBlend.subtitle` = "Volume & Relief" / "Cinéma" / "Clarté HD" / "Correction Pure" — **aucune unité physique**.

### Impact Utilisateur

- **Avec combis :** L'utilisateur voit probablement ENCORE les unités (K, °) via faithfulGoals, mais potentiellement le mauvais dérivé si l'ordre du tableau est incorrect
- **Sans combis :** L'utilisateur voit "Clarté HD" ou "Correction Pure" — **AUCUNE unité technique visible**
- **Question critique :** L'utilisateur test-t-il avec ou sans combis ? Si sans combis, la régression UI est normale car les subtitles n'ont JAMAIS contenu d'unités

### Décision Rétrospective

**INSUFFISANT** — Le code est fonctionnellement correct pour le cas AVEC dérivés, mais le bug `derivatives[0]` vs `derivative` peut montrer le mauvais dérivé. Sans dérivés, aucune description technique n'est visible.

---

<a id="axe-c"></a>
## AXE C — Pont Analyse Gemini ↔ Technicien (Combis)

### Score : 7/10 🟡 BON

### Inventaire Factuel

| Canal | Ce qu'il transporte | Présent en Faithful ? | Fichier:Ligne | Verdict |
|-------|--------------------|-----------------------|---------------|---------|
| `coherentPrompt` | Diagnostic technique Gemini (analyse de l'image) | ✅ OUI — étage 1 (GEMINI INTENT) | faithfulEngine.ts:1515 | ✅ Fonctionnel |
| `quantumDirective` | Mission corrective par technicien (forces/faiblesses) | ✅ OUI — étage 2.5 | faithfulEngine.ts:1291 | ✅ Fonctionnel |
| `faithfulGoals[techKey]` | Mandat technique per-dérivé, per-technicien | ✅ OUI — HEAD étage 2.5 | faithfulEngine.ts:1262-1263 | ✅ Fonctionnel |
| `recipeDescription` | Description narrative de la recette Gemini | ❌ NON — PURGÉ (v18.9) | enhance-image/index.ts:1530 | ✅ Quarantaine correcte |
| `recipeContext` | Contexte recette pour le prompt | ❌ NON — `''` (vide) | enhance-image/index.ts:1530 | ✅ Quarantaine correcte |

### Analyse Critique

**Le plan Gemini propose :** Injecter `recipeDescription` en TÊTE de la philosophie du technicien.
Format : `[QUANTUM MISSION: ${recipeDescription}] | [EXPERT RETOUCHING: ${techMandate}]`

**DANGER — Quarantaine v18.9/v18.11 :**
La purge de `recipeDescription` en mode Faithful est un **choix architectural délibéré**, documenté dans :
- `enhance-image/index.ts:1530` : `recipeContext: ''` avec commentaire v18.9
- `CLAUDE.md` : "NEVER append text after buildFaithfulPrompt() output except the Fusion Bridge"
- `PROMPT_UNIVERSAL_INSTRUCTIONS.md` : "buildContextPreamble = Creative-only"

**Leçon historique (v18.11) :** L'injection de vocabulaire d'atmosphère/mood dans le prompt Faithful a causé une **régression de score sur TOUS les variants**. Les mots d'ambiance ("warm golden hour", "moody cinema") font dévier le modèle IA de la précision technique.

**CEPENDANT, l'intention de Gemini est légitime :** connecter l'analyse IA (ce que Gemini détecte sur la photo) aux mandats techniques du technicien. Cette connexion existe DÉJÀ via 3 canaux (coherentPrompt, quantumDirective, faithfulGoals), mais le diagnostic spécifique de chaque recette (ex: "dominante jaune détectée, peau sous-exposée") ne circule PAS directement.

**Voie sûre proposée :** Enrichir le `quantumDirective` avec le diagnostic spécifique de la recette (`currentRecipe.description` résumé en termes techniques purs) au lieu de l'injecter brut. Cela respecte la quarantaine tout en transportant l'intelligence de Gemini.

### Décision Rétrospective

**BONNE** — La quarantaine v18.9 était une bonne décision. L'enrichissement du quantumDirective est la voie correcte.

---

<a id="axe-d"></a>
## AXE D — Positionnement Quantum Directive (Étage 2.5)

### Score : 9/10 ✅ EXCELLENT

### Inventaire Factuel

| Élément | Fichier:Ligne | État |
|---------|---------------|------|
| Quantum Directive extraction | faithfulEngine.ts:1291 | `signatureBlend.quantumDirective \|\| ''` |
| Étage 2.5 assembly | faithfulEngine.ts:1292 | `[technicianMandate, derivativeContext, quantumDirective]` |
| Ordre dans le prompt | faithfulEngine.ts:1531 | Après PHYSICS (étage 2), avant ZONE_SYSTEM (étage 3) |
| Mandat technicien en HEAD | faithfulEngine.ts:1289 | "mandate is HEAD (per plan: segment de tête)" |

### Analyse Critique

**Le plan Gemini demande :** Déplacer le Quantum Mission de l'étage 3 (Style) vers l'étage 2.5 (Physique).

**C'est DÉJÀ FAIT depuis v25.0+v26.1 (commits 1c92b39, 64a2c70, 5ecfbcd).** L'étage 2.5 contient dans l'ordre :
1. **Mandat technicien** (faithfulGoals[techKey]) — HEAD
2. **Contexte physique** (buildFaithfulDerivativeContext) — MIDDLE
3. **Quantum directive** (quantumDirective) — TAIL

Cet ordre est **optimal** : le technicien lit d'abord son mandat spécifique, puis le contexte physique du dérivé, puis la mission corrective.

### Décision Rétrospective

**EXCELLENTE** — L'architecture d'étage est solide et bien ordonnée. Aucun changement nécessaire.

---

<a id="axe-e"></a>
## AXE E — Green Build (Erreurs TypeScript)

### Score : ❓ À VÉRIFIER

### État Observé

Le fichier `instructions.txt` contient un log de `deno test` avec 4 erreurs :

| Erreur | Fichier:Ligne | Type | Description |
|--------|---------------|------|-------------|
| TS2339 | contextualDerivatives.ts:2831 | `.match()` on never | Branche morte après type narrowing |
| TS2322 | contextualDerivatives.ts:2838 | Type incompatible | `Record<string, string>` vs objet avec numbers |
| TS2304 | derivativeBlender.ts:713 | `MIN_WEIGHT` not found | Variable non définie dans le scope |
| TS2304 | derivativeBlender.ts:715 | `MIN_WEIGHT` not found | Idem |

**NOTE :** Les lignes exactes ont probablement changé depuis ce log. Un `tsc --noEmit` frais sera nécessaire pour confirmer l'état actuel.

**Résultat tsc frontend :** ZERO erreurs (vérifié par `node_modules/.bin/tsc --noEmit` — la commande a retourné un exit code 0).

**Impact :** Si ces erreurs sont dans le scope Deno uniquement, elles bloquent `deno test` et potentiellement le déploiement backend, mais pas la compilation frontend.

### Décision Rétrospective

**INSUFFISANT** — Les erreurs TS doivent être à zéro avant tout déploiement. À vérifier avec `deno check`.

---

<a id="axe-f"></a>
## AXE F — Intégrité faithfulGoals (48 Mandats SOTA)

### Score : 8/10 🟡 BON

### Inventaire Factuel

| Technicien | Unités physiques | Exemples | Verdict |
|------------|-----------------|----------|---------|
| V1 (Sculpteur) | 🟠 PARTIELLEMENT — "spatial frequency", "bone authority" | `jawline spatial frequency`, `clavicle-to-shoulder spatial frequency` | Manque EV/stops |
| V2 (Coloriste) | ✅ COMPLET — K, ° | `CCT 5200K`, `Split tone: cool shadows (240°), warm highlights (45°)` | Conforme |
| V3 (Opticien) | ✅ COMPLET — px, f-stops, diffusion | `Gaussian 0.5px`, `Pro-mist 1/8 strength`, `deconvolution` | Conforme |
| V4 (Restaurateur) | ✅ COMPLET — %, micro-texture | `100% crop`, `pore microstructure`, `Kajiya-Kay` | Conforme |

**Localisation :** signatureBlend.ts:800-1112, fonction `getDerivativeZonePriority()`

### Analyse Critique

48 mandats (12 dérivés × 4 techniciens) sont définis. V2, V3, V4 contiennent des unités physiques conformes au standard SOTA. V1 (Sculpteur) utilise un vocabulaire anatomique correct mais manque de paramètres quantifiables (EV, stops, ratios Dodge&Burn).

**Le plan Gemini a raison sur ce point :** V1 doit être enrichi avec des commandes plus prescriptives pour le modèle IA (ex: "+0.3 EV dodge on mandibular plane", "2-stop shadow lift on zygomatic arch", "highlight/shadow ratio 3:1 for facial volume").

### Décision Rétrospective

**BONNE base, enrichissement V1 justifié.**

---

<a id="synthese"></a>
## SYNTHÈSE GLOBALE — SCORECARD

| Axe | Score | Status | Commentaire Clé |
|-----|-------|--------|-----------------|
| A — Vocab Pipeline | 5/10 | 🟠 | Sur-correction v28.1b : ACCENT tier perd TOUT au lieu de juste le nom du dérivé |
| B — SSE Descriptions | 6/10 | 🟠 | Code intact mais bug `derivatives[0]` vs PRIMARY ; sans combis → aucune unité |
| C — Pont Combis | 7/10 | 🟡 | 3 canaux fonctionnels, recipeDescription purgée par design (correct), enrichissement possible |
| D — Étage 2.5 | 9/10 | ✅ | Déjà résolu v25.0+v26.1, architecture solide |
| E — Green Build | ?/10 | ❓ | 4 erreurs Deno signalées, 0 erreur tsc frontend — à confirmer |
| F — faithfulGoals | 8/10 | 🟡 | V2-V4 conformes, V1 à enrichir avec EV/stops |
| **MOYENNE PONDÉRÉE** | **6.5/10** | 🟠 | **Axe A est le point critique — sur-correction mesurable** |

### Comparaison avec audits précédents

- AUDIT_PROPORTIONAL_BLENDING_V28 (17 avril) : 7.3→9.3/10 (+2.0) — **ne mesurait que le gating, pas son impact qualitatif**
- AUDIT_FAITHFUL_DERIVATIVE_FUSION_V27 (16 avril) : 7.6/10 — identifiait le manque de per-technician mandate (résolu v26.1)
- **CET AUDIT** : Identifie que le fix v28.1b a sur-corrigé, créant un nouveau gap qualitatif

---

<a id="plan-30-to-3"></a>
## PLAN 30 TO 3

### Simulation de 30 plans → 3 meilleurs retenus

```
+══════════════════════════════════════════════════════════════════════+
║ 🏆 PLAN A (RECOMMANDÉ) : Restauration Chirurgicale ACCENT          ║
║                                                                      ║
║   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10           ║
║                                                                      ║
║   QUOI :                                                             ║
║   1. Restaurer ACCENT tier avec CCT physique SANS nom de dérivé     ║
║      → 3 fichiers : faithfulEngine.ts, contextualDerivatives.ts,    ║
║        derivativeBlender.ts                                          ║
║   2. Fixer bug SSE : derivatives[0] → derivative (PRIMARY)          ║
║      → 1 fichier : enhance-image/index.ts:1852                      ║
║   3. Enrichir V1 Sculpteur faithfulGoals avec EV/stops              ║
║      → 1 fichier : signatureBlend.ts                                 ║
║   4. Fixer erreurs TS Deno (si confirmées)                           ║
║      → contextualDerivatives.ts + derivativeBlender.ts               ║
║   5. Enrichir SSE description pour inclure recette technique         ║
║      → enhance-image/index.ts (format: "Der — Goal: RecipeDiag")   ║
║                                                                      ║
║   POURQUOI : Corrige la sur-correction sans ré-introduire le        ║
║   problème de style-trigger. Les paramètres physiques (5200K,        ║
║   240°) n'ont AUCUN pouvoir de hijacking stylistique contrairement  ║
║   au nom du dérivé ("cyberpunk"). Approche chirurgicale minimale.   ║
║                                                                      ║
║   FICHIERS : signatureBlend.ts, faithfulEngine.ts,                   ║
║   contextualDerivatives.ts, derivativeBlender.ts,                    ║
║   enhance-image/index.ts                                             ║
║                                                                      ║
║   RISQUES : Faibles — on ne touche PAS aux engines, on restaure     ║
║   un comportement qui fonctionnait 12h plus tôt (v28.0). La seule   ║
║   différence : on supprime le nom du dérivé du CCT condensé.        ║
║                                                                      ║
║   QUARANTAINE v18.11 : RESPECTÉE — aucune injection de              ║
║   recipeDescription dans le prompt faithful.                         ║
+══════════════════════════════════════════════════════════════════════+

+══════════════════════════════════════════════════════════════════════+
║ PLAN B : Revert complet vers v18.1 (pre-audit)                      ║
║                                                                      ║
║   Impact: 7/10 | Faisabilité: 6/10 | Effort/Valeur: 4/10           ║
║                                                                      ║
║   QUOI : git revert de tous les commits v27.0→v28.1d                ║
║                                                                      ║
║   POURQUOI PAS : Perd TOUS les gains des 2 jours d'audit :          ║
║   - Weight-tier architecture (v28.0) → PERDU                        ║
║   - Per-technician mandate étage 2.5 (v26.1) → PERDU                ║
║   - Focus mandate system (v27.1) → PERDU                            ║
║   - Proportional thermal routing (v27.2) → PERDU                    ║
║   - Refinement dual injection (v28.1) → PERDU                       ║
║   - Hierarchical 60/20/20 corrective (v28.1) → PERDU               ║
║   955 lignes de travail utile jetées pour corriger 6 lignes.        ║
║                                                                      ║
║   RISQUES : ÉLEVÉS — régression massive, perte de 10+ features      ║
+══════════════════════════════════════════════════════════════════════+

+══════════════════════════════════════════════════════════════════════+
║ PLAN C : Injection recipeDescription (plan Gemini tel quel)          ║
║                                                                      ║
║   Impact: 6/10 | Faisabilité: 4/10 | Effort/Valeur: 3/10           ║
║                                                                      ║
║   QUOI : Appliquer le plan Gemini point par point :                  ║
║   - Injecter recipeDescription en HEAD de la philosophie             ║
║   - Format "[QUANTUM MISSION: ${recipeDesc}] | [EXPERT: ${tech}]"  ║
║   - Modifier SSE avec subtitle + recipeDescription                   ║
║                                                                      ║
║   POURQUOI PAS : Viole la quarantaine v18.11. La recipeDescription  ║
║   contient du vocabulaire créatif (mood, atmosphere, "warm golden    ║
║   hour") qui fait dévier le modèle IA de la précision technique.    ║
║   Leçon historique : cette injection a DÉJÀ causé une régression    ║
║   de score sur TOUS les variants lors du sprint v18.11.             ║
║                                                                      ║
║   RISQUES : CRITIQUES — violation de quarantaine documentée,         ║
║   régression v18.11 probable                                         ║
+══════════════════════════════════════════════════════════════════════+
```

---

<a id="matrice-pareto"></a>
## MATRICE DE PRIORISATION PARETO

### P0 — Urgent (< 2h, impact immédiat)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| P0.1 | Restaurer ACCENT tier : CCT physique SANS nom de dérivé dans faithfulEngine.ts | 15 min | 9/10 | faithfulEngine.ts:1258-1260 |
| P0.2 | Restaurer ACCENT tier : idem dans contextualDerivatives.ts | 15 min | 8/10 | contextualDerivatives.ts:3368-3369 |
| P0.3 | Restaurer ACCENT tier : idem dans derivativeBlender.ts | 15 min | 7/10 | derivativeBlender.ts:388-389 |
| P0.4 | Fix SSE description : `derivatives?.[0]` → `derivative` (PRIMARY) | 5 min | 6/10 | enhance-image/index.ts:1852 |
| P0.5 | Vérifier + fixer erreurs Deno TS | 20 min | 5/10 | contextualDerivatives.ts, derivativeBlender.ts |

### P1 — Sprint suivant (< 4h)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| P1.1 | Enrichir V1 Sculpteur faithfulGoals (12 dérivés) avec EV/stops | 1h | 7/10 | signatureBlend.ts:800-1112 |
| P1.2 | Enrichir SSE description : ajouter diagnostic recette technique | 30 min | 6/10 | enhance-image/index.ts:1850-1860 |

### P2 — Vague future

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| P2.1 | Pont Combis sûr : enrichir quantumDirective avec diagnostic Gemini | 2h | 5/10 | signatureBlend.ts (buildQuantumDirective) |
| P2.2 | Auto-scroll carousel post-refinement | 1h | 4/10 | VariantCarousel.tsx |
| P2.3 | Refinement loader (cercle corail 24 dots) | 1.5h | 4/10 | Frontend composant |

---

## PIED DE PAGE

**Date :** 2026-04-18
**Auditeur :** Claude Opus 4.6 (MASTER_MISSION_PROTOCOL v16.5)
**Mode :** READ-ONLY (Phase 1 forensique terminée, en attente validation Phase 2)
**Prochaine étape :** Validation utilisateur du Plan A → Exécution Phase 3
