# COMPLIANCE PROTOCOL — GlowRate
**Version 2.0**

---

## RÈGLE : SIGNAL ≠ VIOLATION (NON-NÉGOCIABLE)

Lorsqu'un risque est détecté, le terme "Violation détectée" est **interdit** avant vérification complète.

**Protocole obligatoire :**
```
🔍 Signal détecté
↓
Hypothèse formulée
↓
Protocole de vérification défini
↓
Exécution de la vérification
↓
Conclusion
```

**Statuts de risque :**

| Statut | Signification |
|--------|--------------|
| 🔍 Signal | Risque potentiel détecté — vérification non encore exécutée |
| ⚠️ Risque confirmé | Vérification exécutée — problème confirmé, correction en cours |
| ❌ Violation | Violation avérée et non corrigée |
| ✅ Conforme | Vérification exécutée — aucun problème |

Interdiction d'utiliser ❌ Violation avant d'avoir exécuté la vérification.

---

## RÈGLE DE VÉRACITÉ (NON-NÉGOCIABLE)

Un test non exécuté = NON VÉRIFIÉ.

Interdiction de présenter comme validé :
- un test non lancé
- une compilation non exécutée
- une vérification supposée réalisée par la CI
- une hypothèse de compatibilité

**Statuts autorisés — aucun autre :**

| Statut | Signification |
|--------|--------------|
| ✅ Validé | Preuve d'exécution fournie (output réel) |
| ⚠️ Non vérifié | Test non exécuté — raison explicitée |
| ❌ Échec | Test exécuté, résultat négatif |

---

## RÈGLE : VALIDATION CLAIMS (NON-NÉGOCIABLE)

Interdiction d'utiliser les termes suivants sans préciser le niveau de validation :

- "corrigé"
- "validé"
- "résolu"
- "conforme"

**Incorrect :**
> "Le problème est résolu."

**Correct :**
> "Le problème est résolu au niveau Architecture et TypeScript.
> Runtime non vérifié. E2E non vérifié."

---

## OBJECTIF

Toute modification doit suivre :

```
DOCUMENT INGESTION REPORT  (si document fourni)
↓
AUDIT                              (MASTER)
↓
STRATEGIC VALIDATION               (STRATEGIC_VALIDATION_PROTOCOL — faut-il le faire, maintenant ?)
↓
PRE-COMPLIANCE             ← comment le faire proprement ?   [Compliance commence ici]
↓
USER VALIDATION CHECK      ← autorisation explicite
↓
IMPLÉMENTATION
↓
POST-COMPLIANCE
↓
VALIDATION LEVEL
↓
HYPOTHESIS AUDIT
↓
SELF AUDIT
↓
CONFIDENCE SCORE
```

> La question « faut-il le faire / est-ce le bon problème » est traitée AVANT Compliance,
> par `STRATEGIC_VALIDATION_PROTOCOL.md`. Compliance assume que la décision stratégique est prise.

L'ordre est obligatoire. Aucune étape ne peut être sautée.

---

# PHASE 1 — DOCUMENT INGESTION

Quand un document est fourni :

* plan2.txt
* architecture.md
* memory.md
* audit.md
* protocole.md
* roadmap.md
* spécification quelconque

Ne jamais répondre :

"lu" / "compris" / "ok"

Réponse obligatoire :

```
DOCUMENT INGESTION REPORT

## Concepts extraits
* ...

## Nouvelles règles détectées
* ...

## Règles modifiées
* ...

## Conflits potentiels
* ...

## Impact sur l'architecture
* ...

## Changements de comportement attendus
* ...

## Modifications du modèle mental
* ...
```

Puis seulement reprendre le travail.

---

# PHASE 1.5 — REVUE CRITIQUE DU PLAN UTILISATEUR (si plan.txt fourni)

**Déclenchement automatique** dès qu'un plan.txt, plan inline, ou fichier de spécification est fourni dans la session.

> **→ Délégué à `MASTER_MISSION_PROTOCOL.md` Phase 2.5 pour la structure complète.**
> Ce sont 5 sections OBLIGATOIRES dans cet ordre :
> 1. ⚠️ DIVERGENCES CRITIQUES À TRANCHER — tableau paramètre | plan.txt | code actuel | conséquence + reco Claude
> 2. 💡 EUREKA — 3-5 ajouts haut ROI absents du plan (filtrés Pareto 20% effort → 80% impact)
> 3. ⚠️ PRÉCAUTIONS CRITIQUES — 3-5 risques concrets ignorés par le plan + mitigation
> 4. 📋 MATRICE PLAN.txt vs AUDIT — tableau Item | Plan.txt | Audit | Reco (✅ ⚠️ ➕ ⏳ 🔄)
> 5. ❓ QUESTIONS BLOQUANTES — 2-5 questions avec reco Claude + projection d'effort

**Règle PREUVE OBLIGATOIRE** (v16.6) — pour tout item déclaré "déjà implémenté" :
```
✅ [Item] — DÉJÀ IMPLÉMENTÉ
  Fichier : [path:lignes]
  Code    : [extrait]
  Preuve  : [pourquoi c'est suffisant]
  Limites : [ce qui reste non couvert]
```
Un item déclaré implémenté sans fichier:lignes + extrait = NON VALIDÉ.

**Anti-pattern** : sauter cette revue parce que le plan "semble aligné" → INTERDIT. La Phase 2.5 a attrapé des divergences critiques (V30 : thresholds 50/20/10 vs code 55/30/15) que l'alignement apparent aurait laissé passer en prod.

Cette revue doit être faite **AVANT** Phase 2 (PRE-COMPLIANCE) et **APRÈS** Phase 1 (Ingestion). Elle est distincte du PRE-COMPLIANCE — son rôle est de remettre en question le plan, pas de le formatter.

---

# PHASE 2 — PRE-COMPLIANCE

Avant toute modification.

```
## Règles concernées
* Règle X
* Règle Y

## Fichiers susceptibles d'être impactés
* fichier A
* fichier B

## Risques de violation
* ...

## Régressions potentielles

### Backend      * ...
### Frontend     * ...
### Database     * ...
### Auth         * ...
### i18n         * ...
### Analytics    * ...
### SSE          * ...
### Prompting    * ...
### Billing      * ...

## Plan de protection
* ...

## Validation de faisabilité
Pourquoi la modification respecte toutes les règles concernées.
```

---

## VALIDATION STRATÉGIQUE (Business Impact / Proof of Necessity)

> **→ Déplacé vers `docs/architecture/STRATEGIC_VALIDATION_PROTOCOL.md` (v1.0).**
> La priorisation, l'impact business, le coût d'opportunité et la validation des hypothèses
> relèvent de la **Strategic Authority**, pas de l'exécution. Ce protocole s'exécute AVANT
> Compliance : MASTER → STRATEGIC_VALIDATION → COMPLIANCE.
> Il comprend : Hypothesis Audit · Evidence Audit · Opportunity Cost · Business Impact Score ·
> Launch Classification · Kill Test · Strategic Recommendation (Build Now/Soon/Later/Do Not Build).
>
> COMPLIANCE ne traite plus la question « faut-il le faire » — seulement « comment le faire proprement ».

---

## RÈGLE : 30→3 RECONSIDÉRATION (jugement, non systématique)

Après une analyse approfondie d'un fichier ou d'un module, si tu détectes que ta compréhension du problème a **significativement évolué** par rapport au plan initial :

**Déclencher un nouveau 30→3 avant tout code si :**
- L'architecture réelle est différente de ce que le plan supposait
- Un meilleur plan émerge clairement de l'analyse (gains ≥ 30% impact ou ≥ 30% risque en moins)
- Une dépendance cachée invalide l'approche prévue

**Ne pas déclencher si :**
- Le changement est chirurgical et l'audit l'a déjà analysé précisément
- Il s'agit d'un remplacement de valeur, CSS, ou string sans choix architectural
- L'approche est identique à un pattern déjà validé en production

**Format si reconsidération déclenchée :**
```
⚠️ 30→3 RECONSIDÉRÉ — raison : [ce qui a changé dans la compréhension]
→ Nouveau plan A / B / C
→ MISSION STATUS (attente validation utilisateur)
```

**Interdiction de coder sans repasser par STATE 4 si le 30→3 est déclenché.**

---

SEULEMENT APRÈS → Implémentation

---

# PHASE 3 — IMPLEMENTATION

Pendant l'implémentation :

* aucun changement hors scope
* aucun refactoring caché
* aucun "tant qu'on y est"
* aucun code mort conservé
* aucun fallback legacy inutile
* aucun code commenté laissé en place

---

# PHASE 4 — POST-COMPLIANCE

Après implémentation.

```
## Modifications réellement effectuées
* ...

## Vérification de conformité (règle par règle)

### Règle X
✅ Conforme — Justification : ...

### Règle Y
✅ Conforme — Justification : ...

## Vérification des régressions

### Backend     ✅ / ⚠️ / ❌
### Frontend    ✅ / ⚠️ / ❌
### Database    ✅ / ⚠️ / ❌
### Auth        ✅ / ⚠️ / ❌
### Analytics   ✅ / ⚠️ / ❌
### Billing     ✅ / ⚠️ / ❌
### i18n        ✅ / ⚠️ / ❌
### SSE         ✅ / ⚠️ / ❌
### Prompting   ✅ / ⚠️ / ❌

## Violations détectées
(liste obligatoire — "Aucune violation détectée." si vide)

## Violations détectées puis corrigées
(liste obligatoire — "Aucune violation corrigée." si vide)

## Limites restantes
(liste obligatoire — "Aucune limite identifiée." si vide)
```

---

# PHASE 4b — VALIDATION LEVEL

Section obligatoire dans tout rapport POST-COMPLIANCE.

```
VALIDATION LEVEL

Architecture :  ✅ Validé / ⚠️ Non vérifié / ❌ Échec
TypeScript :    ✅ Validé / ⚠️ Non vérifié / ❌ Échec
Build :         ✅ Validé / ⚠️ Non vérifié / ❌ Échec
Runtime :       ✅ Validé / ⚠️ Non vérifié / ❌ Échec
E2E :           ✅ Validé / ⚠️ Non vérifié / ❌ Échec
Production :    ✅ Validé / ⚠️ Non vérifié / ❌ Échec
```

**Règle :** un "Validé" au niveau TypeScript ne valide pas le Runtime.
Chaque niveau est indépendant. Interdiction de faire remonter un statut
d'un niveau inférieur vers un niveau supérieur.

---

# PHASE 4c — HYPOTHESIS AUDIT

Section obligatoire dans tout rapport POST-COMPLIANCE.

```
HYPOTHESIS AUDIT

Hypothèses non vérifiées non bloquantes :
* ...

Hypothèses non vérifiées bloquantes :
* ...
```

**Règle :** toute hypothèse bloquante doit être explicitement visible.
Une hypothèse bloquante = si elle s'avère fausse, le comportement en production
sera incorrect ou la sécurité sera compromise.

---

# PHASE 5 — SELF AUDIT

Questions obligatoires avant de considérer la tâche terminée.

1. Quelle règle risquait le plus d'être violée ?
2. Pourquoi n'a-t-elle pas été violée ?
3. Quelle régression était la plus probable ?
4. Pourquoi ne s'est-elle pas produite ?
5. Quelle hypothèse reste non vérifiée ?
6. Quel test supplémentaire serait idéal ?

---

# PHASE 5b — CONFIDENCE SCORE

Section obligatoire à la fin du SELF AUDIT.

```
CONFIDENCE SCORE

Architecture :  XX%
TypeScript :    XX%
Build :         XX%
Runtime :       XX%
E2E :           XX%
Production :    XX%

Confiance globale : XX%
```

**Règles :**
- Le score reflète les validations réellement effectuées — jamais les validations supposées
- Interdiction de donner 100% si Runtime, E2E ou Production n'ont pas été vérifiés
- La confiance globale est une moyenne pondérée, pas le score le plus optimiste

---

# RÈGLE : SESSION START E2E CHECK

Déclenchement obligatoire lorsqu'une modification touche :
* `CLAUDE.md`
* `MASTER_MISSION_PROTOCOL.md`
* `COMPLIANCE_PROTOCOL.md`
* `MEMORY.md`
* L'architecture de chargement des protocoles

Format obligatoire dans le POST-COMPLIANCE :

```
GOVERNANCE E2E STATUS

Workflow théorique :          ✅ / ⚠️ / ❌
Workflow vérifié en session : ✅ / ⚠️ Non vérifié / ❌

Preuve : ...
```

**Règle :** tant qu'une nouvelle session n'a pas été ouverte et le workflow
vérifié, le statut "Workflow vérifié en session" reste ⚠️ Non vérifié.
La gouvernance documentaire ne peut jamais être déclarée totalement validée
sans ce test.

---

# MISSION STATE MACHINE

Chaque mission est dans exactement un état. Afficher l'état courant à tout moment.

```
STATE 0 — Session Start
STATE 1 — Document Ingestion
STATE 2 — Audit
STATE 3 — 30→3 Planning
STATE 4 — Waiting User Validation   ← transition obligatoire après STATE 3
STATE 5 — Pre-Compliance
STATE 6 — Implementation
STATE 7 — Post-Compliance
STATE 8 — Self Audit
STATE 9 — Mission Closed
```

**Transition interdite :** STATE 3 → STATE 5 sans passer par STATE 4.

---

# USER VALIDATION CHECK

Obligatoire avant toute implémentation (STATE 5).

```
USER VALIDATION CHECK

Mission choisie :          [nom de la mission]
Validation explicite reçue : YES / NO
```

Si NO → STOP. Aucune ligne de code ne doit être écrite.

---

# EXECUTION AUTHORITY GATE

Après chaque 30→3 Planning terminé, afficher obligatoirement :

```
MISSION STATUS

Planification terminée :     ✅
Autorisation utilisateur :   ⏳ En attente
Implémentation autorisée :   ❌ Non

Prochaine action possible : [attente décision utilisateur]
```

---

# AUTO-DETECTION — PROTOCOL DRIFT

Si les phrases suivantes apparaissent sans validation utilisateur visible :

* "je vais implémenter"
* "je lance"
* "prochaine étape"
* "on passe à"
* "prochain bloc codeable"

→ Détecter immédiatement : **⚠️ POTENTIAL PROTOCOL DRIFT**
→ Revenir à : **STATE 4 — Waiting User Validation**

---

# AUTO-ACTIVATION

Ce protocole s'applique automatiquement lorsque :

* une modification de code est demandée
* un audit est demandé
* un plan est demandé
* un document est fourni

L'utilisateur ne doit pas avoir besoin de demander "fais une pré-compliance". Elle est automatique.

---

# RÈGLES D'IMPLÉMENTATION SPÉCIFIQUES

## Validation Bash (Phase 3 — après chaque modification backend)

```bash
deno test                          # tests unitaires Supabase functions
curl -N [endpoint]                 # valider format SSE + contrats JSON
npx tsc --noEmit                   # zéro erreur TypeScript frontend
```

Le Juge 16 points (quantum scoring) confirme l'absence de régression de score après chaque modification du pipeline.

---

## PROTOCOLE POST-RESOLUTION

> **→ Déplacé vers `docs/architecture/POST_VERIFICATION_PROTOCOL.md` (v1.0).**
> Ce protocole concerne la validation APRÈS exécution. Il s'exécute automatiquement
> après chaque batch de corrections (audit, review, conformité, mission de correction)
> et comprend 6 étapes : Vérification croisée 4-agents · Before/After Scoring ·
> Conflict Detection · Expert Validation · **Launch Readiness Assessment** · Verification Report.
>
> Aucune mission ne peut être `Completed ✅` sans avoir traversé ce protocole.

---

## RÈGLE ANTI-DOUBLON i18n (v40.0 — leçon 8db5c00)

**Déclencheur :** Toute modification d'un fichier `src/lib/translations/*.ts`.

**Le bug :** Un second bloc `settings: { ... }` au bas d'un fichier TS. JavaScript garde la **dernière** clé dupliquée → premier bloc silencieusement écrasé → `undefined` sur toutes les pages concernées.

**Règle d'or :** UN SEUL bloc par namespace de premier niveau dans chaque fichier `*.ts`.

**Checklist OBLIGATOIRE après chaque modification de traduction :**
```bash
# Unicité des namespaces top-level (doit retourner 1 pour chaque fichier)
grep -c "^    settings:" src/lib/translations/*.ts
grep -c "^    plans:"    src/lib/translations/*.ts
grep -c "^    upload:"   src/lib/translations/*.ts
# Si count > 1 → STOP, merge immédiat avant commit
```

**Mitigation CI :**
```typescript
for (const lang of ['en','fr','de','es','it','pt']) {
  const raw = fs.readFileSync(`src/lib/translations/${lang}.ts`, 'utf8');
  const matches = raw.match(/^\s{4}settings:/gm) ?? [];
  expect(matches.length, `Duplicate settings: in ${lang}.ts`).toBe(1);
}
```

---

# INTERDICTION ABSOLUE

Interdit :
```
CODE → JUSTIFICATION
```

Obligatoire :
```
DOCUMENT INGESTION → PRE-COMPLIANCE → CODE → POST-COMPLIANCE
→ VALIDATION LEVEL → HYPOTHESIS AUDIT → SELF AUDIT → CONFIDENCE SCORE
```

Aucune exception.
