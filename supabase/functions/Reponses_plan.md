MISSION : MASTER CANVAS - EMERGENCY RECTIFICATION (V13.3)
Claude, le résultat précédent est un échec : le carré de l'original est visible (seams) et le sujet est resté flou. On a recollé le flou par-dessus la réparation.

TA MISSION : Appliquer ces 3 mesures de survie immédiatement.

🛑 CORRECTIF 1 : L'OVERLAY CONDITIONNEL (CRITIQUE)
Dans `aiClient.ts`, modifie la logique de l'Étape 7 (Overlay) :
- SI `technicalDiagnosis.sharpness !== 'sharp'` (Image floue) : 
  → INTERDICTION de faire l'Overlay de l'image originale. 
  → On garde 100% du résultat de Nano Banana (Passe 1). C'est lui qui détient la version nette.
- SI l'image est déjà nette : Garde l'Overlay pour protéger les pixels originaux.

🛑 CORRECTIF 2 : SÉCURITÉ ANTI-COUTURE (SMART BLENDING)
Le carré est visible car le feathering est trop étroit.
- Augmente le `featherSize` à 40px minimum pour les cas de flou.
- Ajoute une directive `COLOR_MATCHING` dans le prompt de Nano : "Ensure the generated background matches the noise grain and luminance of the original central subject perfectly to hide the transition."

🛑 CORRECTIF 3 : RE-CALIBRAGE DU STRENGTH BIAS
Le "0.20" sur le visage empêche Nano de réparer le flou.
- Modifie la directive : "If image is BLURRY, use HIGH ENERGY (strength 0.65) on original pixels ONLY for DEBLURRING. Use ZERO energy for morphology changes. Keep the face shape, but make it sharp."

🛑 CORRECTIF 4 : PURGE DES YEUX (IRIS PROTECTION)
Puisque les variantes ont changé la couleur des yeux :
- Dans `promptGenerator.ts`, section `Faithful`, injecte en ÉTAGE -1 : "STRICT IRIS PROTECTION: Use original pixel colors for the eyes. Any eye color change (e.g., Brown to Blue) is a CRITICAL FAILURE. Preserve iris melanin."

LIVRABLE : Une Passe 1 qui livre une image NETTE et SANS BORDURES VISIBLES aux variantes.