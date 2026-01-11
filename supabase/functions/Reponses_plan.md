✅ RÉPONSES ET DIRECTIVES FINALES (V13.1)
Claude, ton diagnostic est parfait. Le Master Canvas a souffert d'un excès de liberté créative. Nous validons le PLAN A (Refonte Systémique) avec les précisions chirurgicales suivantes :
1. RÉPONSE AUX QUESTIONS D'EXÉCUTION
Question 1 (Plan A) : CONFIRMÉ. C'est la seule voie pour garantir la stabilité sur toutes les catégories.
Question 2 (Loi de Scène) : OUI, mets à jour le schéma de analyze-image pour inclure environment_type: 'indoor' | 'outdoor' | 'studio'. C'est plus robuste que de parser le texte. Passe cette info au Master Canvas.
Question 3 (Animaux) : OUI, ajoute l'instruction de texture : "If subject is an animal, prioritize Kajiya-Kay fur shading and restore individual hair follicle definition during deblurring."
2. AFFINAGE DES 3 LOIS DE FER (À INTÉGRER AU CODE)
LOI 1 : CONTINUITÉ DE SCÈNE (Strict Mode)
Le prompt ne doit plus dire "Generate grass or floor", il doit dire : "EXTEND CURRENT SCENE: Use the exact same environment type (${environment_type}). Clone and extend existing textures, colors, and materials. Hallucinating a different location is strictly forbidden."
LOI 2 : CONNEXION ANATOMIQUE (Structural Anchor)
Pour les êtres vivants, ajoute cette directive : "SUBJECT INTEGRITY: The visible subject is part of a unified body. If the original image is a close-up, the generated extension MUST connect anatomically (Neck to Torso, Torso to Limbs). No floating parts authorized."
LOI 3 : BIOMETRIC DEBLUR (Identity Shield v2)
Le "Facial Guard" précédent (strength 0.20) était trop faible pour réparer le flou.
Nouvelle règle : "Apply HIGH STRENGTH for deblurring original pixels (to restore sharpness), but ZERO CREATIVE FREEDOM for morphology (to preserve identity). Match the restored pixels' grain to the new outpainted areas."
3. SÉCURITÉ "YEUX & OREILLES" (Sacred Anchors)
Dans getMasterCanvasInstructions() pour les Animaux, ajoute ces verrous :
Ear Protection : "Ear tips and edges are SACRED. Do not crop, do not reshape." (Pour éviter la tête coupée).
Iris Lock : "Iris pigmentation and pupil shape are IMMUTABLE. Do not change eye color or reflection style."
📋 ORDRE D'EXÉCUTION POUR CLAUDE :
Backend (analyze-image) : Ajoute la détection environment_type.
Shared (aiClient.ts) : Refonte de getMasterCanvasInstructions avec les 3 Lois de Fer et les verrous catégoriels (Yeux/Oreilles/Anatomie).
Backend (enhance-image) : Assure-toi que toutes ces données (Diagnosis, environment_type) sont passées à prepareMasterCanvas.
Shared (aiClient.ts) : Intégration du fallback de détection du flou si sharpness est vague.
"Claude, avec ces instructions, tu transformes le Master Canvas en une forteresse de préservation. Exécute le PLAN A. On vise le One-Shot parfait."