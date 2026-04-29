# AUDIT FORMEL — Persona Studio : Encadré doublon + Styles non-default + Save as Preset
**Date :** 2026-04-29
**Auteur :** Claude Sonnet 4.6 (Lead Architect)
**Scope :** Settings.tsx · CharactersManager.tsx · enhance-image/index.ts · personaOverride.ts · translations (×6)
**Méthodologie :** Graphify BFS depth=3 · Grep+Range ±30 lignes · lecture character loading pipeline complet · cross-check V35.1 audit (2026-04-28) · CONFIDENCE_ACTIVATION_THRESHOLD=0.3 confirmé

---

## Table des matières

1. [AXE 1 — Encadré CharacterLockProgress dupliqué (Settings)](#axe-1)
2. [AXE 2 — Styles custom silencieux sur characters non-default](#axe-2)
3. [AXE 3 — Analyse de faisabilité « Save as Preset »](#axe-3)
4. [Synthèse Globale — Scorecard](#synthese)
5. [Plan 30 TO 3](#plan)
6. [Matrice Pareto P0/P1/P2](#pareto)

---

## AXE 1 — Encadré CharacterLockProgress dupliqué dans Settings {#axe-1}

### Score : 3/10 🔴 CRITIQUE

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| `<CharacterLockProgress />` sans characterId | DOUBLON | `Settings.tsx:305-310` | 🔴 SUPPRIMER |
| Import `CharacterLockProgress` | MORT après fix | `Settings.tsx:18` | 🔴 SUPPRIMER |
| `<CharacterLockProgress characterId={row.id} …>` | SOURCE CORRECTE | `CharactersManager.tsx:779` | ✅ CONSERVER |
| `<CharacterLockProgress characterId={characterId} …>` | DESTINATION TRAINING | `CharacterTrainingResult.tsx:33` | ✅ CONSERVER |

### Analyse critique : était-ce une bonne décision ?

**MAUVAISE DÉCISION** — Le bloc `Settings.tsx:305-310` était la version "legacy globale" (default character uniquement, sans characterId). Il aurait dû être supprimé quand CharactersManager a reçu le per-character progress (V35.1). La demande utilisateur "déplacer dans training" a été interprétée comme une copie (add), pas un déplacement (remove + add).

**Preuves** :
- `Settings.tsx:305-310` : `<div className="p-3 bg-muted/50 rounded-lg"><CharacterLockProgress /></div>` — aucun `characterId` prop → charge toujours le default character, même si l'utilisateur a 4 autres characters
- `CharactersManager.tsx:776-781` : déjà per-character avec `compact={false}` et `showHint`
- `CharacterTrainingResult.tsx:33` : déjà per-character avec `compact={false}` et `showHint` — c'est la destination "training" demandée

### Impact utilisateur concret

L'utilisateur voit le progrès du character **par défaut** en haut de la section Character Lock (Settings), PUIS voit le même progrès (per-character) dans chaque carte CharactersManager. → Redondance visuelle, confusion sur quel character est concerné, UX désordonnée.

### Déconnexions identifiées

- `Settings.tsx:18` — import `CharacterLockProgress` devient unused après suppression du bloc → lint error potentielle
- Pas d'autres consommateurs dans Settings.tsx (grep confirmé)

### Cross-check modules adjacents

- `CharacterLockProgress.tsx:30` : si `characterId` non fourni → charge default via `is_default=true` → c'est le comportement Settings.tsx:308 = redondant avec CharactersManager
- Aucun impact sur le scoring, SSE, ou prompt pipeline

---

## AXE 2 — Styles custom silencieux sur characters non-default {#axe-2}

### Score : 2/10 🔴 CRITIQUE (fonctionnalité entièrement silencieuse)

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| `characterLockProfile` alimenté si `characterLockActive` | GATE TROP STRICT | `enhance-image/index.ts:562-574` | 🔴 DÉCONNECTER |
| `personaOverrideActive` check `!!humanContext.characterLockProfile` | NULL pour new chars | `enhance-image/index.ts:2328` | 🔴 CORRIGER |
| `buildPersonaBlock` appelé dans `if (humanContext.characterLockActive …)` | BLOQUÉ si pas entraîné | `enhance-image/index.ts:1563,1609` | 🔴 CORRIGER |
| `CONFIDENCE_ACTIVATION_THRESHOLD = 0.3` | Exige entraînement | `characterLockEngine.ts:30` | ℹ️ CONSERVER pour biometrics |
| `style_matrix` dans `characterRow` | DISPONIBLE toujours | `characterLockEngine.ts:467` | ✅ SELECT déjà présent |
| `savePersona()` → `characters.update({style_matrix})` | SAUVEGARDE OK | `CharactersManager.tsx:397-400` | ✅ |
| `openPersonaStudio()` hydrate depuis `row.style_matrix` | HYDRATATION OK | `CharactersManager.tsx:288-301` | ✅ |

### Analyse critique : chaîne de connexion

**Flux ATTENDU** :
```
User sélectionne character B (0 photos)
→ selectedCharacterId = characterB.id
→ enhance-image reçoit body.characterId = B.id
→ loadCharacter(supabase, userId, B.id) → characterRow avec style_matrix
→ style_matrix appliqué → overrides aesthetic/clothes/etc.
```

**Flux RÉEL** :
```
loadCharacter() → characterRow.confidence_score = 0 < 0.3
→ characterLockActive = false (ligne 558-562)
→ characterLockProfile = null (jamais alimenté)
→ humanContext = { characterLockActive: false, characterLockProfile: null }
→ personaOverrideActive = false (ligne 2328: !!humanContext.characterLockProfile → false)
→ buildPersonaBlock JAMAIS appelé (garde ligne 1563)
→ style_matrix silencieusement ignoré malgré 8+ champs remplis
```

**MAUVAISE DÉCISION ARCHITECTURALE** — Les locks biométriques (skin tone, gender, age group) doivent être gated par le seuil de confiance (données non fiables sous 0.3). En revanche, les **préférences esthétiques** (aesthetic, clothes, decor, mood_style, etc.) sont des décisions utilisateur conscientes qui ne dépendent PAS de la qualité biométrique. Les coupler dans la même gate est une erreur de séparation de préoccupations.

### Impact utilisateur concret

L'utilisateur remplit soigneusement 10+ champs de style pour son character "Travail" (aesthetic, clothes, lighting_style…), fait un enhancement → ZÉRO effet visible. Il répète l'opération, change les valeurs, re-teste → toujours rien. Il pense que la feature est cassée ou qu'il ne la comprend pas. En réalité : ses données sont bien sauvegardées en DB, mais jamais lues au moment de la génération.

### Variables déjà disponibles sans DB call supplémentaire

`characterRow` est déjà chargé à `enhance-image/index.ts:552` via `loadCharacter()` qui SELECT déjà `style_matrix` (confirmé `characterLockEngine.ts:467`). Le fix est **0 requête supplémentaire** — juste extraire 2 valeurs depuis un objet déjà en mémoire :
- `characterRow.style_matrix` → `activeCharacterStyleMatrix`
- `characterRow.name` → `activeCharacterNameForStyle`

### Cross-check applyPersonaOverride (deux appels)

| Appel | Ligne | Utilise style_matrix | Gated par | À corriger |
|---|---|---|---|---|
| `buildPersonaBlock()` | 1610-1614 | Oui (`humanContext.characterLockProfile.style_matrix`) | `humanContext.characterLockActive` ligne 1563 | ✅ OUI |
| `applyPersonaOverride()` | 2330-2336 | Oui (`humanContext.characterLockProfile.style_matrix`) | `personaOverrideActive` ligne 2328 | ✅ OUI |

Les locks biométriques (skin tone, gender, age) à ligne 1563-1583 restent correctement gated par `characterLockActive` → **Zero Deconstruction**.

---

## AXE 3 — Analyse de faisabilité « Save as Preset » {#axe-3}

### Score : N/A (feature absente — baseline 0/10, cible 8/10)

### Inventaire factuel

| Élément | État | Fichier:ligne | Note |
|---|---|---|---|
| Persona Studio panel | EXISTE | `CharactersManager.tsx:784-844` | Zone d'injection |
| Boutons Save/Cancel existants | EXISTE | `CharactersManager.tsx:837-844` | Référence style |
| `StyleDim` types (10 dims) | EXISTE | `CharactersManager.tsx:76` | Structure preset |
| `PersonaDimState` interface | EXISTE | `CharactersManager.tsx:79` | Réutilisable |
| i18n 6 langues persona section | EXISTE | `translations/fr.ts:303` | À étendre |
| Logic localStorage existante | ABSENT | — | À créer |
| Preset UI (chips/dropdown) | ABSENT | — | À créer |
| DB column `style_presets` | ABSENT | — | Non requis (localStorage) |

### Architecture preset recommandée

**Stockage** : `localStorage` clé `gug_presets_${userId}`, max 10 entrées — 0 migration DB, cross-session, conforme au pattern de rate-limiting de `RedeemCodeCard.tsx` (localStorage déjà utilisé dans le projet).

**Structure** :
```typescript
interface StylePreset {
  id: string;          // uuid v4 côté client
  name: string;        // max 40 chars
  fields: Record<StyleDim, PersonaDimState>;
  positiveAnchors: string;
  negativeAnchors: string;
  createdAt: string;   // ISO
}
```

**UI placement optimal** :
- En haut du Persona Studio, AVANT les dims : compact select `"Charger un preset…"` (prend 1 ligne)
- En bas, à GAUCHE du bouton Save existant : bouton `bg-black text-[#FF6B6B]` (corail) "Save as preset"
- On click "Save as preset" : inline mini-input pour le nom (dans le footer du panel)

**Chaîne de touches** : CharactersManager.tsx + 6 fichiers translations

### Impact utilisateur concret

L'utilisateur configure aesthetic+clothes+lighting pour "Style Rétro 70s". Peut le sauvegarder comme preset nommé, le réappliquer instantanément sur d'autres characters sans re-saisir, gérer jusqu'à 10 presets. Gain de temps ≈ 2-3 min par application.

---

## Synthèse Globale — Scorecard {#synthese}

| Axe | Score actuel | Score cible | Delta | Status |
|---|---|---|---|---|
| AXE 1 — Encadré doublon | 3/10 | 9/10 | +6 | 🔴 |
| AXE 2 — Styles non-default | 2/10 | 9/10 | +7 | 🔴 |
| AXE 3 — Save as Preset | 0/10 | 8/10 | +8 | 🟡 (feature) |
| **GLOBAL** | **1.7/10** | **8.7/10** | **+7** | |

**Référence V35.1 (2026-04-28)** : AXE 5 Frontend UI = 7.5/10. L'AXE 2 révèle que la connectivity FE→BE était validée (sauvegarde), mais pas la connectivity BE→génération (application). C'est le gap invisible typique que la Post-Resolution matrix à 4 agents aurait dû catcher.

---

## Plan 30 TO 3 {#plan}

### PLAN A (RECOMMANDÉ) — Chirurgical 4 fichiers
**Impact: 9/10 | Faisabilité: 10/10 | Effort/Valeur: 9/10**

1. `Settings.tsx` — retirer lignes 305-310 + import ligne 18 (2 min)
2. `enhance-image/index.ts` — ajouter `activeCharacterStyleMatrix` + `activeCharacterNameForStyle` après `loadCharacter` ; adapter les 2 usages style_matrix (ligne 1609 et 2328) (15 min, Grep+Range uniquement)
3. `CharactersManager.tsx` — ajouter preset logic (localStorage) + UI compact dropdown + bouton Save as preset (45 min)
4. `translations/*.ts` ×6 — 6 nouvelles clés dans section `persona` (15 min)

**Fichiers impactés :** 4 (+ 6 traductions) | **Risques :** God module enhance-image (Grep+Range ONLY)

### PLAN B — + localStorage + DB migration style_presets
**Impact: 8/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10**

Même que Plan A pour fixes 1 et 2, mais presets stockés dans Supabase `profiles.style_presets` JSONB pour sync cross-device.
**Risques :** Migration Supabase + RLS update + edge function deploy lag

### PLAN C — Refactor séparation biometric/esthetic dans characterLockEngine.ts
**Impact: 7/10 | Faisabilité: 5/10 | Effort/Valeur: 4/10**

Extraire un `loadCharacterStyleOnly()` séparé dans characterLockEngine pour une séparation propre biometric/aesthetic.
**Risques :** Touche le cœur du Character Lock engine, risque régression forte

---

## Matrice Pareto P0/P1/P2 {#pareto}

### P0 — Urgent (< 2h, bug/régression visible)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P0.1 | Supprimer encadré doublon Settings.tsx | 5 min | UX clarity | `Settings.tsx:305-310,18` |
| P0.2 | Fix styles silencieux non-default characters | 20 min | Fonctionnalité entière débloquée | `enhance-image/index.ts:535-574,1609,2328` |

### P1 — Sprint suivant (< 4h, feature demandée)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P1.1 | Save as Preset (UI + localStorage + i18n ×6) | 60 min | UX pro, réutilisabilité | `CharactersManager.tsx` + 6 translations |

### P2 — Vague future

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P2.1 | Sync presets cross-device (DB migration) | 4h | Multi-device | New Supabase migration |
| P2.2 | Preset partagés entre users (communauté) | 8h | Social | Nouvelle feature |

---

## Pied de page

**Date :** 2026-04-29 | **Auditeur :** Claude Sonnet 4.6 | **Mode :** READ-ONLY (audit seul, aucun code écrit)

**Prochaine étape recommandée :** Approbation du Plan A → exécution P0.1 + P0.2 + P1.1 dans cet ordre, avec `tsc --noEmit` après chaque fichier modifié.

**Références croisées :**
- V35.1 audit (2026-04-28) : connectivity FE sauvegarde validée, gap BE-génération non détecté
- CONFIDENCE_ACTIVATION_THRESHOLD = 0.3 (`characterLockEngine.ts:30`)
- LocalStorage pattern : `RedeemCodeCard.tsx` (5 attempts/5 min)
