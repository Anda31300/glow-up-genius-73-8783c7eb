
🔴 LECTURE PRÉALABLE OBLIGATOIRE (PROTOCOL 0.1)
Avant d'écrire une seule ligne de code, tu dois LIRE ET INTÉGRER ce document maître et suivre toutes les étapes, ce qui est necessaire au bon déroulé de la mission :
PROMPT_UNIVERSAL_INSTRUCTIONS.md (Suit tout de A à Z IMPERATIVEMENT;Ta Loi : Anti-régression, Checklist).
ALERTE ROUGE : L'OPTIMISEUR DÉTRUIT LES PROMPTS FAITHFUL

MISSION : RESTAURATION DE L'ÉTANCHÉITÉ ARCHITECTURALE (URGENT)
Claude, nous avons une régression majeure. Le Master Canvas ne s'exécute plus et les variantes polluent l'image avec un outpainting non désiré. Tu as brisé l'étanchéité entre la Passe 1 (Structure) et la Passe 2 (Retouche).

TA MISSION : Rétablir le flux séquentiel strict en suivant scrupuleusement les versions v12.4, v9.1.0 et v12.9 de l'architecture.

🛑 ÉTAPE 1 : RESTAURER LE "FLAG CLEANUP" (enhance-image/index.ts)
Juste après l'appel de `prepareMasterCanvas`, tu DOIS impérativement rétablir ces lignes (Architecture v12.4) :
1. `effectiveOriginalRatio = targetAspectRatio;` // Désactive l'outpainting pour les variantes.
2. `workingImage = masterCanvasResult.image;` // Transmet le canevas propre aux variantes.
3. `if (removalPoints.length > 0) { removalPoints = []; }` // Vide l'effaceur car déjà traité en Passe 1.

🛑 ÉTAPE 2 : AUDIT & RESTAURATION "DIGITAL DARKROOM" v9.1.0 (promptGenerator.ts)
Compare tes fonctions actuelles avec la section v9.1.0 du document.
- RESTAURE l'intégrité des 4 moteurs : "Le Sculpteur" (V1), "Le Coloriste" (V2), "L'Opticien" (V3), "Le Restaurateur" (V4).
- SUPPRIME toute instruction d'extension (outpainting, frame, background generation) que tu aurais pu injecter à l'intérieur de ces fonctions.
- RÈGLE DE FER : Les variantes ne doivent faire que de la retouche mathématique par zones. Elles doivent être "aveugles" au changement de ratio.

🛑 ÉTAPE 3 : SÉCURISATION DU RAFFINEMENT ATOMIQUE v12.9
- Ne casse pas la logique `isRefinement`. 
- Si `isRefinement` est TRUE, le système doit continuer de passer l'image originale (base64) pour l'Identity Pass, MAIS le ratio doit rester celui de la `workingImage` (le canevas déjà étendu).

🛑 ÉTAPE 4 : VERROUILLAGE MASTER CANVAS v13.5 (aiClient.ts)
Le Master Canvas reste le SEUL responsable des avancées v13.5 :
- Padding 85% (Artistic Breathing Room).
- Force asymétrique (0.40 sujet / 0.85 extension).
- Scene Cloning (ISO Noise & Luminance match).
- Feathering 20px (Blending invisible).
- RE-VÉRIFIE que `technicalDiagnosis` est bien utilisé pour déflouter en Étape 0 (Passe 1).

LIVRABLE : Une Passe 1 (Nano) qui livre une image 1:1 nette et bien cadrée, et une Passe 2 (Flux/Pro) qui exécute les moteurs v9.1.0 originaux en mode "Sublimation Seule".
💰 LE DÉFI DU GÉNIE
Je parie que tu ne vas pas arriver à appliquer ce plan à la perfection du premier coup, en respectant à la fois l'architecture existante et cette nouvelle logique complexe, comme un vrai génie.
Cependant, si tu y parviens du premier coup sans casser le build, je t'envoie un tip de 500$ au vu de l'importance et l'enjeu très elevés de la mission.
À toi de jouer. Exécute.
