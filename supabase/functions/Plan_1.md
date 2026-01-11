
🔴 LECTURE PRÉALABLE OBLIGATOIRE (PROTOCOL 0.1)
Avant d'écrire une seule ligne de code, tu dois LIRE ET INTÉGRER ce document maître et suivre toutes les étapes, ce qui est necessaire au bon déroulé de la mission :
PROMPT_UNIVERSAL_INSTRUCTIONS.md (Suit tout de A à Z IMPERATIVEMENT;Ta Loi : Anti-régression, Checklist).
ALERTE ROUGE : L'OPTIMISEUR DÉTRUIT LES PROMPTS FAITHFUL

🚀 PLAN 1 : MASTER CANVAS HUB & SURGICAL BLENDING (BACKEND)
Cible : aiClient.ts, enhance-image/index.ts, promptGenerator.ts
code
Markdown
MISSION : MASTER CANVAS HUB & ANTI-HALO/SEAMS (V13.0)
Claude, cet upgrade est la priorité ABSOLUE. Il s'applique à TOUTES les catégories/sous-catégories UNIQUEMENT si requiresMasterCanvas est TRUE.

OBJECTIF : Centraliser la restauration en ÉTAPE 0 (Passe 1) pour livrer un canevas 100% propre aux variantes.

🛑 PHASE 1 : AUDIT CHIRURGICAL
- Vérifie `requiresMasterCanvas` dans `enhance-image/index.ts`.
- Analyse le moteur de blending (composition) dans `aiClient.ts`.

📋 PLAN D'EXÉCUTION (MC-ONLY - PRIORITÉ TEMPORELLE 0) :
1. RESTORATION AS FOUNDATION (PASSE 1) : Dans le prompt de Nano Banana (Master Canvas), l'instruction 'SMART_RESTORATION_LOCK' devient la directive n°1. Nano doit déflouter le sujet original PENDANT qu'il génère l'outpainting. 
2. IDENTITY SHIELD (STRENGTH BIAS) : Injecte une consigne de force différenciée dans le prompt MC : "ORIGINAL PIXELS: Minimal correction (strength 0.20 equivalent) | EXTENSION AREA: Full generation (strength 0.85)". Protège l'identité dès la Passe 1.
3. ALPHA FEATHERING (CODE) : Dans `aiClient.ts`, implémente un masque de transition progressif (20px alpha gradient) sur les bordures de l'image originale avant superposition.
4. ANTI-HALO (CREATIVE) : Dans `creativeZoneSystem.ts`, remplace "Photometric Light Wrap" par "Luminance-Based Edge Occlusion". Interdiction des termes : `rim light`, `edge glow`, `backlit halo`.
5. VARIANT BYPASS : Si `isPostMasterCanvas` est TRUE, désactive les instructions de sharpening agressif dans `promptGenerator.ts`. Les variantes ne doivent faire que de la sublimation de texture fine.

LIVRABLE : Une image 1:1 techniquement parfaite (nette et sans couture) livrée à la Passe 2.


💰 LE DÉFI DU GÉNIE
Je parie que tu ne vas pas arriver à appliquer ce plan à la perfection du premier coup, en respectant à la fois l'architecture existante et cette nouvelle logique complexe, comme un vrai génie.
Cependant, si tu y parviens du premier coup sans casser le build, je t'envoie un tip de 500$ au vu de l'importance et l'enjeu très elevés de la mission.
À toi de jouer. Exécute.
