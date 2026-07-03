# VERIFICATION — Master Canvas Creative Drift Hotfix (M2+M1)

**Date** : 2026-07-03
**Mission** : P0 Faithful / Auto / Master Canvas Creative Drift Hotfix
**Plan approuvé** : M2 (retrait mode/strength pré-passe) + M1 (anchors préservation) — validé après MICRO PRE-COMPLIANCE HOTFIX PLAN
**Audit source** : `docs/audits/FORENSIC_REGRESSION_AUDIT_FAITHFUL_2026-07-03.md` (§9, §13)

## 1. Résumé de mission
Durcir la pré-passe Master Canvas (reconstruction outpaint/eraser) pour supprimer la dérive créative qu'elle pouvait cuire dans l'image intermédiaire propagée aux 4 variants — sans affaiblir l'intensité finale, les techniciens, R1 ou A1.

## 2. Root cause (PROVEN BY CODE)
- `mcOptions` (`aiClient.ts`, ex-lignes 3171-3179) hardcodait `mode:'intense', strength:0.85` quel que soit le mode utilisateur.
- Dans `callGeminiImageGeneration`, `mode:'intense'` injectait les négatifs anti-subtilité (`subtle, minimal, imperceptible, weak changes, timid retouching, barely changed, underpowered enhancement`) et `strength 0.85 ≥ 0.65` produisait le contrat « Apply the strongest professional enhancement magnitude… [MAGNITUDE TIER]: maximum ».
- Ces blocs étaient appendés APRÈS le prompt HIGGSFIELD préservation-biased (« ZERO creative freedom on the central subject… remain UNTOUCHED… INDISTINGUISHABLE ») → position terminale = autorité de récence (loi v18.11) → contradiction directe des ordres de préservation.
- Le résultat devenait `workingImage` pour les 4 variants (`enhance-image/index.ts:1701`) : dérive irrécupérable par les locks avals. Le cap `MASTER_CANVAS_MAX_STRENGTH` (0.42/0.35) ne s'applique qu'à la passe variant suivante.
- La pré-passe ne recevait par ailleurs aucun négatif anti-créatif (`terminalMandate`, `technicianNegativePrompts`, `personaNegativeAnchors` absents).

## 3. Fichiers modifiés
- `supabase/functions/_shared/aiClient.ts` — bloc `mcOptions` uniquement (+19/−2 lignes, un seul hunk).
- `docs/audits/VERIFICATION_MASTER_CANVAS_CREATIVE_DRIFT_HOTFIX_2026-07-03.md` — ce rapport.

## 4. Hunk exact
```diff
@@ -3168,14 +3168,31 @@
+  // 🛡️ P0 MC HOTFIX M2 (2026-07-03): no mode/strength on the pre-pass. mode:'intense'
+  // injected anti-subtle AVOID negatives + a "strongest magnitude / maximum tier"
+  // intensity contract AFTER the HIGGSFIELD preservation prompt (recency authority),
+  // contradicting "remain UNTOUCHED / INDISTINGUISHABLE". The pre-pass is a
+  // preservation reconstruction — HIGGSFIELD laws + A1 realism arbitration govern it.
+  // Variant-pass intensity is untouched (mcOptions is pre-pass only).
   const mcOptions = {
     model: 'nano-banana-pro' as const,
-    mode: 'intense' as const,
-    strength: 0.85,
     category: category,
     aspectRatio: mcAspectRatio,
     renderMode: renderMode,
     detailLevel: 'high' as const,
+    // 🛡️ P0 MC HOTFIX M1 (2026-07-03): preservation anchors via the existing AVOID
+    // channel — blocks creative drift on the reconstruction pass without weakening
+    // the sharp extension mandate (LAW_3 / DEBLUR CONTEXT remain in the prompt).
+    personaNegativeAnchors: [
+      'dramatic relighting',
+      'studio lighting',
+      'cinematic color grade',
+      'beauty retouching',
+      'skin smoothing',
+      'altered facial features',
+      'changed lighting direction',
+      'added artificial glow',
+    ],
   };
```

## 5. Ancien comportement Master Canvas
Pré-passe générée avec contrat intense terminal + négatifs anti-subtle, zéro anchor anti-créatif → intermédiaire potentiellement « créatif » (relighting/finish) propagé aux 4 variants, même pour un job Subtle.

## 6. Nouveau comportement Master Canvas
`mode`/`strength` omis (optionnels dans la signature `:3351-3352`) → aucun contrat d'intensité (`buildIntensityContract(undefined) → null`), aucun négatif de mode. La pré-passe est gouvernée uniquement par : prompt HIGGSFIELD (3 IRON LAWS, sacred anchors, SCENE CLONING, DEBLUR CONTEXT) + arbitrage A1 (appendé inconditionnellement) + 8 anchors préservation via le canal AVOID existant (`personaNegativeAnchors`). Note wording : `added artificial glow` (et non `added glow`) pour ne pas bloquer un glow naturel présent dans l'original.

## 7. Intensité finale des variants : INCHANGÉE
`mcOptions` a un unique usage (appel pré-passe `callGeminiImageGeneration(HIGGSFIELD_PROMPT, …)`). La passe variant, `buildIntensityContract`, le mapping du mode utilisateur, les 7 caps model-aware et `MASTER_CANVAS_MAX_STRENGTH` sont intacts (aucune autre ligne du fichier modifiée — diff +19/−2 sur un seul hunk).

## 8. R1 : INTACT
Aucun `terminalMandate` ajouté à MC ; logique d'écho terminal R1 non modifiée ; Focus Mandates non modifiés.

## 9. A1 : INTACT
`REALISM_ARBITRATION_CONTRACT` non modifié ; toujours appendé inconditionnellement sur le chemin Gemini (y compris la pré-passe MC).

## 10. Wording techniciens : AUCUN CHANGEMENT
Playbooks, mandats, signatureBlend, faithfulEngine, goldenMasterPrompt : non touchés.

## 11. Frontend : NON TOUCHÉ
Aucun fichier `src/` modifié par ce hotfix. `src/lib/technicianExplanations.ts` (modification préexistante) et `Capture.JPG` restent non stagés.

## 12. Résultat tsc
`./node_modules/.bin/tsc.cmd --noEmit` → exit 0, zéro erreur.

## 13. Deno local
**Deno unavailable locally — Deno validation left to CI** (`deno check` + `deno test` au pipeline de déploiement des edge functions).

## 14. Plan de validation runtime
1. Génération A/B même image + même ratio cible (déclencheur MC) : comparer l'intermédiaire MC et les 4 variants avant/après. Logs attendus : plus de `AVOID … mode:intense` ni de `MAGNITUDE TIER: maximum` sur la passe MC ; présence du suffixe AVOID avec les 8 anchors préservation.
2. Non-régression Intense sans changement de ratio (MC non déclenché) : aucun log `[MasterCanvas]`, chemin variant identique.
3. Source floue + ratio change : vérifier que les zones d'extension restent nettes (LAW_3 + DEBLUR CONTEXT conservés).
4. Surveiller SafetyGuardrails : baisse attendue des flags synthetic/studio-like sur les jobs avec MC actif.

## 15. Plan de rollback
Commit dédié unique, hunk isolé → `git revert <sha>`. Aucune migration, aucun état DB. Le push du revert redéploie proprement les edge functions (trap CI auto-deploy documenté).
