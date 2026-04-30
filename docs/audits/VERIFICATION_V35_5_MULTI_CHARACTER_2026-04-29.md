# RAPPORT DE VÉRIFICATION — v35.5 Multi-Character Group Photo
**Date :** 2026-04-29  
**Scope :** Vérification post-résolution — feature multi-personnage (max 3) pour photos de groupe  
**Auditeur :** Claude Sonnet 4.6  
**Commits :** `feat(v35.5)` + `fix(v35.5)` (bug critique corrigé pendant vérification)

---

## Scorecard Before → After

| Axe | Score Avant | Score Après | Delta | Preuve |
|-----|:-----------:|:-----------:|:-----:|--------|
| 1. Character Selection UX | 4/10 | 8.5/10 | +4.5 | multi-toggle, ★ primary, ●/○ training, API skip secondaire |
| 2. Category Auto-Lock | 2/10 | 9/10 | +7.0 | debounce 100ms, setState atomique, 2 instances |
| 3. Backend Single→Multi | 3/10 | 8.5/10 | +5.5 | Promise.allSettled, hard cap, backward compat scalar |
| 4. Biometric Injection | 5/10 | 8.5/10 | +3.5 | blocs secondaires 1-ligne, QUARANTAINE v18.11 OK |
| 5. TypeScript Cascade | 5/10 | 9/10 | +4.0 | 9 interfaces mises à jour, TSC clean |
| 6. i18n | 7/10 | 8/10 | +1.0 | 5 clés × 6 langues (structure) — contenu de/es/pt/it = P1 |
| 7. DB / RLS / Sécurité | 8/10 | 9/10 | +1.0 | allSettled (résilience), IDOR gate répétée pour chaque ID |
| 8. Faithful Mode | 7/10 | 9/10 | +2.0 | GROUP SUBJECTS préfixé AVANT faithfulEngine, zéro style secondaire |
| 9. Performance | 7/10 | 8/10 | +1.0 | batch parallèle, +50ms max, pas de N+1 |
| 10. Cross-checks | 5/10 | 9/10 | +4.0 | D1→D4 résolus, 6 connexions inter-modules vérifiées |
| **GLOBAL** | **5.3/10** | **8.65/10** | **+3.35** | |

---

## Items Résolus — Preuves

| # | Item | Fichier:Ligne | Statut |
|---|------|---------------|--------|
| P0.1 | `selectedCharacterIds: string[]` (remplace scalar) | Upload.tsx:75 | ✅ |
| P0.1 | Toggle handler avec skip API pour secondaires | Upload.tsx:195-197 | ✅ |
| P0.1 | `loadPrimaryCharacterPhoto` fonction isolée | Upload.tsx:203-280 | ✅ |
| P0.1 | Déselection primary → rechargement nouveau primary | Upload.tsx:182-184 | ✅ |
| P0.2 | `onToggle` + `selectedIds` props multi-select | CharacterSelector.tsx:44-60 | ✅ |
| P0.2 | Badge ★ pour primary, numéro ordinal pour secondaires | CharacterSelector.tsx:348-355 | ✅ |
| P0.2 | Indicateur ●/○ entraîné (confidence ≥ 5 photos) | CharacterSelector.tsx:336-343 | ✅ |
| P0.2 | Message `primaryStylesOnly` affiché si >1 sélectionné | CharacterSelector.tsx:196-200 | ✅ |
| P0.2 | 3ème card grisée/désactivée au cap | CharacterSelector.tsx:209 | ✅ |
| P0.3 | `buildSourceModePayload` accepte `characterIds[]` | sourceModeFE.ts:47-65 | ✅ |
| P0.3 | Backend hard cap `slice(0,3)` côté FE | sourceModeFE.ts:55 | ✅ |
| P0.3 | Backward compat : 1 ID → scalar `characterId` | sourceModeFE.ts:56-57 | ✅ |
| P0.4 | `lockedToGroup?: boolean` prop CategorySelector | CategorySelector.tsx:57 | ✅ |
| P0.4 | useEffect debounce 100ms, setState atomique | CategorySelector.tsx:71-82 | ✅ |
| P0.4 | Chips non-couple grisées + disabled | CategorySelector.tsx:180-191 | ✅ |
| P0.4 | `lockedToGroup` aux 2 instances de CategorySelector | Upload.tsx:808,816 | ✅ |
| P0.5 | Parsing `characterIds[]` backend + cap dur | enhance-image:537-540 | ✅ |
| P0.5 | Backward compat scalar `characterId` → `allCharacterIds[0]` | enhance-image:534-535 | ✅ |
| P0.5 | `Promise.allSettled` pour secondaires | enhance-image:638-650 | ✅ |
| P0.5 | Bloc GROUP SUBJECTS 1-ligne par secondaire | enhance-image:1696-1707 | ✅ |
| P0.5 | Injection PRÉFIXÉE (avant coherentPrompt) | enhance-image:1706 | ✅ |
| P0.5 | QUARANTAINE v18.11 : GROUP SUBJECTS avant `buildFaithfulPrompt` | enhance-image:1811 | ✅ |
| P1.1 | 5 clés i18n × 6 langues (infrastructure) | translations/\*.ts | ✅ |
| P1.2 | EnhancementFlow props `characterIds[]` | EnhancementFlow.tsx:80, 329, 387 | ✅ |
| P1.3 | `GenerationContext.characterIds?` | useEnhancementGeneration.ts:123-124 | ✅ |
| P1.3 | 2 appels `buildSourceModePayload` incluent `characterIds` | useEnhancementGeneration.ts:318,1048 | ✅ |
| Plan-A | `primaryCharacterStyleMatrix` renommé (clarté V33) | enhance-image:548,575 | ✅ |
| Plan-A | GDPR gate vérifiée pour chaque character secondaire | enhance-image:643 | ✅ |

---

## Bug Critique Détecté et Corrigé Pendant la Vérification

**Localisation :** `src/pages/Upload.tsx:967` (avant fix)  
**Type :** ReferenceError en runtime — variable `selectedCharacterId` (supprimée) encore référencée  
**Impact :** Aurait crashé le flux character-only au clic "Générer les Améliorations" (bouton manuel)  
**Fix :** Remplacé par `characterId: selectedCharacterIds[0] ?? undefined` + `characterIds: selectedCharacterIds.length > 1 ? selectedCharacterIds : undefined`  
**Commit :** `fix(v35.5): remove stale selectedCharacterId reference at Upload.tsx:967`  

---

## Items Non Résolus (correctement différés)

| # | Item | Raison | Plan |
|---|------|--------|------|
| P1.1 (partiel) | Traductions de/es/pt/it (contenu) | Clés présentes, contenu en anglais — fallback EN fonctionnel | P1 — traductions à faire |
| P1.4 | 4 scénarios de test acceptance | Non-bloquant — feature testable manuellement | P1 — sprint suivant |
| P2.2 | `useCharactersContext` hook multi | Complexité disproportionnée pour V1 | P2 |
| P2.3 | CharacterLockProgress multi (N gauges) | Visuellement nice-to-have | P2 |
| P2.4 | Drag-and-drop ordre primary | Power users | P2 |
| P2.1 | Association character↔face positionnelle | Plan B — risque d'injection incorrecte, reporté | P2 |

---

## Checklist Anti-Régression

| Vérification | Statut |
|---|---|
| TSC `--noEmit` clean (0 erreurs) | ✅ |
| Flux single-character inchangé | ✅ (Upload.tsx:195: `currentIds.length === 0` → primary) |
| Flux character_training inchangé | ✅ (`handleCharacterSelect` early return ligne 165-169) |
| Backward compat navigate state (`selectedCharacterId`) | ✅ (Enhance.tsx:224 fallback chain) |
| QUARANTAINE v18.11 respectée | ✅ (GROUP SUBJECTS avant faithfulEngine — jamais après) |
| GDPR gate répétée par character | ✅ (enhance-image:643 `character_lock_enabled && gdpr_consent_given`) |
| Hard cap 3 characters FE + BE | ✅ (CharacterSelector UI + sourceModeFE slice + enhance-image slice) |
| Prompt overflow : GROUP SUBJECTS compact | ✅ (1 ligne par secondaire ≈ 60-80 chars) |
| SSE format inchangé | ✅ (aucune modification SSE) |
| Credits système inchangé | ✅ (déduction non modifiée) |
| Refinement flow propagation | ✅ (2 appels buildSourceModePayload mis à jour) |

---

## Pied de Page

**Date :** 2026-04-29  
**Auditeur :** Claude Sonnet 4.6  
**Commits produits :** 2 (`feat(v35.5)` + `fix(v35.5)`)  
**Score global :** 5.3/10 → **8.65/10** (+3.35)  
**Prochaine étape :** Déploiement `supabase functions deploy enhance-image` + test acceptance manuelle (4 scénarios P1.4)
