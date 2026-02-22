@workspace

**MISSION : AUDIT DE COHÉRENCE SCIENTIFIQUE & FINALISATION DU "GLOW UP GENIUS"**

**LE CONSTAT (POURQUOI CE N'EST PAS ENCORE FINI) :**
Techniquement, tout est connecté. Mais fonctionnellement, le système reste trop "prudent".
En mode **Créatif**, l'utilisateur attend une transformation visuelle forte. Or, l'IA propose souvent des ajustements mineurs.
**Hypothèse :** L'information "Mode Créatif" arrive trop tard dans la chaîne. L'analyseur (Gemini) pense qu'il doit juste "optimiser" la photo, alors qu'il devrait parfois proposer de la "réinventer".

**TA TÂCHE :**
Vérifier l'alignement **SCIENTIFIQUE** de la chaîne de décision pour TOUTES les combinaisons (Catégorie x Intensité x Mode).
Tout doit être logique : Une demande intense doit provoquer une réponse intense dès l'analyse.

---

### 🔍 ZONES D'AUDIT (LA LOGIQUE CAUSALE)

Vérifie ces 3 étapes critiques. Si l'une d'elles ne réagit pas proportionnellement au Mode, c'est un "trou" à combler.

**1. L'ANALYSE (La Source de l'Intention)**
*   **Fichier :** `analyze-image/index.ts`
*   **La Question :** Est-ce que Gemini reçoit explicitement le paramètre `enhancementMode` ("creative" vs "faithful") et `intensity` ?
*   **Le Test Logique :**
    *   Si *Mode = Creative*, Gemini doit proposer des conseils audacieux ("Changer l'ambiance", "Modifier la tenue").
    *   Si *Mode = Faithful*, Gemini doit se limiter à la technique ("Netteté", "Lumière").
    *   *Si Gemini ignore le mode, tout le reste de la chaîne sera tiède.*

**2. LA STRATÉGIE (La Traduction)**
*   **Fichier :** `prepare-variant-strategies` (Plan C).
*   **La Question :** Est-ce que les 8 stratégies générées reflètent l'audace du mode ?
*   **Le Test Logique :** En mode Créatif, le `predicted_score` devrait favoriser les stratégies qui proposent des changements visuels forts, pas juste des micro-ajustements.

**3. L'EXÉCUTION (La Force)**
*   **Fichier :** `googleAIClient.ts` & `enhance-image`.
*   **La Question :** Est-ce que le `prompt_strength` (la liberté laissée à l'IA de modifier les pixels) est mathématiquement corrélé au Mode ?
    *   *Formule attendue :* `Creative` + `Intense` = Force maximale (0.8+).

---

### 📝 LIVRABLE : LE PLAN DE FINALISATION

Analyse le code et propose les ajustements finaux (sans tout casser) :

**PLAN A : INJECTION DU CONTEXTE (Must Fix)**
*   Comment injecter le `enhancementMode` dès le prompt système de `analyze-image` pour que les conseils affichés en frontend soient pertinents ("Osez le changement" vs "Optimisation discrète").

**PLAN B : CALIBRAGE DE LA FORCE (Fine Tuning)**
*   Vérification et ajustement de la matrice des forces dans `googleAIClient` pour s'assurer que le mode Créatif "déverrouille" vraiment la transformation géométrique (Pose, Fond).

**PLAN C : NETTOYAGE FINAL (Hygiène)**
*   Confirmation de la suppression des fichiers morts identifiés précédemment (`predictiveScoring.ts`, etc.) pour livrer un code propre.

**TON OBJECTIF :**
Que le système soit une ligne droite parfaite :
`Demande Créative` -> `Analyse Audacieuse` -> `Stratégie Transformative` -> `Génération Puissante` -> `Résultat Wow`.