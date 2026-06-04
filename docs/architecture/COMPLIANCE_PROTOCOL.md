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
AUDIT
↓
BUSINESS IMPACT GATE       ← est-ce nécessaire maintenant ?
↓
PROOF OF NECESSITY         ← impact si non corrigé ?
↓
PRE-COMPLIANCE             ← comment le faire proprement ?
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

## BUSINESS IMPACT GATE (obligatoire — avant toute implémentation)

Pour chaque item à implémenter, évaluer :

```
BUSINESS IMPACT GATE

Impact utilisateur réel :   [nul / faible / modéré / critique]
Impact revenu réel :        [nul / faible / modéré / critique]
Impact sécurité réel :      [nul / faible / modéré / critique]
Probabilité du risque :     [< 1% / 1-10% / 10-50% / > 50%]
Horizon temporel :          [aujourd'hui / semaine 1 / mois 1 / post-croissance]

Catégorie :
P0 = bloque le lancement
P1 = doit être fait avant croissance
P2 = peut attendre après les premiers utilisateurs
P3 = optimisation future

Décision : IMPLÉMENTER / REPORTER
```

**Règle absolue :** ne jamais proposer de corriger un P2/P3 avant qu'un P0/P1
validé dans le plan ne soit terminé.

**Contexte de lancement à toujours garder en tête :**
- Aucun utilisateur → probabilité d'attaque = quasi nulle
- Aucun trafic → problèmes de performance = théoriques
- Aucune charge → rate limiting = prématuré
- Aucun revenu → optimisations = post-lancement

---

## PROOF OF NECESSITY (obligatoire pour tout gap détecté)

Prouver qu'un gap DOIT être corrigé maintenant — pas seulement qu'il peut l'être.

```
PROOF OF NECESSITY

Gap identifié :    [description]

Impact si non corrigé :
  - Scénario concret : ...
  - Qui est affecté : ...
  - Quand : ...

Probabilité réelle :    [%] — justification
Conséquence business :  [perte revenu / perte utilisateur / faille légale / crash]

Décision :
  ✅ Corriger maintenant — car [raison spécifique]
  ⏳ Reporter à [P1/P2/P3] — car [raison spécifique]
```

**Distinction fondamentale :**
- Ingénieur : "Est-ce qu'on peut le faire ?" → faisabilité
- Tech lead : "Est-ce qu'on doit le faire maintenant ?" → nécessité

Un gap sans PROOF OF NECESSITY ne génère aucune action.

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

## PROTOCOLE POST-RESOLUTION — 4 agents parallèles

Déclencher automatiquement après chaque sprint de corrections issu d'un rapport d'audit.

### Étape 1 — Vérification croisée (4 agents parallèles)

| Agent | Mission |
|-------|---------|
| **Audit-Source** | Vérifier item par item si la résolution est EFFECTIVE (grep dans le code, pas juste "on l'a fait") |
| **Regression** | Vérifier que chaque changement n'a PAS cassé de fonctionnalité existante |
| **Type-Safety** | `tsc --noEmit` + vérifier que les nouvelles interfaces sont cohérentes avec les existantes |
| **Cross-Module** | Vérifier les connexions inter-modules (SSE events, props, state, DB queries) |

### Étape 2 — Scoring before/after

- Documenter le score AVANT (rapport d'audit original)
- Évaluer le score APRÈS avec les mêmes critères
- Justifier le delta avec des preuves (lignes de code, grep results)
- Si delta < +0.5 → questionner si la résolution était suffisante

### Étape 3 — Détection de conflits générés

```
- [ ] Nouveau champ SSE → optionnel (`field?: type`) avec fallback frontend ?
- [ ] Mutation d'état existant → modifié ou seulement ajouté ?
- [ ] Changement scoring → calculateRefinementGoal() impacté ?
- [ ] Changement UI → 3 vues (carousel, DetailsTab, ScoreBreakdown) cohérentes ?
- [ ] Changement i18n → 6 langues à jour ?
- [ ] Changement backend → SSE handler frontend reçoit le nouveau champ ?
- [ ] Suppression de code → aucun consommateur n'en dépendait ?
```

### Étape 4 — Recherche experte (si domaine spécialisé)

| Domaine | Source | Quoi chercher |
|---------|--------|---------------|
| Scoring/ML | arXiv, Gemini docs | Multi-criteria scoring best practices |
| Image Processing | Replicate docs, FLUX/Nano | Paramètres optimaux, edge cases |
| SSE/Streaming | MDN EventSource, Supabase | Reconnexion, timeout, format |
| Security/DB | OWASP, Supabase RLS | Race conditions, atomic ops |
| i18n | MDN Intl, CLDR | Pluralization, RTL |

Toute recherche externe résumée en ≤5 lignes AVANT application au code.

### Étape 5 — Rapport de vérification

Produire `VERIFICATION_[SCOPE].md` dans `docs/audits/` :
- Scorecard before→after par axe
- Items résolus avec preuve
- Items NON résolus avec plan exact
- Anticipation des conflits pour les prochaines résolutions
- Matrice Pareto (P0/P1/P2)

### Anti-patterns post-résolution

- ❌ "On a commité, c'est bon" → Vérifier que le changement est EFFECTIF dans le code
- ❌ Résoudre un problème et en créer un autre → Checklist conflits OBLIGATOIRE
- ❌ Oublier les 6 langues i18n → Toute modif i18n = 6 fichiers simultanément
- ❌ Champs SSE non-optionnels → TOUJOURS `field?: type` pour backward compat
- ❌ Modifier le scoring sans vérifier `calculateRefinementGoal()` → Cascade check
- ❌ "Probablement résolu" sans grep de confirmation → Preuve ou rien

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
