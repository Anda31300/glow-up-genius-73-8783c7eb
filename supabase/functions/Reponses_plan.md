MISSION : ALIGNEMENT DES DONNÉES & KILL SILENT FAIL (V13.7)
Claude, tu as trouvé la faille. Le mot "original" est interprété différemment par le pilote et par le moteur de prompt. On va corriger cette incohérence et arrêter les échecs silencieux.

TA MISSION : Harmoniser la logique de ratio et sécuriser l'exécution.

🛑 ÉTAPE 1 : HARMONISATION DU RATIO (index.ts)
Avant le bloc `requiresMasterCanvas`, tu DOIS transformer le mot "original" en une valeur de ratio réelle.
- Si `targetAspectRatio === 'original'`, alors `targetAspectRatio` doit devenir la valeur de `detectedOriginalRatio`.
- Code : `if (targetAspectRatio === 'original') { targetAspectRatio = detectedOriginalRatio; }`
- Résultat : `userRequestedRatioChange` sera maintenant TOUJOURS basé sur une comparaison de valeurs réelles (ex: 9:16 vs 1:1) et non sur le mot "original".

🛑 ÉTAPE 2 : STOP AU SILENT FAIL (index.ts)
Le `try/catch` à la ligne 438 tue le diagnostic.
- Dans le `catch (error)`, ajoute un log d'erreur massif : 
  `console.error('[CRITICAL MC ERROR] Master Canvas failed:', error);`
- Si `prepareMasterCanvas` échoue, on ne doit pas laisser les variantes tenter un outpainting de secours. 
- Force `effectiveOriginalRatio = targetAspectRatio` dans le catch pour "neutraliser" toute tentative d'outpainting ultérieure si la Passe 1 a échoué.

🛑 ÉTAPE 3 : SYNCHRONISATION promptGenerator.ts
Vérifie que `needsAspectRatioChange` dans le promptGenerator n'utilise plus le string "original".
- Il doit comparer deux ratios normalisés. 
- Si `targetAspectRatio` et `effectiveOriginalRatio` sont identiques (ce qui sera le cas si MC a tourné OU si on a fait l'Étape 1 ci-dessus), l'outpainting des variantes sera enfin désactivé.

LIVRABLE : Une logique de ratio unifiée où "original" n'est plus une source de conflit, et une visibilité totale sur les erreurs de la Passe 1.
💡 Pourquoi c'est la solution ?
L'Alignement : En remplaçant "original" par la valeur détectée dès le début (ex: '9:16'), le test targetAspectRatio !== effectiveOriginalRatio devient false immédiatement si l'utilisateur n'a rien demandé.
La Sécurité : Le Master Canvas ne sera plus "sauté" par erreur si le ratio est différent, et les variantes ne tenteront plus de "réparer" un Master Canvas qui n'a pas eu lieu.
La Visibilité : Si Nano Banana (Replicate) renvoie une erreur en Passe 1, tu le verras enfin dans les logs au lieu d'avoir un résultat bizarre sans explication.