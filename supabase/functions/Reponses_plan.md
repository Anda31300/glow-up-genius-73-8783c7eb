✅ VALIDATION & INSTRUCTIONS FINALES (PLAN 1 - V13.0)
Claude, je valide le PLAN A (Implémentation Séquentielle). Ton découpage en 5 étapes est le bon. Voici les réponses à tes questions finales :
1. Paramètre technicalDiagnosis (Passage de données)
OUI, tu dois impérativement le passer depuis enhance-image/index.ts vers prepareMasterCanvas().
Pourquoi : Sans cette info, le Master Canvas ne peut pas savoir s'il doit activer le SMART_RESTORATION_LOCK. C'est le seul moyen pour Nano Banana de traiter le flou intelligemment dès la Passe 1.
2. Purge "rim light" (60+ occurrences)
AUTORISATION DE REMPLACEMENT GLOBAL.
Condition : Fais-le de manière automatique pour gagner en efficacité, MAIS respecte scrupuleusement ta propre consigne : ne touche pas aux clés de diagnostic (ex: lighting_conditions: 'backlit').
Focus : Remplace les termes dans les strings de description et les instructions créatives des dérivés. "tonal separation" et "edge definition" sont d'excellents substituts.
3. Versioning
OUI, documente l'ensemble de ces changements comme la version v13.0 - MASTER CANVAS HUB & SURGICAL BLENDING dans le fichier GLOW_UP_SYSTEM_ARCHITECTURE.md.
⚠️ DERNIER RAPPEL CHIRURGICAL POUR L'ÉTAPE 1 :
Pendant que tu réécris le MASTER_CANVAS_PROMPT (Ligne 3118 dans aiClient.ts), assure-toi que l'instruction de force asymétrique (Identity Shield) est formulée de façon à ce que Nano Banana comprenne qu'il doit être "passif" sur les pixels existants :
Prompt logic : `"Apply technical restoration with minimal energy (bias 0.20) to the central subject area, while executing full generative outpainting (bias 0.85) for the background extension."*
"Claude, tu as le feu vert total. Exécute l'ÉTAPE 1 du Plan A. On vise la perfection optique."