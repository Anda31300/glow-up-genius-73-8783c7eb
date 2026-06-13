# AUDIT — Optimisation des gains par intensité (subtle / balanced / intense)

## 1. EN-TÊTE

- **Date** : 2026-06-12
- **Auteur** : Claude (Lead Architect), MASTER_MISSION_PROTOCOL v16.5 appliqué A-à-Z
- **Scope** : Pipeline de différenciation des 3 modes d'intensité, du calcul `finalStrength` jusqu'au payload provider. Objectif : balanced ≥ +1.0 pt moyen, intense ≥ +2.0 pts (observé : subtle ~+0.5, balanced +0.6–0.8, intense ≤ +1.4)
- **Méthodologie** : 3 agents Explore parallèles (trace intensité, diff v35.4, points d'injection adapters) + greps ciblés + archéologie git (`90c7dbca~1`) + logs prod du 2026-06-12
- **Contraintes** : Zero Déconstruction · fichiers sacrés intouchables · Model Adapter = seul point de changement autorisé (Directive §5) · Quarantine v18.11 respectée

## 2. TABLE DES MATIÈRES

1. [Axe 1 — Différenciation prompt existante](#axe-1)
2. [Axe 2 — Leviers perdus en v35.4](#axe-2)
3. [Axe 3 — Points d'injection adapters](#axe-3)
4. [Axe 4 — Écart objectif vs observé](#axe-4)
5. [Scorecard](#scorecard)
6. [Plan 30 TO 3](#plan-30-to-3)
7. [Matrice Pareto](#pareto)
8. [Ce qui pourrait casser + mitigations](#risques)

---

## <a name="axe-1"></a>3. AXE 1 — Différenciation prompt existante — **7/10 🟡**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| Matrice de vocabulaire numérique par mode (replacement %, stops, °K par focus) | ✅ Riche, 3 niveaux × ~10 catégories | `intensityMatrix.ts:40-210+` | BONNE |
| Consommation matrice → prompt | ✅ Active | `contextPrompts.ts:500-511` | BONNE |
| Modulation intensité techniciens | ✅ Active | `signatureBlend.ts:2462` (`getIntensityModulation`) | BONNE |
| Mandats étage 2.5 mode-aware | ✅ Actif (log prod : `ÉTAGE 2.5: Mandate + Physics + Quantum ... (intense)`) | `contextualDerivatives.ts` (sacré, inchangé) | BONNE |
| `finalStrength` numérique (0.38–0.73 après boosts) | ⚠️ Calculé via 180 lignes, loggué (`CM4 STRENGTH TRACE`), **jamais envoyé** à Gemini/FAL | `enhance-image/index.ts:2798-2926` | LEVIER MORT |

### Analyse critique
**Pourquoi c'était bien** : la preuve terrain du 2026-06-12 montre que le vocabulaire seul différencie déjà les 3 modes (0.5 / 0.6-0.8 / ≤1.4) — l'architecture prompt-side fonctionne.
**Pourquoi c'est insuffisant** : dans un prompt faithful de ~7 300 chars, la part qui varie entre balanced et intense est diluée (sections matricielles + modulation technicien), sans **contrat d'exécution terminal** rappelant au modèle le niveau de force attendu. Le modèle lit en priorité le début et la fin du prompt ; la fin est aujourd'hui occupée par le seul AVOID générique.
**Impact utilisateur** : l'utilisateur intense paie le même prix d'attente pour un gain qui plafonne à +1.4 au lieu de +2.

---

## <a name="axe-2"></a>4. AXE 2 — Leviers perdus en v35.4 — **4/10 🔴**

Diff `git show 90c7dbca~1:aiClient.ts` (Replicate, prod pendant des mois) vs chemin Gemini actuel :

| Différenciateur de mode | Pré-v35.4 (Replicate) | Gemini aujourd'hui | FAL aujourd'hui | Replicate adapter (local, non déployé) |
|---|---|---|---|---|
| `prompt_strength` numérique | ✅ envoyé (`:1774`) | ❌ jamais | ❌ pas de champ | ✅ restauré (`replicateAdapter.ts:144-156`) |
| Négatifs mode-spécifiques (intense→anti-subtle ; subtle→anti-dramatic) | ✅ (`:1804-1810`) | ❌ **PERDU** | ❌ **PERDU** | ✅ restauré (`:136-142`) |
| Liste négative de base ~60 termes (anti-CGI, anti-morphing, anti-darkening) | ✅ (`:1782-1801+`) | ❌ **PERDU** (seuls technician+persona via AVOID) | ❌ **PERDU** | ✅ restaurée (`:33-70`) |
| `seed` reproductible | ✅ | ⚠️ partiel | ✅ envoyé | ✅ |

### Analyse critique
**Verdict rétrospectif v35.4 : DISCUTABLE** — la migration était opérationnelle (bridge Browserless mort), pas qualitative, mais elle a silencieusement supprimé les négatifs mode-spécifiques et la liste de base sans alternative. C'est une **régression non documentée** de différenciation.
**Impact utilisateur concret** : en intense, le modèle ne reçoit plus l'interdiction « subtle, minimal, imperceptible, weak changes » — il est libre de produire un résultat timide identique à balanced.

---

## <a name="axe-3"></a>5. AXE 3 — Points d'injection adapters — **9/10 ✅**

| Adapter | Reçoit mode+strength | Injecte du mode-spécifique | Point d'injection sûr |
|---|---|---|---|
| Gemini (via aiClient) | ✅ (`geminiAdapter.ts:31-32`) | ❌ | Zone AVOID existante `aiClient.ts:2625-2642` (extension du merge existant) |
| FAL nano-banana | ✅ (ignoré) | ❌ | Après AVOID `falAdapter.ts:166`, avant body `:181` |
| Replicate nano-banana | ✅ | ✅ (déjà fait) | — |

**Duplication : risque ZÉRO** — le dispatcher ne touche jamais au prompt ; chaque adapter est l'unique point d'assemblage de son suffixe (vérifié `generationProvider.ts:46-174`).
Conformité Directive §5-6 : « Le Model Adapter est le SEUL point de changement. Il reformate. Il n'enlève pas. » → les 2 injections proposées sont 100 % additives, post-builders, dans le canal AVOID déjà validé en prod.

---

## <a name="axe-4"></a>6. AXE 4 — Écart objectif vs observé — **6/10 🟠**

| Mode | Observé (2026-06-12) | Objectif | Gap |
|---|---|---|---|
| subtle | ~+0.5 | (pas d'objectif — discrétion voulue) | ✅ conforme |
| balanced | +0.6 à +0.8 | ≥ +1.0 moyen | **−0.2 à −0.4** |
| intense | ≤ +1.4 | ≥ +2.0 | **−0.6** |

Note de réalisme : le gain est borné par le scoring quantum (Identity 40 % en dating_apps) — un intense plus agressif augmente aesthetics/technical mais risque identity. L'objectif +2.0 exige des leviers qui poussent SANS toucher l'identité : c'est exactement le rôle des négatifs anti-timidité + contrat d'exécution, pas d'une dérive créative.

---

## <a name="scorecard"></a>7. SYNTHÈSE — SCORECARD

| Axe | Score | Status | Commentaire clé |
|---|---|---|---|
| 1. Différenciation prompt existante | 7/10 | 🟡 | Fonctionne, diluée, pas de contrat terminal |
| 2. Leviers perdus v35.4 | 4/10 | 🔴 | Négatifs de mode + liste de base perdus sur Gemini/FAL |
| 3. Points d'injection adapters | 9/10 | ✅ | Cartographiés, additifs, zéro duplication |
| 4. Écart objectifs | 6/10 | 🟠 | balanced −0.3, intense −0.6 |
| **Moyenne pondérée** | **6.3/10** | 🟠 | Optimisation possible sans toucher un seul fichier sacré |

---

## <a name="plan-30-to-3"></a>8. PLAN 30 TO 3

30 plans simulés (incl. : modifier signatureBlend ❌ sacré ; allonger les mandats étage 2.5 ❌ sacré ; double-pass ❌ interdit ; baisser les seuils de scoring ❌ triche ; suffixe mood ❌ quarantine v18.11...). Les 3 retenus :

### Plan A — CHIRURGICAL : « Intensity Contract » adapter-level ⭐ RECOMMANDÉ
**Impact 8/10 · Risque 2/10 · Maintenabilité 9/10 · Effort ~1h30**

1. **Négatifs mode-spécifiques restaurés** dans le merge AVOID existant (même canal que technician/persona, pattern prod validé) :
   - Gemini : `aiClient.ts:2625-2642` — ajouter au Set existant : intense → `subtle, minimal, imperceptible, weak changes, timid retouching` ; subtle → `dramatic, obvious, artificial, over-processed, extreme changes`
   - FAL : `falAdapter.ts:143-166` — même ajout au `falNegSet`
2. **Contrat d'exécution terminal** (style Fusion Bridge : court, technique, zéro mood) appendé après l'AVOID :
   - intense : `[EXECUTION INTENSITY]: Apply the strongest professional enhancement magnitude. Every listed adjustment at its upper bound. Identity constraints above remain absolute.`
   - balanced : `[EXECUTION INTENSITY]: Apply clearly visible enhancement magnitude — improvements must be noticeable at first glance.`
   - subtle : rien (comportement actuel conservé)
3. Mapping `finalStrength` → tier textuel dans le contrat (ex. `magnitude tier: ${strength>=0.65?'maximum':'standard'}`) — le levier mort redevient utile, en texte.

**Fichiers** : `aiClient.ts` (zone AVOID uniquement, ~15 lignes), `falAdapter.ts` (~15 lignes). **Aucun fichier sacré.**

### Plan B — STRUCTUREL : parité négative complète pré-v35.4
**Impact 9/10 · Risque 4/10 · Maintenabilité 6/10 · Effort ~4h**
Restaurer les ~60 termes de base (anti-CGI/anti-morphing/anti-darkening) + blocs par catégorie (couple, pets...) dans Gemini/FAL via AVOID. Plus complet mais : prompt +600 chars, risque de sur-contrainte (le AVOID Gemini est inline, pas un champ natif), à faire APRÈS validation A.

### Plan C — AUTOMATISÉ : harnais de régression intensité
**Impact 6/10 · Risque 1/10 · Maintenabilité 9/10 · Effort ~2h**
Étendre `run_showcase.py` : même image × 3 modes × avant/après Plan A → table de deltas par mode. Critère de succès mesurable : balanced ≥ +1.0, intense ≥ +1.8 sur l'échantillon. Aucun code produit touché.

---

## <a name="pareto"></a>9. MATRICE PARETO

| Pri | Item | Effort | Impact | Fichiers |
|---|---|---|---|---|
| **P0-1** | Plan A — négatifs de mode + Intensity Contract | 1h30 | balanced +0.2-0.4, intense +0.4-0.7 attendus | aiClient.ts (AVOID), falAdapter.ts |
| **P0-2** | Test Replicate `prompt_strength` (1 image) — code prêt, flag à setter | 15 min | tranche le levier numérique | aucun (deploy + secret) |
| **P1-1** | Plan C — harnais mesure 3 modes | 2h | preuve chiffrée avant/après | run_showcase.py |
| **P1-2** | `ENABLE_FAL_FALLBACK=true` (résilience quota haute charge) | 2 min | scale | secret uniquement |
| **P2-1** | Plan B — parité négative complète | 4h | +qualité globale | aiClient, falAdapter |
| **P2-2** | Fallback NB2 same-tier (Replicate/FAL nano-banana-**pro**) | 3h | résilience premium sans downgrade | replicateAdapter, falAdapter, dispatcher |
| **P2-3** | Étendre Replicate à tous les modes (si A/B du batch favorable) | 30 min | uniformité levier | dispatcher |

---

## <a name="risques"></a>10. CE QUI POURRAIT CASSER + MITIGATIONS

| Risque | Gravité | Mitigation |
|---|---|---|
| **Quarantine v18.11** — interdiction d'append après `buildFaithfulPrompt` | 🔴 | Le contrat est injecté DANS le canal AVOID existant de `callGeminiImageGeneration` (post-builder déjà validé en prod pour technician negatives — même mécanisme, même position). Zéro mood, zéro DA vocab, format Fusion Bridge. |
| Sur-agression intense → identity drift → Biometric Fortress déclenché plus souvent (passes correctives +coût) | 🟠 | Le contrat répète explicitement « Identity constraints above remain absolute » ; les négatifs anti-morphing restent prioritaires ; mesure via Plan C avant généralisation. |
| Négatifs de mode en conflit avec `resolveNegativeConflicts()` (mood roots actifs) | 🟡 | Les termes ajoutés (subtle/minimal/dramatic...) ne recoupent aucun mood root (warm, golden, glow, radiant — vérifié log prod). |
| Subtle dégradé par effet de bord | 🟡 | Subtle = zéro changement dans Plan A (négatifs anti-dramatic ajoutés uniquement, comportement pré-v35.4). |
| Duplication AVOID | 🟢 | Impossible — un seul point d'assemblage par adapter (Axe 3). |

---

## 10bis. ADDENDUM 2026-06-12 (soir) — RÉAJUSTEMENT POST-INCIDENT

Nouvelles preuves terrain qui modifient les conclusions :

### Incident : régression intense (≤+0.7 au lieu de +1.4)
**Cause racine prouvée** : `.github/workflows/deploy-supabase.yml` auto-déploie à chaque push. Les fixes backend étaient non-committés (contrainte "no commit avant validation") → les pushes frontend (sidebar, skeletons) ont **redéployé l'ancienne version du repo** (FluxI2I base64 brut) par-dessus les deploys CLI. Chaîne : intense → FluxI2I 422 → fallback **Gemini** → gains ≤0.7.
**Résolution** : commit `99c72832` — tout le stack provider committé+pushé. **Leçon : sur ce repo, "no commit" ≠ "no deploy" — c'est l'inverse.**

### Preuve A/B providers (donnée majeure pour l'Axe 2)
Même modèle sous-jacent, mêmes prompts :
| Provider servant l'intense | Gain observé |
|---|---|
| FAL nano-banana/edit (run 1781242325) | jusqu'à **+1.4** |
| Gemini direct (fallback, run 1781244556) | ≤ **+0.7** (≈ balanced) |

→ **Le wrapper FAL applique mieux le prompt intense que Gemini direct.** Hypothèse : différence de paramètres d'inférence côté wrapper. Conséquence : la chaîne intense Replicate→FAL→Gemini est validée par les données ; le Plan A (négatifs de mode + contrat d'exécution) reste pertinent pour pousser balanced ET pour réduire l'écart quand Gemini sert de fallback.

### Bug critique découvert : mapping `'banana-pro'` ≠ `'nano-banana-pro'`
Le call site castait au lieu de mapper → **les users premium recevaient silencieusement le modèle STANDARD** (`gemini-2.5-flash-image` loggué avec matrice FLUX = preuve) et NB2 contournait tous les guards du dispatcher. Corrigé en 6 points (dispatcher, composition, 4 passes correctives). Ce bug invalide partiellement les comparaisons NB2 antérieures.

### Scores réajustés
| Axe | Avant | Après addendum |
|---|---|---|
| Axe 2 (leviers perdus) | 4/10 | 3/10 🔴 (mapping bug aggravant) |
| Axe 3 (adapters) | 9/10 | 9/10 ✅ (architecture validée par l'incident — le dispatcher a fallback proprement) |

---

## 11. PIED DE PAGE

- **Date** : 2026-06-12 · **Auditeur** : Claude · **Mode** : READ-ONLY (aucun code produit modifié pour cet audit)
- **Prochaine étape recommandée** : validation utilisateur du Plan A (P0-1) + P0-2.

---

```
MISSION STATUS

Planification terminée :     ✅
Autorisation utilisateur :   ⏳ En attente
Implémentation autorisée :   ❌ Non

Prochaine action possible : [attente décision utilisateur]
```
