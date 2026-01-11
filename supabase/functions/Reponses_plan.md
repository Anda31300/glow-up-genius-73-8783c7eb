MISSION : MASTER CANVAS - UNIVERSAL OPTICAL RESTORATION & ARTISTIC PADDING
Claude, nous avons un problème de "pollution générative" : le Master Canvas redessine le sujet avec un aspect "plastique IA" au lieu de simplement le déflouter. De plus, le cadrage est "étouffé". 

TA MISSION : Transformer le Master Canvas en Hub de Restauration Optique Universel. S'applique à TOUTES les catégories.

🛑 ÉTAPE 1 : GÉOMÉTRIE "BREATHING ROOM" (TOUTES CATÉGORIES)
Le sujet est trop près des bords.
- Modifie `prepareMasterCanvas` : Applique un `SAFE_ZONE_MULTIPLIER = 0.85`. 
- L'image originale doit occuper au maximum 85% de la hauteur/largeur du canvas final. 
- Force un padding de sécurité ("Air") tout autour du sujet pour une composition photographique équilibrée.

🛑 ÉTAPE 2 : MATRICE DE FORCE ASYMÉTRIQUE (STRENGTH MASKING)
Nano Banana ne doit pas avoir la même force partout.
- ZONE SUJET (Originale) : Force = 0.40 (Restoration Only).
- ZONE EXTENSION (Outpainting) : Force = 0.85 (Generation).
Instruction : "Do NOT redraw the subject. Use optical deconvolution to recover sharpness from original pixels only."

🛑 ÉTAPE 3 : VOCABULAIRE SCIENTIFIQUE PAR CATÉGORIE (SCALING UNIVERSAL)
Remplace les instructions génériques par des termes de physique optique dans `getMasterCanvasInstructions` :

1. HUMAINS : 
   - "Restore epidermal translucency and subsurface scattering (SSS). Preserve vellus hair and unique skin topology. NO smoothing."
2. ANIMAUX : 
   - "Restore individual hair follicle definition using Kajiya-Kay shading. Preserve whisker roots and tapetum lucidum eye shine."
3. FOOD : 
   - "Enhance Maillard reaction accuracy and liquid surface tension. Restore micro-textures of fresh ingredients. NO plastic look."
4. PRODUITS : 
   - "Maintain Glass IOR (1.52) and Metal Fresnel reflections. Protect OCR text areas with 100% legibility lock."
5. ARCHITECTURE : 
   - "Preserve vanishing points and material-correct patina. Maintain structural line integrity without warping."

🛑 ÉTAPE 4 : CLONAGE DE SCÈNE (LOI DE FER)
- Instruction : "SCENE CLONING: Do not hallucinate a new environment. Sample the ISO noise, color temperature, and luminance of the original image. The extension must be a SEAMLESS CLONE of the original's atmospheric profile."

🛑 ÉTAPE 5 : OVERLAY "SMART-BYPASS"
- SI `isBlurry` : Pas d'overlay (on garde la version défloutée de Nano).
- SI `isSharp` : Overlay avec Feathering de 30px (pour protéger les pixels parfaits).

LIVRABLE : Un Master Canvas qui livre une image NETTE, BIEN CADRÉE et AUTHENTIQUE, prête pour la sublimation finale par les variantes.