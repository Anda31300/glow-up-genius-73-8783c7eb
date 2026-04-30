# AUDIT FORMEL — Multi-Character Group Photo Feature
**Version:** v1.0  
**Date:** 2026-04-29  
**Auteur:** Claude Sonnet 4.6 (Lead Architect mode)  
**Scope:** Ajout de la sélection multi-personnage (max 3) pour photos de groupe avec auto-lock catégorie  
**Mode:** READ-ONLY + Plan d'Exécution  

---

## Méthodologie

- **3 agents Explore parallèles** : Character Selection Frontend / Backend Integration / Category-Focus System
- **Sources consultées** : Upload.tsx, CharacterSelector.tsx, CharactersManager.tsx, useCharacterContext.ts, useEnhancementGeneration.ts, sourceModeFE.ts, enhance-image/index.ts (grep uniquement — god module), faithfulFocusRules.ts, categoryMappings.ts, CategorySelector.tsx, translations/{fr,en}.ts, migrations/
- **Tokens exploration estimés** : ~28k (3 agents × ~9k)
- **Aucun fichier god-module lu en entier** (Token Shield respecté)

---

## Table des Matières

1. [Axe 1 — Character Selection UX (état actuel)](#axe1)
2. [Axe 2 — Category/Focus Auto-Lock](#axe2)
3. [Axe 3 — Backend Single→Multi Migration](#axe3)
4. [Axe 4 — Biometric/Style Injection Strategy](#axe4)
5. [Axe 5 — TypeScript Interface Cascade](#axe5)
6. [Axe 6 — i18n Surface](#axe6)
7. [Axe 7 — DB / RLS / Sécurité](#axe7)
8. [Axe 8 — Faithful Mode & faithfulFocusRules](#axe8)
9. [Axe 9 — Performance / Crédits / Latence](#axe9)
10. [Axe 10 — Cross-checks & Déconnexions](#axe10)
11. [Synthèse Globale — Scorecard](#scorecard)
12. [Plan 30 TO 3](#plan)
13. [Matrice Pareto P0/P1/P2](#pareto)

---

<a name="axe1"></a>
## Axe 1 — Character Selection UX (état actuel)

**Score : 4/10 🟠 — Infrastructure présente, multi-select absent**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| État actif | `selectedCharacterId: string \| null` | Upload.tsx:74 | 🔴 Scalaire unique |
| Sélection handler | `handleCharacterSelect(id, name)` → set unique | Upload.tsx:159-246 | 🔴 Single-select hard |
| Déselection | `setSelectedCharacterId(null)` | Upload.tsx:142, 325 | ⚠️ Pas de toggle multi |
| UI card | `aria-pressed={isSelected}` checkbox-like | CharacterSelector.tsx:260-328 | 🟡 Style réutilisable |
| Séparation unlocked/locked | eligible = `character_lock_enabled && gdpr_consent_given` | CharacterSelector.tsx:105-121 | ✅ Logique solide |
| Prop `selectedId` | Prop unique `string \| undefined` | CharacterSelector.tsx:44-57 | 🔴 Interface à changer |
| Navigation payload | `selectedCharacterId` dans navigate state | Upload.tsx:445 | 🔴 Scalaire à tableau |
| Reset | `setSelectedCharacterId(null)` | Upload.tsx:325 | 🔴 Array.clear() nécessaire |

### Analyse critique

**Ce qui était bien :** Le design single-select était adapté à V1 (lock biométrique sur 1 sujet). La séparation unlocked/locked est une excellente garde.

**Ce qui est insuffisant :** Aucune infrastructure multi-select. Le clic sur une card déclenche immédiatement une requête API (`generate-from-character`) pour charger la photo de référence — ce comportement doit être **re-architecturé** pour le multi-select (pas de requête immédiate, requête groupée à la confirmation).

**Impact utilisateur :** L'utilisateur ne peut pas sélectionner 2 personnages pour une photo de couple. Il doit choisir "Couple/Group" manuellement et perd tout le bénéfice du biométrique multi-personnage.

### Déconnexion identifiée

> `handleCharacterSelect` (Upload.tsx:159-246) appelle immédiatement `generate-from-character` pour charger la photo de référence. En mode multi-select, ce comportement doit être différé à la validation (bouton "Confirmer les personnages").

---

<a name="axe2"></a>
## Axe 2 — Category/Focus Auto-Lock

**Score : 2/10 🔴 — Non implémenté, infrastructure partiellement présente**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Auto-lock catégorie | ❌ Absent | — | 🔴 À créer |
| Catégories actives | `['selfie', 'couple']` uniquement | CategorySelector.tsx:29-31 | ✅ Couple/Group déjà activé |
| isGroupCategory (backend) | `category.includes('couple') \|\| category.includes('group')` | enhance-image/index.ts:2230 | ✅ Existant |
| subCategories couple | 4 options (Full Image, Faces Only, Upper Body, Composition) | fr.ts:681, en.ts:684 | ✅ Infrastructure i18n OK |
| faithfulFocusRules couple | `[0, 3]` = Full Image + Group Composition | faithfulFocusRules.ts:14 | ✅ Règles définies |
| Training auto-catégorie | Hardcode `cat: 'Selfie/Portrait'` | Upload.tsx:254 | ⚠️ Indépendant du feature |
| GROUP_MIN_STRENGTH | `0.42–0.48` (model-aware) | enhance-image/index.ts:2228 | ✅ Déjà en place |
| MULTI-FACE LOCKS (backend) | `MULTI-FACE IDENTITY LOCKS v16.0` | enhance-image/index.ts:1793 | ✅ Déjà en place |

### Analyse critique

**Ce qui était bien :** La catégorie `couple` est déjà active dans le sélecteur. Le backend a déjà `isGroupCategory`, `GROUP_MIN_STRENGTH`, et `MULTI-FACE IDENTITY LOCKS`. L'infrastructure côté génération est quasi-prête.

**Ce qui est insuffisant :** Zéro auto-lock côté frontend. Quand l'utilisateur sélectionne 2+ personnages, rien ne force la catégorie `Couple/Group`. L'utilisateur pourrait choisir `Selfie/Portrait` avec 2 personnages — résultat : biométrique incorrect, strength pas boostée, règles makeup mono-sujet appliquées.

**Impact utilisateur :** Sans auto-lock, le feature est dangereusement inconsistant. L'utilisateur peut créer des configurations contradictoires (2 characters + catégorie solo).

### Point critique : qu'est-ce que "auto-lock" doit forcer exactement?

Quand `selectedCharacterIds.length > 1` :
1. **Catégorie forcée** → `'couple'` (→ backend `Couple/Group`)
2. **SubCatégorie forcée** → index 0 = `'Image complète'` / `'Full Image'` (subCat la plus large)
3. **Focus lock** : les autres subCatégories restent visibles mais grisées (readonly)
4. **Message UX** : "Mode groupe activé — focus limité à Image complète"

---

<a name="axe3"></a>
## Axe 3 — Backend Single→Multi Migration

**Score : 3/10 🔴 — Architecture single-character, migration claire mais non-triviale**

### Inventaire factuel — Data Flow actuel

```
Upload.tsx:445          selectedCharacterId (string | null)
    ↓
sourceModeFE.ts:48-51   buildSourceModePayload() → { characterId?: string }
                        Gate: sourceMode === 'character' UNIQUEMENT
    ↓
useEnhancementGeneration.ts:312-317   requestBodyObj inclut characterId
    ↓
enhance-image/index.ts:532   const bodyCharacterId = body.characterId
    ↓
enhance-image/index.ts:552   loadCharacter(supabaseAdmin, userId, bodyCharacterId)
    ↓
enhance-image/index.ts:568-585   characterLockProfile populé depuis characterRow
    ↓
enhance-image/index.ts:633   biometricLockActive = humanContext.characterLockActive
    ↓
enhance-image/index.ts:1577-1633   Injection CHARACTER LOCK + PERSONA IDENTITY + STYLE
```

### Points de mutation backend

| Point | Actuel | Cible multi | Risque |
|-------|--------|-------------|--------|
| Body param | `characterId: string` | `characterIds: string[]` (max 3) | Backward compat via OR |
| `loadCharacter()` | 1 DB query | 3 DB queries (batch) | Latence +~30ms |
| `characterLockProfile` | Scalaire object | Array of profiles | Cascade sur toutes les variables dérivées |
| `biometricLockActive` | bool (1 character) | bool (any char has lock active) | Logique `some()` |
| `activeCharacterStyleMatrix` | 1 style_matrix | Primary only (index 0) | Décision architecturale |
| CHARACTER LOCK injection | 1 bloc | 1 bloc par character (max 3) | Prompt length +~300 chars/char |
| `personaOverrideActive` | 1 character | Primary character only | Cohérent avec V1 |

### Backward compatibility critique

`sourceModeFE.ts:48-51` — **Gate de sécurité** — doit être mis à jour pour accepter `characterIds[]` sans casser le mode image :
```typescript
// Actuel
if (input.sourceMode === 'character' && input.characterId) {
  return { sourceMode: input.sourceMode, characterId: input.characterId };
}

// Cible
if (input.sourceMode === 'character' && input.characterIds?.length) {
  return { 
    sourceMode: input.sourceMode, 
    characterIds: input.characterIds.slice(0, 3)  // hard cap 3
  };
}
```

**⚠️ Garder `characterId` (singulier) en parallèle pour backward compat** — le backend doit accepter les deux formes.

---

<a name="axe4"></a>
## Axe 4 — Biometric/Style Injection Strategy

**Score : 5/10 🟠 — MULTI-FACE LOCKS existants, CHARACTER LOCK multi-character absent**

### Inventaire factuel

| Mécanisme | Actuel | Fichier:Ligne | Multi-char cible |
|-----------|--------|---------------|-----------------|
| CHARACTER LOCK block | 1 bloc (skin/gender/age) | enhance-image:1577-1597 | 1 bloc par character (max 3) |
| PERSONA IDENTITY block | markers_jsonb du character actif | enhance-image:1605-1613 | Primary character uniquement (V1) |
| PERSONA STYLE MATRIX | style_matrix du character actif | enhance-image:1624-1633 | Primary character uniquement (V1) |
| MULTI-FACE LOCKS v16.0 | Depuis `face_descriptions` (Gemini) | enhance-image:1793-1825 | Complémentaire, non remplacé |
| Reference photos | 1 `referencePhotoUrl` | enhance-image:1591 | 1 URL par character (max 3) |
| isHumanCategoryScope | Inclut 'couple', 'group' | enhance-image:620 | ✅ Déjà OK |

### Problème de fond : association character↔face

Le backend **ne sait pas** quelle face (détectée par Gemini) correspond à quel character sélectionné. Les `face_descriptions` de l'analyse initiale sont indexés par position (face_0, face_1...) mais les characters sont des entités abstraites.

### Stratégie V1 retenue (Plan A)

```
CHARACTER 1 (primary = selectedCharacterIds[0]) :
  → CHARACTER LOCK block complet (skin, gender, age, reference photo, markers)
  → PERSONA STYLE MATRIX (si creative mode)
  → Biometric confidence gate normale (> 0.3)

CHARACTER 2 & 3 (secondary = selectedCharacterIds[1-2]) :
  → CHARACTER LOCK block simplifié (skin, gender, age, reference photo uniquement)
  → Pas de markers_jsonb (trop spécifique pour position inconnue)
  → Pas de style_matrix (évite conflit inter-styles)
  → Biometric gate normale

MULTI-FACE LOCKS v16.0 : inchangés, toujours actifs via face_descriptions
```

Rationale : Injecter skin_tone/gender/age pour chaque character est safe (la contrainte est globale "préserve ces caractéristiques dans la scène"). Injecter markers_jsonb (bigonial width, IPD) pour un visage non-identifié positionnellement serait contre-productif.

---

<a name="axe5"></a>
## Axe 5 — TypeScript Interface Cascade

**Score : 5/10 🟠 — Interfaces bien définies, cascade non triviale**

### Fichiers impactés — Interfaces à modifier

| Interface | Fichier:Ligne | Changement requis |
|-----------|---------------|-------------------|
| `Upload.tsx` state | Upload.tsx:74 | `selectedCharacterId → selectedCharacterIds: string[]` |
| `EnhancementFlowProps` | EnhancementFlow.tsx:79-80 | `characterId → characterIds: string[]` |
| `GenerationContext` | useEnhancementGeneration.ts:120-123 | `characterId?: string → characterIds?: string[]` |
| `buildSourceModePayload` input | sourceModeFE.ts:45-53 | `characterId → characterIds` |
| `buildSourceModePayload` output | sourceModeFE.ts:45-53 | `characterId? → characterIds?: string[]` |
| `CharacterSelector` props | CharacterSelector.tsx:44-57 | `selectedId → selectedIds: string[]`, `onSelect → onToggle` |
| Backend request body type | enhance-image/index.ts:532 | `characterId?: string → characterIds?: string[]` |
| `characterLockProfile` | enhance-image/index.ts:518-529 | Scalaire → `characterLockProfiles: CharacterLockProfile[]` |
| `humanContext` | enhance-image/index.ts:631-640 | `characterLockProfile → characterLockProfiles[]` |
| `activeCharacterStyleMatrix` | enhance-image/index.ts:536 | Restera scalaire (primary seulement) |

### Compatibilité Deno (backend)

Les types backend sont dans le scope Deno — pas de `tsconfig.json` standard. La validation TypeScript est faite via `deno check`. Les interfaces `CharacterLockProfile` existent implicitement (types inline) — il faudra les formaliser si on crée un tableau.

---

<a name="axe6"></a>
## Axe 6 — i18n Surface

**Score : 7/10 🟡 — Infrastructure solide, nouvelles strings minimales**

### Inventaire existant utilisable

| Clé | EN | FR | Fichier |
|-----|----|----|---------|
| `category.categories.couple` | Couple/Group | Couple/Groupe | translations/*:670/667 |
| `category.subCategories.couple` | [4 options] | [4 options] | translations/*:684/681 |
| `characterSelector.*` | Toutes les strings | Toutes traduites | translations/*:278-295 |

### Nouvelles strings nécessaires (6 langues)

| Clé | Usage | EN | FR |
|-----|-------|----|-----|
| `characterSelector.multiSelectHint` | Sous le sélecteur quand >1 | "Select up to 3 characters for a group photo" | "Sélectionnez jusqu'à 3 personnages pour une photo de groupe" |
| `characterSelector.groupAutoLock` | Badge d'auto-lock | "Group mode — category locked to Couple/Group" | "Mode groupe — catégorie verrouillée sur Couple/Groupe" |
| `characterSelector.maxReached` | Quand 3 déjà sélectionnés | "Maximum 3 characters selected" | "3 personnages maximum sélectionnés" |
| `characterSelector.selectedCount` | Badge compteur | "{{count}} character(s) selected" | "{{count}} personnage(s) sélectionné(s)" |

**4 nouvelles clés × 6 langues = 24 strings** — effort minimal.

---

<a name="axe7"></a>
## Axe 7 — DB / RLS / Sécurité

**Score : 8/10 🟡 — Pas de schema change, RLS solide, un risque IDOR à gérer**

### Inventaire

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Schema characters table | ✅ Complet (markers_jsonb, style_matrix, reference_photos) | 20260427_characters_multi_v1.sql | ✅ Pas de migration nécessaire |
| RLS `characters_user_select_own` | SELECT WHERE auth.uid() = user_id | 20260427:95-121 | ✅ Protège par user |
| IDOR risk | characterIds[] vient du frontend | — | ⚠️ À valider côté backend |
| loadCharacter() | Requête `WHERE id = bodyCharacterId AND user_id = authenticatedUserId` | enhance-image/index.ts:552 | ✅ Pattern safe |
| Batch loading | 3 loadCharacter() calls | — | ✅ RLS par user → safe |
| GDPR gate | `gdpr_consent_given` vérifié dans characterLockActive | enhance-image/index.ts:567-572 | ✅ Par character |

### Risque IDOR (Inter-Object Direct Reference)

**Risque :** L'utilisateur envoie `characterIds: ["uuid-A", "uuid-B-appartenant-a-user2"]`. Si le backend ne filtre que par `id`, il charge le character d'un autre user.

**Mitigation existante :** `loadCharacter()` filtre déjà par `AND user_id = authenticatedUserId`. Ce pattern DOIT être répété pour chaque ID dans le tableau.

**Pattern à imposer pour la batch query :**
```typescript
const characterRows = await Promise.all(
  bodyCharacterIds.map(id => loadCharacter(supabaseAdmin, authenticatedUserId, id))
);
// loadCharacter already enforces user_id gate — safe
```

---

<a name="axe8"></a>
## Axe 8 — Faithful Mode & faithfulFocusRules

**Score : 7/10 🟡 — Règles existantes compatibles, un ajustement mineur**

### Inventaire

| Élément | État | Fichier:Ligne | Impact multi-char |
|---------|------|---------------|-------------------|
| FAITHFUL_ALLOWED_FOCUS couple | `[0, 3]` = Full Image + Group Composition | faithfulFocusRules.ts:14 | ✅ Compatible avec auto-lock (force subCat 0) |
| `isFocusValidForFaithful()` | Vérifie index dans allowed | faithfulFocusRules.ts:52-97 | ✅ Pas de changement |
| QUARANTAINE v18.11 | Bloque PERSONA STYLE en faithful | enhance-image:1663-1664 | ✅ Toujours respectée |
| GROUP_MIN_STRENGTH | 0.42-0.48 appliqué si `isGroupCategory` | enhance-image:2228-2235 | ✅ Auto-déclenché si catégorie couple |
| Makeup rules LAW 4 | Mixed gender → makeup female subjects only | goldenMasterPrompt.ts:306-329 | ✅ Déjà prévu pour groupes |

### Déconnexion mineure

L'auto-lock force `subCategory = 'Image complète'` (index 0). Or `FAITHFUL_ALLOWED_FOCUS couple = [0, 3]`. Index 0 est autorisé → ✅ **Compatible**.

Mais si l'utilisateur avait déjà sélectionné subCat index 1 (Faces Only) PUIS ajoute un 2ème character → la subCat doit être réinitialisée à index 0. Sinon `isFocusValidForFaithful()` passe mais la subCat stockée est incohérente.

**Fix requis :** Au moment de l'auto-lock, `setSelectedSubCategory(subCats[0])` en plus de `setSelectedCategory('couple')`.

---

<a name="axe9"></a>
## Axe 9 — Performance / Crédits / Latence

**Score : 7/10 🟡 — Impact limité, déjà model-aware**

### Analyse

| Dimension | Impact | Mitigation |
|-----------|--------|------------|
| DB queries | +2 DB queries (3 loadCharacter vs 1) | Parallèle avec Promise.all — +30-50ms max |
| Prompt length | +~300 chars par character secondaire (CHARACTER LOCK bloc simplifié) | Négligeable vs prompts 13k chars actuels |
| Gemini credits | Inchangé (nombre de variants identique) | ✅ |
| Credits utilisateur | Inchangés (1 enhance = 1 déduction) | ✅ |
| Latence SSE | Légère augmentation boot time (DB) | Accepté |
| `referencePhotoUrl` | 1 URL par character → Gemini vision input possible | Si Gemini accepte N images → latence +300ms/image |

### Point critique : images de référence multiples vers Gemini

Actuellement le `referencePhotoUrl` est injecté **dans le prompt texte** (as REFERENCE ANCHOR constraint), pas envoyé à Gemini comme image inline. Donc pas d'impact sur la latence Gemini.

Si une évolution future envoie les photos en inline images → impact latence. Hors scope V1.

---

<a name="axe10"></a>
## Axe 10 — Cross-checks & Déconnexions

**Score : 5/10 🟠 — 4 déconnexions identifiées**

### Déconnexion D1 — `handleCharacterSelect` appelle API immédiatement

- **Lieu :** Upload.tsx:159-246
- **Problème :** En mode single-select, cliquer un character déclenche `generate-from-character` pour charger la référence photo. En multi-select, ce comportement est invalide (on ne veut pas charger 3 photos immédiatement).
- **Fix :** Mode `sourceMode=character` → `generate-from-character` n'est appelé que si un seul character est sélectionné OU au moment de la confirmation. Pour le groupe, on utilise les `reference_photo_url` stockés en DB.
- **Verdict :** 🔴 Architectural — doit être résolu avant implémentation UI

### Déconnexion D2 — `buildSourceModePayload` gate stricte sur `sourceMode === 'character'`

- **Lieu :** sourceModeFE.ts:48-51
- **Problème :** La gate de sécurité actuelle n'envoie `characterId` que si `sourceMode === 'character'`. Le changement vers `characterIds[]` doit maintenir cette gate EXACTEMENT pour éviter leakage.
- **Fix :** `if (sourceMode === 'character' && characterIds?.length > 0)` — backward compat assurée.

### Déconnexion D3 — `useCharacterContext` retourne 1 context

- **Lieu :** useCharacterContext.ts:28-100
- **Problème :** `useCharacterContext(characterId, sourceMode)` retourne 1 contexte. En multi-character, `EnhancementFlow` a besoin de N contextes pour afficher N badges/gauges.
- **Fix :** Créer `useCharactersContext(characterIds[], sourceMode)` qui retourne `CharacterContext[]`. Le hook existant devient un cas particulier (array de 1).
- **Verdict :** 🟡 Mineur si on n'affiche pas les N gauges dans EnhancementFlow (acceptable en V1)

### Déconnexion D4 — Reset de subCategory manquant lors de l'auto-lock

- **Lieu :** CategorySelector.tsx (auto-lock non existant)
- **Problème :** Si l'utilisateur a sélectionné `Faces Only` (index 1) puis ajoute un 2ème character, l'auto-lock force `couple` mais pas `subCategory[0]`. La subCat invalide persiste.
- **Fix :** `setSelectedSubCategory(subCats[0])` simultané avec `setSelectedCategory('couple')`.

---

<a name="scorecard"></a>
## Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| 1. Character Selection UX | 4/10 | 🟠 | Single-select hard-coded, architecture API immédiate à refactorer |
| 2. Category/Focus Auto-Lock | 2/10 | 🔴 | Absent — infrastructure backend OK, frontend manquant totalement |
| 3. Backend Single→Multi | 3/10 | 🔴 | Pipeline clair mais 8 points de mutation — non trivial |
| 4. Biometric/Style Injection | 5/10 | 🟠 | MULTI-FACE LOCKS OK, CHARACTER LOCK multi absent |
| 5. TypeScript Cascade | 5/10 | 🟠 | 9 interfaces à modifier — risque de régression silencieuse |
| 6. i18n | 7/10 | 🟡 | Infrastructure OK, 4 clés × 6 langues à ajouter |
| 7. DB / RLS / Sécurité | 8/10 | 🟡 | Pas de migration, IDOR mitigé, pattern batch à respecter |
| 8. Faithful Mode | 7/10 | 🟡 | Règles compatibles, reset subCat à ajouter |
| 9. Performance | 7/10 | 🟡 | +50ms DB, prompt length négligeable |
| 10. Cross-checks | 5/10 | 🟠 | 4 déconnexions dont 1 architecturale critique (D1) |

**Score Moyen Pondéré : 5.3/10 🟠**

**Comparaison audits précédents :** V35.2 Biometric Persona Preset (7.1/10) — ce feature est plus complexe car il touche simultanément le modèle de données, l'UX de sélection, le pipeline backend et le système de catégories.

---

<a name="plan"></a>
## Plan 30 TO 3

### ═══════════════════════════════════════════════════════════
### PLAN A (RECOMMANDÉ) — Multi-select UI + Auto-Lock + Primary Biometric
**Impact: 9/10 | Faisabilité: 8/10 | Effort/Valeur: 9/10**

**Pourquoi :** Approche additive pure (Zéro Déconstruction). Seul le CHARACTER LOCK du primary character est injecté en plein (comme aujourd'hui). Les secondary characters reçoivent un bloc simplifié (skin + gender + age + ref photo uniquement). L'auto-lock catégorie est la valeur principale pour l'utilisateur.

**Fichiers impactés :**
- `src/pages/Upload.tsx` (state: string[] + handleSelect refactor)
- `src/components/CharacterSelector.tsx` (multi-toggle, badge compteur)
- `src/lib/sourceModeFE.ts` (characterIds[] + backward compat)
- `src/hooks/useEnhancementGeneration.ts` (GenerationContext interface)
- `src/components/CategorySelector.tsx` (auto-lock prop + effet)
- `src/components/EnhancementFlow.tsx` (props characterIds[])
- `src/lib/translations/{fr,en,de,es,pt,it}.ts` (4 nouvelles clés)
- `supabase/functions/enhance-image/index.ts` (batch load + multi inject)
- `supabase/functions/_shared/sourceModeGating.ts` (si nécessaire)

**Risques :**
- D1 (appel API immédiat) : refactor `handleCharacterSelect` — risque modéré
- Backward compat `characterId` (singulier) doit être maintenu en parallèle

### ═══════════════════════════════════════════════════════════
### PLAN B — Injection Biométrique Par-Sujet avec Positionnement
**Impact: 8/10 | Faisabilité: 4/10 | Effort/Valeur: 5/10**

**Pourquoi rejeté :** Nécessite de résoudre l'association `character[N] ↔ face_descriptions[N]` (problème non trivial). Les faces détectées par Gemini ne sont pas ordonnées de manière stable. Risque élevé d'injecter le biométrique du mauvais character sur le mauvais visage. Trop expérimental pour V1.

**Fichiers supplémentaires :** goldenMasterPrompt.ts, contextualDerivatives.ts, faithfulEngine.ts.

### ═══════════════════════════════════════════════════════════
### PLAN C — Profil Composite Fusionné (merge des 3 characters)
**Impact: 6/10 | Faisabilité: 3/10 | Effort/Valeur: 4/10**

**Pourquoi rejeté :** Fusionner `detected_skin_tone` de 3 characters différents n'a pas de sens sémantique. Le composite "mean skin tone" est incorrect et trompeur. Contrevient à la Souveraineté Biométrique (chaque character doit garder son identité). Déconstruction silencieuse de la semantique individuelle.

---

<a name="pareto"></a>
## Matrice Pareto P0/P1/P2

### P0 — Urgent / < 2h (bloquants pour le feature)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P0.1 | Upload.tsx : `selectedCharacterId → selectedCharacterIds[]` + refactor handleCharacterSelect (différer appel API) | 45min | 🔴 Bloquant | Upload.tsx:74, 159-246 |
| P0.2 | CharacterSelector.tsx : multi-toggle (max 3), badge compteur, désactivation après 3 | 30min | 🔴 Bloquant | CharacterSelector.tsx:44-328 |
| P0.3 | sourceModeFE.ts : `characterId → characterIds[]` + backward compat | 15min | 🔴 Bloquant | sourceModeFE.ts:45-53 |
| P0.4 | CategorySelector.tsx : prop `lockedCategory` + effet auto-lock quand selectedCharacterIds.length > 1 | 30min | 🔴 Bloquant | CategorySelector.tsx |
| P0.5 | enhance-image/index.ts : accept `characterIds[]`, batch loadCharacter, inject CHARACTER LOCK multi | 60min | 🔴 Bloquant | enhance-image:532, 568-585, 1577-1633 |

### P1 — Sprint suivant / < 4h

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P1.1 | i18n 6 langues : 4 nouvelles clés (multiSelectHint, groupAutoLock, maxReached, selectedCount) | 30min | 🟡 UX | translations/\*.ts |
| P1.2 | EnhancementFlow.tsx : props `characterIds[]` + affichage N badges/gauges | 45min | 🟡 UX | EnhancementFlow.tsx:79-80 |
| P1.3 | useEnhancementGeneration.ts : GenerationContext `characterIds?` + payload construction | 20min | 🟡 Liaison | useEnhancementGeneration.ts:120-123, 312-317 |
| P1.4 | Reset subCat lors de l'auto-lock (D4 fix) | 10min | 🟡 Cohérence | CategorySelector.tsx |
| P1.5 | `deno check` + vérification pas de régression sur single-character | 15min | 🟡 Stabilité | supabase/functions/ |

### P2 — Vague future

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P2.1 | Positionnement character↔face (Plan B) : association biométrique par sujet | 4h+ | 🔵 Premium | enhance-image, goldenMasterPrompt |
| P2.2 | useCharactersContext hook multi-character (array de contextes) | 1h | 🔵 Raffinement | useCharacterContext.ts |
| P2.3 | CharacterLockProgress multi dans EnhancementFlow (N gauges) | 1h | 🔵 UX avancée | CharacterLockProgress.tsx |
| P2.4 | Ordre des characters drag-and-drop (choix du primary) | 2h | 🔵 Power users | CharacterSelector.tsx |

---

## Pied de page

**Date :** 2026-04-29  
**Auditeur :** Claude Sonnet 4.6  
**Mode :** READ-ONLY + Plan Phase 2.5  
**Prochaine étape recommandée :** Approbation du Plan A (section Plan 30 TO 3) → Phase 2.5 (revue critique) → Phase 3 exécution P0 puis P1

**Score avant implémentation : 5.3/10**  
**Score cible après P0+P1 : 8.5/10**

---
*Rapport conforme au MASTER_MISSION_PROTOCOL.md v16.5 — structure complète, numéros de lignes, verdicts, cross-checks, plan 30 TO 3 intégré, matrice Pareto.*
