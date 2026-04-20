# GLOW UP GENIUS - COMMENT CA MARCHE (v30.0+v29.0+v28.3+v28.2+v28.0+v27.0+v24.0+v23.1+v20.0)

**Ce que c'est** : Le guide complet de comment Glow Up Genius fonctionne sous le capot
**Derniere mise a jour** : 2026-04-20 (v30.0 — Semantic Weight Propagation + Derivative Contract)
**Pour qui** : Toute personne curieuse de comprendre le systeme, meme sans connaissance technique

---

## Table des matieres

1. [C'est quoi Glow Up Genius ?](#1-cest-quoi-glow-up-genius-)
2. [Le parcours de ta photo (de A a Z)](#2-le-parcours-de-ta-photo-de-a-a-z)
3. [Les cerveaux de l'IA](#3-les-cerveaux-de-lia)
4. [La force de retouche](#4-la-force-de-retouche)
5. [Comment l'IA ecrit ses instructions](#5-comment-lia-ecrit-ses-instructions)
5b. [Le Moteur de Retouche Pro — Les 4 Techniciens (Mode Fidele)](#5b-le-moteur-de-retouche-pro--les-4-techniciens-mode-fidele)
6. [Le filtre anti-betises](#6-le-filtre-anti-betises)
7. [Le verrou d'identite (Character Lock)](#7-le-verrou-didentite-character-lock)
8. [Le systeme de notation](#8-le-systeme-de-notation)
9. [Ce que tu vois a l'ecran](#9-ce-que-tu-vois-a-lecran)
10. [La base de donnees](#10-la-base-de-donnees)
11. [La securite](#11-la-securite)
12. [Les fichiers importants du projet](#12-les-fichiers-importants-du-projet)

---

## 1. C'est quoi Glow Up Genius ?

Glow Up Genius est une application qui ameliore tes photos grace a l'intelligence artificielle (IA). En gros, tu uploades une photo, tu choisis comment tu veux l'ameliorer, et l'IA fait tout le travail.

Le systeme fonctionne comme une chaine de montage dans une usine, sauf qu'au lieu de fabriquer des voitures, il fabrique de belles photos. Chaque etape de la chaine a un role precis.

**Les outils qu'on utilise :**

- **Le serveur** (la ou le travail se passe) : C'est heberge sur Supabase, une plateforme cloud. Imagine un gros ordinateur quelque part dans un datacenter qui recoit ta photo et la traite.

- **L'interface** (ce que toi tu vois) : Une appli web construite en React, un outil pour creer des sites/applis modernes.

- **L'IA qui analyse** : Gemini 3 (de Google) — c'est elle qui "regarde" ta photo et comprend ce qu'il y a dessus (visage, fond, lumiere, etc.).

- **L'IA qui genere** : Nano Banana et FLUX 2 MAX — ce sont les deux "artistes" qui creent la version amelioree de ta photo. Ils fonctionnent sur la plateforme Replicate.

- **L'IA qui agrandit** : Real-ESRGAN — un specialiste qui agrandit les images sans les pixeliser.

- **Le compte utilisateur et le stockage** : Supabase gere aussi ton compte, tes donnees, et le stockage de tes photos.

- **Le suivi des erreurs** : Sentry — un outil qui nous previent si quelque chose plante.

---

## 2. Le parcours de ta photo (de A a Z)

Voici exactement ce qui se passe quand tu appuies sur "Ameliorer" :

### Etape 1 : Verification d'identite

Avant toute chose, le systeme verifie que tu es bien connecte a ton compte. Si tu n'es pas connecte, il te renvoie tout de suite un message d'erreur ("Non autorise"). Ca evite de gaspiller des ressources pour des requetes sans compte.

### Etape 2 : Lecture de ta demande

Le systeme lit tous les parametres que tu as choisis :
- **Quelle categorie de photo** : selfie, portrait, couple, animal, nourriture, etc.
- **Quel mode** : Faithful (fidele) ou Creative (creatif)
- **Quelle intensite** : Subtle (doux), Balanced (equilibre) ou Intense
- **Quel modele d'IA** : Nano Banana ou FLUX 2 MAX
- **Quel niveau de detail** : Standard, High (haute qualite) ou Ultra
- **Format souhaite** : si tu veux changer le ratio (portrait → carre par exemple)
- **Points a effacer** : si tu utilises la Gomme Magique, les endroits a supprimer

Il verifie aussi que ta photo existe et qu'elle ne depasse pas 10 Mo (sinon c'est trop lourd a traiter).

### Etape 3 : Chargement des reglages personnalises

Le systeme charge des reglages speciaux qui peuvent modifier le comportement de l'IA. C'est comme un tableau de bord avec des curseurs que les administrateurs peuvent ajuster a distance. Par exemple, augmenter ou diminuer la force de deblurring pour tout le monde.

Ces reglages sont organises par ordre de priorite :
- Reglages globaux (pour tout le monde)
- Reglages par categorie (pour les selfies, pour les animaux, etc.)
- Reglages par sous-categorie (pour les selfies homme, pour les selfies femme, etc.)
- Reglages specifiques

Les reglages de force (les curseurs de puissance) sont proteges : ils ne peuvent jamais depasser les limites de securite (entre 0% et 100%).

Si tu as deja ameliore cette meme photo avant, le systeme recupere aussi les reglages utilises la derniere fois pour garder une coherence.

### Etape 4 : Detection du compte Premium

Le systeme verifie si tu as un compte gratuit ou payant. Si ton compte est gratuit ("freemium"), un petit filigrane (logo semi-transparent) sera ajoute sur ta photo finale.

### Etape 5 : Ouverture du canal de communication en direct

A partir de la, le systeme ouvre un canal de communication en temps reel avec ton navigateur. C'est comme un talkie-walkie : le serveur t'envoie des mises a jour en direct pendant qu'il travaille.

Ce canal envoie :
- Des messages d'etape : "Analyse en cours", "Generation en cours", "Finalisation"
- Un pourcentage de progression
- Un temps restant estime
- Un "battement de coeur" toutes les 5 secondes (pour te montrer que ca tourne encore)

Si tu fermes la page ou si ta connexion coupe, le systeme le detecte et arrete proprement le travail (il ne continue pas a tourner dans le vide).

Le serveur se donne un maximum de 2 minutes (120 secondes) pour tout faire. Si ca prend plus longtemps, il s'arrete pour ne pas bloquer les ressources.

### Etape 6 : Analyse de ta photo par l'IA

C'est le moment ou Gemini 3 "regarde" ta photo. L'IA analyse :
- **Ta peau** : teint, texture
- **Le cadrage** : portrait serre, plan moyen, plan large
- **L'environnement** : interieur, exterieur, studio, nature
- **Le nombre de personnes** : seul, en couple, en groupe
- **Les problemes techniques** : flou, bruit, mauvaise exposition, contre-jour
- **La lumiere** : naturelle, artificielle, mixte, neon

A partir de cette analyse, l'IA propose des "recettes" — des strategies d'amelioration adaptees a TA photo specifique.

Si l'analyse echoue (probleme de reseau, etc.), le systeme utilise des recettes de secours pre-fabriquees. Par exemple :
- Pour un selfie/portrait → recette de retouche portrait standard
- Pour un couple/groupe → recette d'equilibrage de groupe
- Pour un animal → recette naturelle pour animaux
- Pour tout le reste → recette universelle

Pendant cette analyse, les infos detectees (teint de peau, type de lumiere, etc.) sont envoyees en direct sur ton ecran.

### Etape 7 : Changement de format (si demande)

Si tu as demande un changement de format (par exemple, passer de portrait 9:16 a carre 1:1), le systeme active le "Master Canvas" :

- Il calcule la taille du nouveau cadre (jamais plus de 4096 pixels de cote pour ne pas surcharger la memoire)
- Il place ta photo originale de maniere intelligente dans ce nouveau cadre
- L'IA genere les zones manquantes (le decor qui doit "pousser" sur les cotes) en respectant 3 regles de fer :
  1. La scene doit rester coherente (pas de mur qui devient plage)
  2. Si on voit une partie de ton corps, le reste doit etre anatomiquement correct
  3. Le sujet principal (toi) ne doit pas etre deforme

Si la Gomme Magique est aussi active, elle s'execute pendant cette etape.

En cas d'echec du Master Canvas, le systeme te previent et continue avec ta photo originale (pas de crash).

### Etape 8 : Generation des versions ameliorees

C'est le coeur du systeme. L'IA genere jusqu'a 4 versions differentes de ta photo, TOUTES EN MEME TEMPS (en parallele, pour aller plus vite).

Pour chaque version, voici ce qui se passe :

**a) Preparation des instructions pour l'IA :**

L'IA a besoin d'instructions ecrites (un "prompt") pour savoir quoi faire. La preparation est radicalement differente selon le mode choisi :

**En mode Creatif :**
- Prend la recette generee par Gemini (contextuelle, derivee-aware)
- Nettoie les instructions : supprime les termes "cartoon", les contradictions de mode, les termes bizarres pour animaux
- Si ta photo est floue, garde les termes de nettete car rattraper le flou est prioritaire

**En mode Fidele :**
Le mode Creatif est completement mis de cote. Un systeme entierement different prend le relais : **Le Moteur des 4 Techniciens** (voir section 5b pour le detail complet).
- Le Technicien actif (Sculpteur, Coloriste, Opticien ou Restaurateur) pilote la retouche via son systeme ZONE_SYSTEM exclusif
- Le diagnostic technique de Gemini (coherentPrompt) est utilise, mais sa description creative est purgee
- La touche unique du Derive (LinkedIn, Dating, Vacances, etc.) est fusionnee avec la methode du Technicien
- Un jeu de "negative prompts" specifique au Technicien est injecte pour bloquer les derives non voulus

**b) Calcul de la force de retouche :**

La "force" determine a quel point l'IA modifie ta photo. C'est un curseur invisible entre 0 (rien) et 1 (changement total). Le calcul se fait en cascade :

1. On part de la force de base selon le modele, le mode et l'intensite (voir les tableaux dans le guide Faithful vs Creative)
2. Si ta photo est floue, on ajoute un boost de +20%
3. Si c'est une photo de groupe (2+ personnes), on ajuste
4. Si le Master Canvas est actif, on ajuste
5. Si la force tombe en dessous de 20% ou au-dessus de 85%, le systeme affiche un avertissement
6. Un log detaille de tout ce calcul est enregistre pour deboguer si besoin

**c) Generation de l'image :**

L'IA (Nano Banana ou FLUX 2 MAX selon ton choix) recoit ta photo + les instructions + la force, et genere une nouvelle version amelioree.

Pour les niveaux de detail "High" et "Ultra", les images sont generees en haute resolution (4K).

Si le Master Canvas est actif, les instructions incluent des descriptions specifiques pour chaque zone du cadre (haut, bas, gauche, droite) — c'est le "Zone Masking".

**d) Apres la generation :**

- **Agrandissement (si High ou Ultra)** : Real-ESRGAN agrandit l'image en 2x (High) ou 4x (Ultra) sans pixeliser. En mode Ultra, un passage supplementaire de "polissage" est applique.

- **Verification d'identite apres agrandissement** : Si l'agrandissement a trop deforme ton visage (score de preservation < 8/10), le systeme annule l'agrandissement et garde la version d'avant. C'est un filet de securite.

- **Notation par l'IA** : Gemini 3 note la version generee sur 16 criteres regroupe en 4 grandes categories (voir section Scoring).

- **Si le score est trop bas (< 4/10)** : La version est automatiquement signalee pour review par l'equipe. Un rapport est cree avec tous les details.

- **Detection du sur-traitement** : Si l'IA a trop modifie l'image, le systeme la detecte, reduit la force de 15%, et recommence. C'est l'AUTO-RESCUE.

- **Passage d'identite** : Si le score de preservation est critique, un deuxieme passage renforce la ressemblance.

- **Filigrane** : Pour les comptes gratuits, un logo semi-transparent est ajoute.

### Etape 9 : Envoi des resultats

Toutes les versions sont classees par score (la meilleure en premier). Le systeme envoie :
- Toutes les versions avec leurs scores detailles
- L'index de la meilleure version
- Si le score est >= 7.5, la selection automatique est activee (Auto-Pilot)
- La liste des versions qui ont echoue (s'il y en a)
- Les strategies utilisees et les avertissements de securite

### Etape 10 : Affichage sur ton ecran

Tu vois les versions dans un carrousel (une galerie defilante), triees de la meilleure a la moins bonne. La meilleure a un badge "Expert's Choice" et un bouton "Accepter" pour valider en un clic. Si l'Auto-Pilot est actif, elle est selectionnee automatiquement.

---

## 3. Les cerveaux de l'IA

Le systeme utilise 5 "cerveaux" d'IA differents, chacun specialise dans une tache :

### Gemini 3 Flash (le "Juge")

C'est l'IA de Google. Son role :
- **Analyser** ta photo avant le traitement (comprendre ce qu'il y a dessus)
- **Noter** les versions generees (dire laquelle est la meilleure)
- **Detecter le sur-traitement** (dire si l'IA a trop modifie)

Imagine un juge dans un concours photo : il ne prend pas les photos lui-meme, mais il les evalue.

Si Gemini ne repond pas (bug de reseau, surcharge), le systeme attend un peu et reessaie jusqu'a 3 fois. Il a 90 secondes maximum pour repondre.

### Nano Banana (l'"Artiste doux")

C'est un modele de generation d'images. Son style est plus doux, plus subtil. Il necessite des valeurs de force plus elevees pour produire des changements visibles.

Imagine un peintre a l'aquarelle : ses coups de pinceau sont legers et delicats.

### FLUX 2 MAX (l'"Artiste puissant")

C'est l'autre modele de generation, plus puissant et plus precis. Il produit des resultats plus nets, mais il faut reduire la force pour eviter qu'il ne deforme les visages.

Imagine un peintre a l'huile : ses couleurs sont intenses et precises, mais il faut y aller doucement pour ne pas en faire trop.

C'est le modele utilise pour les comptes Premium.

### Real-ESRGAN (le "Zoomer")

Ce n'est pas un generateur d'images. Son seul job, c'est d'agrandir les images sans les rendre floues ou pixelisees. C'est comme un microscope numerique ultra-intelligent.

Il intervient uniquement quand tu choisis le niveau de detail "High" (agrandissement 2x) ou "Ultra" (agrandissement 4x).

### Nexus Oracle v16 (le "Medecin")

C'est un cerveau Gemini 2.5 Flash specialise dans le diagnostic et la reparation. Quand un utilisateur signale un bug ou un probleme de qualite, l'Oracle analyse tout le contexte (architecture, logs, historique de feedback) et genere 3 plans de correction :

- **Fix A** : Correction via la base de donnees (override de variables dans system_overrides)
- **Fix B** : Patch de code precis (fichier + ligne + diff TypeScript valide)
- **Fix C** : Garde-fou ou test de regression

L'Oracle connait TOUTE l'architecture du systeme grace au module `_shared/oracleKnowledge.ts` qui condense les 5 documents de reference (GLOW_UP_SYSTEM_ARCHITECTURE, PROMPT_UNIVERSAL_INSTRUCTIONS, MATRICE_FORCE_FINALE, EXPLICATION_MODES_BACKEND, FLUX_COMPLET_FAITHFUL_VS_CREATIVE).

Il est accessible depuis le panneau admin ET depuis Telegram.

---

## 4. La force de retouche

La "force" (ou "strength") est un nombre entre 0 et 1 qui dit a l'IA a quel point elle peut modifier ta photo.

- **0** = ne rien changer du tout
- **0.30** = changements tres legers (le minimum utile)
- **0.50** = changements moderes
- **0.70** = changements importants
- **1.0** = changement total (on n'utilise jamais ca)

### Les matrices de force

Chaque combinaison de modele + mode + intensite a sa propre valeur de force pre-calculee. C'est stocke dans des tableaux (les "matrices") :

**Pour Nano Banana (le doux) :**

| Intensite | Mode Faithful | Mode Creative |
|-----------|--------------|---------------|
| Subtle    | 0.38         | 0.55          |
| Balanced  | 0.48         | 0.70          |
| Intense   | 0.58         | 0.85          |

**Pour FLUX 2 MAX (le puissant) :**

| Intensite | Mode Faithful | Mode Creative |
|-----------|--------------|---------------|
| Subtle    | 0.30         | 0.40          |
| Balanced  | 0.40         | 0.55          |
| Intense   | 0.50         | 0.68          |

Tu remarques que FLUX 2 MAX a des valeurs plus basses ? C'est parce qu'il est plus puissant — avec une force de 0.40, il fait autant de changements que Nano Banana avec 0.48.

### Les limites de securite

La force ne peut JAMAIS descendre en dessous de 0.15 ni monter au-dessus de 0.95. C'est un filet de securite pour eviter les extremes.

Les administrateurs peuvent ajuster ces valeurs a distance via le systeme d'overrides, mais les valeurs de force sont toujours bloquees entre 0 et 1.

### Les regles automatiques selon le mode et l'intensite

Chaque combinaison mode + intensite a des regles supplementaires :

- **Faithful** : Aucune correction de geometrie, aucun changement de vetements, aucun changement de fond
- **Creative Subtle** : Petites corrections, fond et vetements preserves
- **Creative Balanced** : Corrections moderees, changement de style possible
- **Creative Intense** : Transformation complete (sauf le visage)

Des regles speciales sont aussi injectees :
- Protection biometrique (la structure osseuse est intouchable)
- Anti-halo (pas de lueur bizarre autour des bords en mode fidele)
- Anti-moire (protection des motifs de tissu)
- Effets culinaires (vapeur et ambiance chaude pour les photos de nourriture en mode creatif)

---

## 5. Comment l'IA ecrit ses instructions

Quand l'IA genere une image, elle a besoin d'instructions ecrites (un "prompt"). Ces instructions sont construites par le "Golden Master Prompt" — un systeme qui assemble les bonnes instructions selon ta photo et tes choix.

### Les 5 Lois Universelles

Ce sont les regles fondamentales qui guident TOUJOURS l'IA, peu importe le mode :

1. **LOI DE L'ESPACE** : L'IA respecte les distances physiques. Si tu es loin dans la photo, elle ne peut pas soudainement te rapprocher. La proportion de ton corps doit etre coherente.

2. **LOI DE LA MATIERE** : Tout doit etre physiquement plausible. Pas de peau qui ressemble a du plastique, pas de cheveux qui defient la gravite, pas de termes marketing vides.

3. **LOI DE L'INTENSITE** : La force de retouche suit une matrice precise. L'IA detecte le probleme le plus grave de ta photo et cible son effort dessus.

4. **LOI DU GROUPE** : Quand il y a plusieurs personnes sur la photo, CHAQUE personne est protegee individuellement. L'IA ne peut pas embellir une personne en degradant une autre.

5. **LOI DE LA VERITE** : Les donnees de l'analyse (teint de peau, type de lumiere, etc.) sont injectees telles quelles dans les instructions. L'IA ne peut pas "inventer" des informations.

### Injection du Character Lock

Si tu as active le verrou d'identite dans les Reglages et que le systeme est suffisamment confiant dans son profil de toi, il injecte des contraintes supplementaires : "ce visage a tel teint de peau, tel genre, tel age — ne change RIEN de ca".

### Injection de la Reference de Style

Si tu as defini un style esthetique prefere dans les Reglages, ces preferences sont injectees dans les instructions : "applique ce style visuel tout en preservant l'identite".

---

## 5b. Le Moteur de Retouche Pro — Les 4 Techniciens (Mode Fidele)

> **Fichier source** : `supabase/functions/_shared/signatureBlend.ts`
> **Entree** : `getSignatureBlend(variantIndex, analysisData, derivative, intensity, ...)`
> **Utilise dans** : `supabase/functions/enhance-image/index.ts` (boucle variant, mode Faithful uniquement)

C'est le coeur du mode Fidele. Au lieu de laisser Gemini "inventer" une retouche creative, le systeme confie chaque variante a un Technicien specialise qui applique une methode de retouche photo professionnelle rigoureuse.

### Les 4 Techniciens

Chaque generation en mode Fidele produit 4 variantes. Chaque variante est assignee a un Technicien different, dans l'ordre :

---

**Variante 1 — Le Sculpteur** (`Le Sculpteur — Volume & Relief`)
- **Fichier** : `buildPuristBlend()` dans `signatureBlend.ts`
- **Technique** : Dodge & Burn — la manipulation de la lumiere par zones
- **Ce qu'il fait** : Il sculpte le volume et le relief via la lumiere et les ombres. Il eclaircit les zones hautes (front, pommettes) et assombrit les zones creuses (joues, tempes) pour creer une impression de profondeur et de modelage 3D. Aucun changement de couleur.
- **Ce qu'il interdit** : color grading, split toning, decalage de teinte, rotation de couleur
- **Philosophie** : "La lumiere cree la forme. L'ombre cree la profondeur."

---

**Variante 2 — Le Coloriste** (`Le Coloriste — Cinema`)
- **Fichier** : `buildSculptorBlend()` dans `signatureBlend.ts`
- **Technique** : Split Toning cinematique (complementaires Teal/Amber)
- **Ce qu'il fait** : Il applique un etalonnage des couleurs inspire du cinema. Les ombres prennent des teintes froides (teal), les lumieres des teintes chaudes (ambre), creant un contraste de couleur professionnel. La peau est protegee en priorite.
- **Ce qu'il interdit** : peau grise, tons malades, vert sur la peau, couleurs boueuses, look delave
- **Philosophie** : "La couleur raconte une histoire. Le contraste cree l'emotion."

---

**Variante 3 — L'Opticien** (`L'Opticien — Clarte HD`)
- **Fichier** : `buildEditorialBlend()` dans `signatureBlend.ts`
- **Technique** : Micro-contraste + simulation optique de lentille
- **Ce qu'il fait** : Il maximise la clarte et la nettete percue de la photo. Il augmente le micro-contraste (les petits details deviennent plus nets), reduit le haze (la voile de brume) et ameliore la precision optique globale. L'effet est comme regarder la photo a travers un objectif haut de gamme.
- **Ce qu'il interdit** : halo, bloom, lueurs artificielles, aberration chromatique, flare, brume/brouillard artificiel, texture de peau croquante ou sur-nette
- **Philosophie** : "La clarte revele la verite. La precision inspire confiance."

---

**Variante 4 — Le Restaurateur** (`Le Restaurateur — Correction Pure`)
- **Fichier** : `buildCorrectorBlend()` dans `signatureBlend.ts`
- **Technique** : Separation de frequences (Frequency Separation) + correction tonale pure
- **Ce qu'il fait** : Il corrige les defauts techniques sans aucune interpretation artistique. Il separe la texture de la couleur (technique pro de retouche beaute), corrige les tons plats, equalise les zones sombres et claires, et restore la naturalite. Zero stylisation.
- **Ce qu'il interdit** : color grading, look cinematique, eclairage creatif, relighting semantique, lissage excessif, peau plastique
- **Philosophie** : "Corriger sans interpreter. Restaurer sans travestir."

---

### Le Calcul Mathematique par Technicien

Chaque Technicien ne travaille pas en aveugle — il recoit un profil thermique precis calcule a partir de l'analyse de ta photo :

- **`getThermalProfile(lightingConditions, derivative)`** : calcule le profil de lumiere (chaud, neutre, froid) selon les conditions de la photo et le contexte cible
- **`calculateQuantumFusion(derivative, thermal)`** : ajuste les deltas de chaleur, saturation et contraste specifiques
- **`getDerivativeZonePriority(derivative, thermal)`** : retourne les modificateurs par zone (chaleur, micro-contraste, finition de peau, objectif qualite, etc.)

Ces calculs produisent les `technicalDirectives` et la `philosophy` injectees dans le ZONE_SYSTEM.

### Le ZONE_SYSTEM

C'est le coeur technique de chaque prompt en mode Fidele. Il est injecte APRES le diagnostic Gemini mais AVANT les verrous biometriques :

```
VARIANT:
[philosophy du Technicien — ex: "SCULPTOR: Light and shadow dimension."]

TECHNICAL:
[technicalDirectives — ex: "V1: Dodge and burn mastery. Balanced depth. Studio quality."]
```

Ce bloc dit a l'IA : "Tu es CE technicien. Tu utilises CETTE methode. Rien d'autre."

### V20.0 — Quantum Synergy Pipeline (Intelligence de 1ere Generation)

Avant V20, la 1ere generation etait "aveugle" — les 4 Techniciens ne savaient pas quelles faiblesses corriger en priorite. Seule la phase de refinement (2e generation+) recevait un diagnostic scoring.

**V20 resout ce probleme en 5 couches :**

1. **Pont Quantum** (`useEnhancementGeneration.ts:286` → `enhance-image/index.ts:819`) : Les 16 quantum scores de l'analyse initiale sont transportes du frontend vers le backend dans `analysisData.quantum_scores`. Si Gemini re-analyse, les scores originaux sont preserves.

2. **Extracteur de Faiblesses** (`extractWeaknessProfile()` dans `signatureBlend.ts`) : Lit les quantum scores (numeriques, 16 criteres) OU le diagnostic Gemini (texte) en fallback. Classe chaque faiblesse par severite :
   - REPAIR (<=6.0) — correction urgente
   - PRIORITIZE (6.1-7.5) — amelioration ciblee
   - REFINE (7.6-8.5) — polish subtil
   - MAINTAIN (>8.5) — pas de directive

3. **Matrice d'Affinite** (`TECHNICIAN_WEAKNESS_AFFINITY`) : 16 criteres x 4 techniciens. Chaque technicien a des affinites naturelles :
   - Sculpteur : PRIMARY sur lumiere, profondeur, exposition
   - Coloriste : PRIMARY sur couleur, mood, skin tone, pop visuel
   - Opticien : PRIMARY sur nettete, resolution, composition
   - Restaurateur : PRIMARY sur bruit, texture peau, fidelite

4. **Mandat Specialise** (`buildQuantumDirective()` + `WEAKNESS_VOCABULARY`) : Chaque technicien recoit TOUTES les faiblesses mais avec une hierarchie PROPRE. Le vocabulaire est 100% physique optique — zero adjectif marketing :
   - Sculpteur corrige la nettete via "high-frequency dodge on facial planes"
   - Opticien corrige la nettete via "f/5.6 optical deconvolution in 2-8px band"

5. **Mode Excellence** : Quand tous les scores > 8.5, chaque technicien pousse sa signature au maximum au lieu de "pas de directive".

**Format du bloc injecte (PREPEND a philosophy):**
```
QUANTUM MISSION [SCULPTOR]:
PRIMARY: Fix lighting_match (4.2/10) — Rebuild 3D volume via directional dodge & burn.
SECONDARY: Improve exposure (5.8/10) — Extend dynamic range via luminosity masking.
All 4 variants target every weakness. YOUR technique is the differentiator.

SCULPTOR: Light and shadow dimension...  [← philosophy V19 existante, inchangee]
```

**Backward compatible** : Sans quantum_scores ni diagnostic Gemini problematique → aucune directive injectee → comportement V19 identique.

### La Fusion Technicien × Derive (v18.1 — Faithful Derivative Context Engine)

Chaque photo a un contexte cible (le "Derive") : LinkedIn, Dating, Vacances, Social, Mariage, etc. Ces derives apportent une ambiance visuelle specifique.

**Le probleme v18.10 (regression identifiee)** : les "DA Mood Targets" verbeux (`generateContextualDerivativePrompt`) etaient injectes APRES le moteur faithful. L'IA de generation lisait "Warm approachable glow. Flattering romantic softness." EN DERNIER et le prioritisait sur les verrous de precision BIOMETRIC_LOCK + ZONE_SYSTEM → les scores BAISSAIENT apres generation.

**REGLE D'OR (v18.11)** : les derniers mots du prompt faithful DOIVENT etre des instructions de precision technique. Toute description de "vibe" ou de "mood" placee en fin de prompt sabote la fidelite biometrique.

**La solution (Faithful Quarantine v18.11 + Faithful Context Engine v18.1)** :
- Mode Fidele : le moteur est auto-suffisant. Quarantaine buildContextPreamble (return '' pour faithful) preservee.
- **v18.1 NOUVEAU** : 3 couches d'intelligence contextuelle injectees via vocabulaire TECHNIQUE (pas de mood) :
  1. **Etage 2.5** (`buildFaithfulDerivativeContext()` dans contextualDerivatives.ts) : CCT + contrast + skin rendering par derive
  2. **faithfulGoal** (12 derives × 4 techniciens) : objectif perceptif technique remplace le qualityGoal qui etait silencieux
  3. **Fusion Bridge enrichi** : CCT value + faithfulGoal en echo technique
- Mode Creatif : deploiement contextuel complet inchange (preamble + DA Mood Targets + references).

Format du Fusion Bridge (mode fidele — v18.1) :
`"Execute [derive] retouching: [CCT]K, [methode technicien]. Target: [faithfulGoal]. [contrainte]."`

| Technicien | Instruction injectee (v18.1) |
|------------|---------------------|
| Sculpteur | Execute [derive] retouching: [CCT]K, Dodge & Burn light sculpting. Target: [faithfulGoal]. ZERO color grading. |
| Coloriste | Execute [derive] retouching: [CCT]K, Split Toning tonal mapping. Target: [faithfulGoal]. ZERO geometry modification. |
| Opticien | Execute [derive] retouching: [CCT]K, micro-contrast optical precision. Target: [faithfulGoal]. ZERO warmth drift. |
| Restaurateur | Execute [derive] retouching: [CCT]K, frequency separation correction. Target: [faithfulGoal]. ZERO stylization. |

Exemples de faithfulGoal par derive :
- LinkedIn → "sharp executive focus, professional skin integrity, neutral authority"
- Dating → "subtle facial radiance, flattering subcutaneous depth, warm midtone volume"
- Wedding → "timeless highlights, luminous ethereal balance, soft diffused skin rendering"

**Fichiers** : `enhance-image/index.ts` bloc v18.1 (ligne ~1640) + `contextualDerivatives.ts/buildFaithfulDerivativeContext` + `faithfulEngine.ts` etage 2.5 + `signatureBlend.ts` faithfulGoal

### Le Resolveur de Conflits (v18.10)

Chaque Technicien a sa liste de "negative prompts" — des instructions qui disent a l'IA de generation ce qu'elle ne doit PAS faire. Par exemple :
- Le Sculpteur interdit le color grading et le split toning (ce ne sont pas ses outils)
- L'Opticien interdit les halos et les lueurs artificielles

**Le probleme sans resolveur** : le Sculpteur interdit aussi "warm tones" — mais le derive Dating requiert une ambiance chaleureuse. Conflit direct → resultat degrade.

**La solution (resolveNegativeConflicts)** :
1. Le systeme lit les mots-cles d'ambiance actifs dans le prompt positif (`warm`, `golden`, `glow`, `vibrant`, `luminous`, `cinematic`, `film`, `cool`, `radiant`, `vivid`)
2. Il utilise des "word boundaries" pour eviter les faux positifs (`glow` match "glow" mais PAS "glowing skin" — qui est un artefact qu'on veut toujours bloquer)
3. Il retire automatiquement les negatives du Technicien qui entrent en conflit avec l'ambiance active
4. Il conserve TOUJOURS les negatives de technique (split toning, color grading, hue rotation) — ceux-ci ne conflictent jamais avec une ambiance

**Resultat Sculpteur × Dating** :
- ✅ Conserve : `split toning`, `color grading`, `hue rotation` (methodes interdites au Sculpteur)
- 🔁 Revoque : `warm tones`, `cool tones` (l'ambiance Dating a besoin de chaleur — la regle d'or: l'humeur prime)

**Fichier** : `enhance-image/index.ts`, function `resolveNegativeConflicts()` (niveau module)

### Resume du Flux Mode Fidele Complet

```
=== MODE FIDELE (v18.1) ===

1. getSignatureBlend(variantIndex=0..3)
      → Technicien selectionne (Sculpteur / Coloriste / Opticien / Restaurateur)
      → Calcul thermique + quantumFusion + zonePriority
      → philosophy + technicalDirectives (avec faithfulGoal) + negativePrompts

2. buildFaithfulPrompt({ signatureBlend, coherentPrompt, derivative, derivativeWeights })
      Etage -2: IRIS_PROTECTION (si humain)
      Etage -1: CORRECTIVE PASS (si refinement)
      Etage 0:  GROUP_PRIORITY + MAGIC_ERASER
      Etage 1:  GEMINI INTENT (coherentPrompt + recipe)
      Etage 2:  PHYSICS ENGINE (lighting + exposure + moire + deblur)
      Etage 2.5: FAITHFUL DERIVATIVE CONTEXT ← NOUVEAU v18.1
               → buildFaithfulDerivativeContext(derivative, intensity, derivativeWeights)
               → CCT + contrast ratios + skin rendering (vocabulaire physique, ZERO mood)
      Etage 3:  ZONE_SYSTEM (philosophy + technicalDirectives avec faithfulGoal)
      Etage 4:  SECURITY LOCKS (biometric + scene + geometry)
      Etage 5:  FINAL REMINDER

3. buildContextPreamble() → QUARANTAINE : return '' en mode faithful (v18.11, sacre)

4. FUSION BRIDGE (v18.1 enrichi)
      → "Execute [derive] retouching: [CCT]K, [technique]. Target: [faithfulGoal]. [contrainte]."
      → Echo technique de l'etage 2.5

5. resolveNegativeConflicts(variantPrompt, signatureBlend.negativePrompts)

6. correctiveGenerator(prompt, image, { strength, renderMode: 'faithful' })
      → Acheminé vers FLUX ou NANO selon bananaModel (v24.0)

=== MODE CREATIF ===

1-2. Meme pipeline que fidele (sans etage 2.5, sans faithfulGoal)
3. buildContextPreamble() → Conditions physiques + intelligence de genre
4. generateContextualDerivativePrompt() → DA Mood Targets
5-6. Meme pipeline (resolveNegativeConflicts + generation)
```

---

## 6. Le filtre anti-betises

Avant d'envoyer les instructions a l'IA de generation, elles passent par un "filtre anti-betises" (le Sanitizer). Son role : s'assurer que les instructions sont propres, coherentes et sans contradictions.

C'est comme un correcteur de texte, mais pour les instructions de l'IA. Voici ce qu'il fait :

1. **Supprime les emojis** : L'IA de generation ne comprend pas les emojis

2. **Supprime les caracteres decoratifs** : Pas de fleches, de cadres, de symboles decoratifs

3. **Supprime le formatage** : Pas de gras, d'italique, de listes a puces (l'IA lit du texte brut)

4. **Protege les valeurs techniques** : Les codes couleur (RGB), les pourcentages et les valeurs de luminance sont preserves car l'IA en a besoin

5. **Supprime les termes "cartoon"** : Tout ce qui pourrait donner un resultat style dessin anime est retire (Pixar, Disney, Ghibli, anthropomorphique, etc.)

6. **Supprime les contradictions de mode** :
   - En mode Creative, les termes qui disent "ne change rien" sont retires
   - En mode Faithful, les termes qui disent "transforme tout" sont retires

7. **Supprime les labels internes** : Les mots comme "MANTRA", "PHASE", "CRITICAL" ne sont pas destines a l'IA de generation

8. **Traduit le francais en anglais** : L'IA de generation fonctionne en anglais, donc les termes francais sont traduits automatiquement (dictionnaire d'environ 200 termes)

9. **Supprime les termes de peur** : Des mots comme "conservative", "barely", "don't touch" rendent l'IA trop timide — ils sont retires

10. **Protege les termes de nettete pour les photos floues** : En mode creatif, les termes de nettete sont normalement simplifies. Mais si ta photo est floue, ils sont gardes car rattraper le flou est prioritaire.

11. **Nettoyage final** : Espaces en trop, sauts de ligne inutiles, parentheses vides — tout est nettoye

---

## 7. Le verrou d'identite (Character Lock)

### Comment ca marche

Le Character Lock est un systeme optionnel qui apprend a connaitre TON visage au fil du temps. A chaque photo que tu ameliores, le systeme detecte :
- Ton teint de peau
- Ton genre apparent
- Ta tranche d'age apparente

Ces informations sont stockees dans ton profil (avec ton consentement). Plus tu utilises l'appli, plus le systeme est confiant dans son profil de toi, et meilleurs sont les resultats.

### Consentement et vie privee

Pour activer le Character Lock, tu dois donner ton consentement RGPD (le reglement europeen sur la protection des donnees). Concretement, une fenetre te demande si tu acceptes que le systeme stocke des informations sur ton apparence. Tu peux dire oui ou non, et tu peux desactiver ca a tout moment.

Aucune photo brute n'est stockee dans le profil — seulement des descriptions textuelles (par exemple : "peau medium-brown", "femme", "25-35 ans").

### Anti-Drift Guard (le garde-fou)

Le systeme surveille les changements extremes. Si l'IA detecte qu'une version amelioree a radicalement change ton teint de peau (par exemple, d'un teint clair a un teint tres fonce), elle bloque ce changement. C'est une protection contre les "derives" involontaires de l'IA.

### Mise a jour progressive

Le profil ne change pas brutalement d'une photo a l'autre. Chaque nouvelle detection est integree progressivement, comme une moyenne mobile. Apres 10 photos, le profil est beaucoup plus stable et fiable qu'apres 1 seule photo.

### Ancre de Style (Style Reference)

En plus du Character Lock, tu peux definir un "style visuel prefere" dans les Reglages. C'est une description de l'esthetique que tu aimes (par exemple : "couleurs chaudes, contrastes forts, ambiance cinematique"). Ce style sera applique comme reference a toutes tes futures ameliorations.

### Infrastructure d'embeddings faciaux

Le systeme prepare aussi l'infrastructure pour une future fonctionnalite : les "embeddings faciaux" — une empreinte numerique unique de ton visage (comme une empreinte digitale mais pour ton visage). Cette fonctionnalite n'est pas encore active, mais l'infrastructure est en place pour quand elle sera prete.

---

## 8. Le systeme de notation

### Les 4 grands criteres

Chaque version amelioree de ta photo est notee par l'IA sur 4 grandes categories :

**1. PRESERVATION D'IDENTITE** — "Est-ce que tu te reconnais ?"
   - Structure osseuse : la forme de ton visage a-t-elle change ?
   - Texture de peau : ta peau a-t-elle l'air naturelle ?
   - Teint de peau : ta couleur de peau est-elle fidele ?
   - Fidelite des traits : tes yeux, ton nez, ta bouche sont-ils les memes ?

**2. PERTINENCE THEMATIQUE** — "Est-ce que la photo correspond a l'objectif ?"
   - Eclairage adapte : la lumiere correspond-elle au contexte (pro, dating, etc.) ?
   - Fond logique : l'arriere-plan fait-il sens pour l'objectif ?
   - Coherence vestimentaire : les vetements sont-ils adaptes au contexte ?
   - Alignement d'ambiance : l'ambiance generale est-elle juste ?

**3. ATTRAIT ESTHETIQUE** — "Est-ce que la photo est belle ?"
   - Harmonie des couleurs : les couleurs vont-elles bien ensemble ?
   - Profondeur et flou d'arriere-plan : le sujet ressort-il bien ?
   - Composition : le cadrage est-il agreable ?
   - Impact visuel : la photo a-t-elle du "punch" ?

**4. QUALITE TECHNIQUE** — "Est-ce que la photo est techniquement bonne ?"
   - Nettete : l'image est-elle bien nette ?
   - Qualite du debruitage : y a-t-il du grain visible ?
   - Exposition : la photo est-elle ni trop sombre ni trop claire ?
   - Resolution : la photo est-elle en bonne resolution ?

### Note finale

La note finale est de 0 a 10, calculee a partir des 16 sous-criteres ci-dessus. Chaque categorie de photo a ses propres poids (par exemple, pour un portrait LinkedIn, la pertinence thematique compte plus que pour un simple selfie).

### Ce qui se passe selon la note

- **Note >= 7.5** : Auto-Pilot active — la version est selectionnee automatiquement (resultat excellent)
- **Note < 4.0** : Auto-flag — la version est signalee pour review par l'equipe (resultat anormal)

### Verification des scores

Tous les scores sont verifies et normalises :
- Bloques entre 0 et 10 (pas de score negatif ou superieur a 10)
- Arrondis par increments de 0.5
- Si un score est manquant ou invalide, il est mis a 5.0 par defaut

---

## 9. Ce que tu vois a l'ecran

### L'ecran d'amelioration (EnhancementFlow)

C'est l'ecran principal ou tu uploades ta photo, choisis tes parametres (mode, intensite, modele, detail) et lances la generation. Pendant le traitement, tu vois :
- La barre de progression avec le pourcentage
- L'etape en cours (Analyse, Generation, Finalisation)
- Le temps restant estime
- Un apercu de l'analyse de ta photo (teint, lumiere, environnement)

### Le carrousel de variantes (VariantCarousel)

Quand les versions sont pretes, elles s'affichent dans un carrousel (galerie defilante) :
- Les versions sont triees de la meilleure a la moins bonne (par score)
- La meilleure a un badge "Expert's Choice"
- Un bouton "Accepter" apparait sur la version recommandee
- Chaque version affiche son score et la strategie utilisee

### Les reglages

Dans les Reglages, tu peux gerer :
- **Character Lock** : activer/desactiver le verrou d'identite
- **Consentement RGPD** : donner ou retirer ton consentement pour le stockage biometrique
- **Ancre de Style** : definir ton style visuel prefere (visible quand le Character Lock est actif)

### La fenetre de consentement RGPD

Une fenetre speciale qui te demande clairement si tu acceptes que le systeme stocke des informations sur ton apparence pour ameliorer les futurs resultats.

---

## 10. La base de donnees

La base de donnees, c'est comme un classeur avec plusieurs dossiers. Chaque dossier contient un type d'information :

| Dossier | Ce qu'il contient |
|---------|-------------------|
| **profiles** | Les infos de ton compte : abonnement (gratuit ou payant), preferences |
| **user_roles** | Ton role : utilisateur normal ou administrateur |
| **user_identity_profile** | Ton profil d'identite : teint, genre, age, verrou d'identite, style de reference, embeddings futurs |
| **enhancement_series** | L'historique de tes ameliorations : poids verrouilles et reglages utilises pour chaque image (pour la coherence si tu ameliores la meme photo plusieurs fois) |
| **user_feedback** | Les retours : signalements de bugs, idees, versions automatiquement signalees a cause d'un score trop bas |
| **system_overrides** | Les reglages d'administration : curseurs de force ajustables a distance |
| **image_analysis_cache** | Le cache des analyses : si tu re-ameliores une photo deja analysee, l'analyse est reutilisee pour aller plus vite |

### Abonnements

Le systeme connait plusieurs niveaux d'abonnement :
- **Freemium** (gratuit) : filigrane applique sur les photos
- **Basic, Standard, Pro, Ultra** (payant) : pas de filigrane
- **Inactive** : compte desactive

---

## 11. La securite

Glow Up Genius prend la securite au serieux. Voici les protections en place :

| Protection | Ce que ca fait |
|------------|----------------|
| **Authentification** | Tu dois etre connecte pour utiliser l'appli. Les requetes sans compte sont rejetees immediatement. |
| **Securite par ligne** | Chaque utilisateur ne peut voir et modifier QUE ses propres donnees. Impossible d'acceder aux photos ou profils des autres. |
| **Limitation de debit** | Protection contre les abus (trop de requetes en peu de temps). |
| **Canal securise** | La communication en temps reel est protegee contre les surcharges et les connexions fantomes. Le serveur s'arrete proprement apres 2 minutes max. |
| **Protection des donnees (RGPD)** | Consentement explicite pour le stockage biometrique. Aucune photo brute stockee dans le profil. |
| **Filigrane** | Logo semi-transparent pour les comptes gratuits (20% d'opacite, couvre 85% de l'image en diagonale). |
| **Suivi des erreurs** | Sentry surveille toutes les erreurs et previent l'equipe en temps reel. |
| **Timeouts** | Tous les appels aux services externes ont un temps maximum (90 secondes). Pas de requete qui tourne infiniment. |
| **Limite de taille** | Les photos de plus de 10 Mo sont refusees avant traitement. |
| **Securite des logs** | Les informations sensibles sont nettoyees avant d'etre enregistrees dans les logs. |

---

## 12. Les fichiers importants du projet

Pour ceux qui veulent savoir ou se trouve quoi dans le code (meme si tu n'as pas besoin de lire le code pour comprendre le systeme) :

**Cote serveur (la ou l'IA travaille) :**
- `enhance-image/index.ts` — Le pipeline principal, tout le parcours de ta photo decrit plus haut
- `analyze-image/index.ts` — L'analyse de ta photo par Gemini
- `aiClient.ts` — Les appels aux differentes IA (Gemini, Nano Banana, FLUX 2 MAX, Real-ESRGAN)
- `universalMatrix.ts` — Les tableaux de force et les regles par mode et intensite
- `goldenMasterPrompt.ts` — La construction des instructions pour l'IA (les 5 Lois)
- `sanitizer.ts` — Le filtre anti-betises qui nettoie les instructions
- `overrideReader.ts` — Le chargement des reglages a distance

**Cote ecran (ce que tu vois) :**
- `EnhancementFlow.tsx` — L'ecran principal d'amelioration
- `VariantCarousel.tsx` — Le carrousel des versions generees
- `Settings.tsx` — La page des reglages (Character Lock, Style Reference)
- `GdprConsentDialog.tsx` — La fenetre de consentement RGPD
- `useEnhancementGeneration.ts` — Le "fil" qui connecte l'ecran au serveur en temps reel

---

## Schema du parcours de ta photo (resume visuel)

```
Tu uploades ta photo + choisis tes options
         |
         v
[Verification : es-tu connecte ?] --- Non → "Acces refuse"
         |
        Oui
         v
[Lecture de ta demande + verification de la photo]
         |
         v
[Chargement des reglages (overrides + poids verrouilles)]
         |
         v
[Es-tu Premium ?] --- Si gratuit → filigrane prevu
         |
         v
[Ouverture du canal en direct (SSE)]
         |
         v
[Gemini analyse ta photo] --- En cas d'echec → recettes de secours
         |
         v
[Changement de format ?] --- Si oui → Master Canvas
         |
         v
[Generation de 1 a 4 versions EN PARALLELE]
    |         |         |         |
    v         v         v         v
 Version 1  Version 2  Version 3  Version 4
    |         |         |         |
    +--- Pour chaque version ---+
    |
    v
 [Preparation des instructions]
 [Calcul de la force]
 [Generation par l'IA]
 [Agrandissement si High/Ultra]
 [Verification d'identite]
 [Notation par Gemini]
 [Detection du sur-traitement]
 [Filigrane si gratuit]
         |
         v
[Classement des versions par score]
         |
         v
[Envoi au carrousel sur ton ecran]
    - Meilleure version = "Expert's Choice"
    - Score >= 7.5 = selection automatique
```

---

## Changelog v18.1 — Faithful Derivative Context Engine (2026-04-15)

### Probleme resolu
Le mode fidele etait techniquement capable (4 techniciens, parametres numeriques par derive) mais semantiquement aveugle : `qualityGoal` etait silencieux (string vide) en faithful, aucun contexte derive n'atteignait les techniciens, et le Fusion Bridge etait generique. Resultat : retouches identiques quel que soit le derive (LinkedIn = Dating = Wedding).

### Architecture : 3 couches d'intelligence contextuelle

| Couche | Fichier | Changement |
|--------|---------|------------|
| Etage 2.5 (NOUVEAU) | `contextualDerivatives.ts:3317` | `buildFaithfulDerivativeContext()` — CCT + contrast + skin specs par derive, supporte blend multi-derive proportionnel |
| faithfulGoal (REACTIVE) | `signatureBlend.ts:115` + 12 entrees | Champ technique remplace le qualityGoal silencieux — 12 derives × objectif perceptif |
| Fusion Bridge (ENRICHI) | `enhance-image/index.ts:1651` | CCT value + faithfulGoal en echo technique par technicien |

### Corrections additionnelles

| Type | Fichier:Ligne | Changement |
|------|---------------|------------|
| INTERFACE | `signatureBlend.ts:115` | `faithfulGoal?: string` ajoute a DerivativeZonePriority |
| DATA | `signatureBlend.ts:794-1038` | 12 faithfulGoal values (LinkedIn→Supercars + default) |
| REACTIVATION | `signatureBlend.ts:1565,1755,1974,2140` | Ternaire: `faithful ? faithfulGoal : qualityGoal` (etait: `faithful ? '' : qualityGoal`) |
| INTERFACE | `faithfulEngine.ts:43-44` | `derivative?: string` + `derivativeWeights?: Record<string, number>` ajoutes a FaithfulEngineParams |
| INJECTION | `faithfulEngine.ts:1195-1201` | DERIVATIVE_CONTEXT entre SMART_RESTORATION_LOCK et ZONE_SYSTEM |
| IMPORT | `faithfulEngine.ts:5` | `buildFaithfulDerivativeContext` importe depuis contextualDerivatives |
| PASSAGE | `enhance-image/index.ts:1551-1554` | `derivative` + `derivativeWeights` passes a buildFaithfulPrompt |
| IMPORT | `enhance-image/index.ts:27` | `getDerivativeZonePriority` importe pour Fusion Bridge enrichi |
| BACKPORT | `enhance-image/index.ts:2281-2290` | `face_descriptions` backportees au refinement Identity Pass (etait seulement dans Biometric Fortress) |

### Principe architectural
- Vocabulaire PHYSIQUE exclusif (CCT, contrast ratios, skin rendering) — zero DA Mood Targets en faithful
- Quarantaine v18.11 (`buildContextPreamble` return '' pour faithful) PRESERVEE — zero modification
- 100% additif : 0 lignes supprimees de la logique existante
- Audit score : 5.3/10 → 8.6/10 (+3.3)

---

## Changelog v24.0 — Harmonic Synergy (2026-04-15)

### Probleme resolu
NANO Banana et FLUX 2 MAX ont des puissances radicalement differentes, mais les 7 security caps etaient identiques pour les deux modeles — FLUX deformait les visages la ou NANO etait trop conservateur.

### Corrections appliquees

| Type | Fichier:Ligne | Changement |
|------|---------------|------------|
| SECURITY | `enhance-image/index.ts:1951` | CREATIVE_INTENSE_MAX: NANO=0.70, FLUX=0.65 (model-aware ternary) |
| SECURITY | `enhance-image/index.ts:1828` | BLUR_BOOST_MAX: NANO=0.75, FLUX=0.65 |
| SECURITY | `enhance-image/index.ts:1950` | COMPOUND_MAX: NANO=0.85, FLUX=0.72 |
| SECURITY | `enhance-image/index.ts:1858` | GROUP_MIN: NANO=0.48, FLUX=0.42 |
| SECURITY | `enhance-image/index.ts:1875` | OUTPAINTING_MIN: NANO=0.80, FLUX=0.70 |
| SECURITY | `enhance-image/index.ts:1912` | MASTER_CANVAS_MAX: NANO=0.42, FLUX=0.35 |
| SECURITY | `enhance-image/index.ts:1938` | SUBTLE_MAX: NANO=0.45, FLUX=0.35 |
| ENGINE | `enhance-image/index.ts:1966` | `correctiveGenerator` alias — routes Identity Pass, Micro-polish, Rescue to matching model |
| CLEANUP | `_shared/aiClient.ts` | `callNanoBananaProGeneration` deleted (260 lines dead code) |
| CLEANUP | Multiple files | 28 `console.log` spam removed |
| FIX | `_shared/derivativeBlender_test.ts` | Aligned with vocabulary output (CI green) |
| FIX | `_shared/derivativeBlender.ts` | `normalizeWeights` rounding below MIN_WEIGHT fixed |
| FIX | `_shared/universalMatrix_test.ts` | Expected values updated to V23.1 matrix values |
| DOCS | `_shared/oracleKnowledge.ts:140-145` | V23.1/V24.0 values documented |

### Principe architectural
- Pattern: `bananaModel === 'banana-pro' ? FLUX_VALUE : NANO_VALUE` — chaque cap est un ternary model-aware
- `correctiveGenerator` unifie l'acheminement: FLUX model → `callFlux2MaxGeneration`, NANO model → `callNanoBananaImageGeneration`
- 3 tests CI bloques depuis V23.0 resolus — deploiement debloque

---

## Changelog v23.1 — Biometric Fortress (2026-04-15)

### Probleme resolu
Les valeurs Creative de NANO_MATRIX et FLUX_MATRIX etaient trop agressives, deformant les visages. L'Identity Pass pour la generation initiale etait du dead code (fallback `hasOriginalReference` ne lisait jamais la variable `image`), et le seuil d'activation (7.5) etait trop strict.

### Corrections appliquees

| Type | Fichier:Ligne | Changement |
|------|---------------|------------|
| MATRIX | `_shared/universalMatrix.ts:647` | NANO_MATRIX creative: subtle 0.55→0.50, balanced 0.70→0.62, intense 0.85→0.68 |
| MATRIX | `_shared/universalMatrix.ts:663` | FLUX_MATRIX creative: balanced 0.55→0.58, intense 0.62→0.63 (subtle 0.48 inchange) |
| ENGINE | `enhance-image/index.ts:2437` | Identity Pass threshold: 7.5→7.2 (expert tolerance) |
| ENGINE | `enhance-image/index.ts:2430-2476` | Fixed dead code: `hasOriginalReference` fallback now reads `image` variable |
| ENGINE | `enhance-image/index.ts:2436` | Removed `!scores.isEstimated` guard — Identity Pass now fires even on estimated scores |
| PROMPT | `enhance-image/index.ts:2453-2454` | bioPrompt enrichi: CEPHALOMETRIC ANCHORS + `face_descriptions` from Gemini analysis |

### Principe architectural
- **Biometric Fortress** = Identity Pass + CEPHALOMETRIC ANCHORS + abaissement seuil → triple filet de securite identitaire
- Les matrices Creative sont calibrees en tandem avec l'Identity Pass: valeurs plus hautes tolerees car le correctif auto-corrige les deformations
- FLUX creative intense plafonne a 0.63 (glass ceiling) — au-dela, deformation irrecuperable meme avec Identity Pass

---

## Changelog v18.13 — Mobile Prestige + Diagnostic Riche + Anti-Person Guard (2026-03-15)

### Problemes resolus (4 axes)

**Axe 1 — Mobile Prestige (E8 fix)**
Labels w-24 shrink-0 dans les rows sub-score → remplacés par `flex-col sm:flex-row` (label au-dessus sur mobile, inline sur desktop). Conteneur QuantumPanel p-3 → `sm:p-4`. Fichiers: DetailsTab.tsx, VariantCarousel.tsx.

**Axe 2 — Diagnostic Riche (E7 fix)**
Bandeau refinement affichait le nom du goal traduit. Maintenant: format `[Catégorie] → [Critère] (+delta)` ex. "Identité → Structure osseuse (+0.6)". Delta calculé depuis scores avant/après refinement. Fichiers: useEnhancementGeneration.ts, VariantCarousel.tsx, EnhancementFlow.tsx, EnhancementContext.tsx.

**Axe 3 — C5 Anti-person Guard creative eraser**
Magic Eraser en mode créatif (sans Master Canvas) pouvait régénérer la personne effacée dans les zones fill. Ajout directive ANTI-PERSON GUARD quand `renderMode === 'creative' && removalPoints.length > 0`. Fichier: enhance-image/index.ts:~1674.

**Axe 4 — Regression Stop**
Après un cycle de refinement, si le score final chute de plus de 0.5 pts, toast.warning affiché. Fichier: useEnhancementGeneration.ts.

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| UX | `DetailsTab.tsx` | sub-score rows responsive (flex-col sm:flex-row) + sm:p-4 |
| UX | `VariantCarousel.tsx` | sub-score rows responsive + diagnostic riche `Cat → Crit (±delta)` |
| UX | `EnhancementFlow.tsx` | type lastRefinementResult + delta?: number |
| UX | `EnhancementContext.tsx` | type lastRefinementResult + delta?: number |
| UX | `useEnhancementGeneration.ts` | GOAL_CRITERION_MAP + criterionDelta + regression stop |
| SAFETY | `enhance-image/index.ts:~1674` | ANTI-PERSON GUARD creative eraser |

### Architecture resultante (v18.13)
- **Mobile** : panel quantum lisible sur 320px (label au-dessus de la barre, flex-col mobile / flex-row desktop)
- **Diagnostic** : `Identité → Structure osseuse (+0.6)` — précis, localisé, delta réel
- **Creative Eraser** : ANTI-PERSON GUARD dans toutes les variantes quand eraser actif
- **Regression** : warning utilisateur si score baisse >0.5 pts après refinement

## Changelog v18.12 — Guard Étanchéité + qualityGoal Purge + Multi-Refinement (2026-03-15)

### Problemes resolus (4 axes)

**P0-1 — Magic Eraser + Master Canvas (Guard Fusion Bridge)**
Le bloc TECHNICIAN FUSION etait injecte inconditionnellement apres tout prompt faithful → conflits avec MAGIC_ERASER_DIRECTIVE (surgical removal) et POST_MASTER_CANVAS_MODE.

**P0-2 — IRIS_PROTECTION failure + contamination qualityGoal**
`signatureBlend.qualityGoal` ('attractive genuine connection-worthy' etc.) etait injecte dans ZONE_SYSTEM technicalDirectives → passait a travers la Quarantaine v18.11 → modifiait la couleur des yeux.

**P1-1+P1-2 — Refinement multi-cycle + beforeScores accuracy**
Cap de 2 cycles trop restrictif. beforeScores utilisait convertLegacy (meme valeur x16) quand initialQuantumScores absent → refinement goal arbitraire.

**P1-3 — Expertise Appliquee invisible dans DetailsTab**
Les directives techniques du Technicien (Dodge & Burn, Split Toning etc.) n'etaient pas exposees vers le frontend.

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| FIX | `enhance-image/index.ts:1631` | Guard: `&& (!removalPoints?.length) && !masterCanvasUsed` |
| FIX | `signatureBlend.ts` | `renderMode?` dans getSignatureBlend + 4 builders → qualityGoal vide si faithful |
| FIX | `useEnhancementGeneration.ts` | Cap 2→10 cycles, arret intelligent score>=9.6, beforeScores=afterScores si pas de quantum initial |
| UX | `VariantCarousel.tsx` | Tooltip mis a jour (X/10 cycles) |
| UX | `enhance-image/index.ts:2494` | `technicalDirectives` ajouté au SSE strategy payload |
| UX | `src/types/enhancement.ts` | `SSEVariantData.strategy.technicalDirectives?: string` |
| UX | `DetailsTab.tsx` | Section "Expertise Appliquee" visible si variant selectionne |

### Architecture resultante (v18.12)
- **Magic Eraser** : prompt = moteur faithful pur + MAGIC_ERASER_DIRECTIVE. Aucun mood injecte apres.
- **Master Canvas** : prompt = moteur faithful pur + POST_MASTER_CANVAS_MODE. Auto-suffisant.
- **qualityGoal faithful** : '' (vide) → fallback neutre 'Studio quality.' active → ZONE_SYSTEM propre.
- **qualityGoal creative** : inchange (garde le vocab mood Dating/Vacation/etc. pour differentiation).
- **Refinement** : cycles jusqu'a 10 ou score 9.6. beforeScores intelligent (quantum ou fallback propre).
- **Expertise Appliquee** : visible dans DetailsTab pour mode Faithful (Dodge&Burn, Split Toning etc.).

---

## Changelog v18.11 — Faithful Quarantine (2026-03-15)

### Probleme resolu
Regression identifiee depuis v18.5 : `generateContextualDerivativePrompt` injectait les "DA Mood Targets" verbeux (`"Warm approachable glow. Flattering romantic softness."`) APRES le moteur faithful. L'IA de generation lisait ces descriptions aesthetic-floues EN DERNIER et les prioritisait sur les verrous de precision BIOMETRIC_LOCK + ZONE_SYSTEM → les scores BAISSAIENT systematiquement apres enhancement.

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| FIX | `enhance-image/index.ts` | Mode Fidele : skip contextPreamble + skip contextualStr → injecte UNIQUEMENT Fusion Bridge (court, technique) |
| FIX | `_shared/contextualDerivatives.ts` | `buildContextPreamble` : guard `if (renderMode === 'faithful') return ''` en defense en profondeur |

### Architecture resultante
- Mode Fidele : moteur pur + 1 seule ligne Fusion Bridge. Aucun vocab aesthetique apres les verrous.
- Mode Creatif : deploiement complet inchange (preamble + DA Mood Targets + references contextuelles).

---

## Changelog v18.10 — Les 4 Techniciens Branchés (2026-03-15)

### Probleme resolu
Les negative prompts specifiques a chaque Technicien (Sculpteur, Coloriste, Opticien, Restaurateur) etaient calcules dans `signatureBlend.ts` mais **jamais transmis** au modele de generation Nano Banana. Resultat : tous les Techniciens recevaient le meme jeu de negatives generiques → retouches identiques et generiques pour les 4 variantes.

De plus, le DA Mood Target du Derive (ambiance Dating, LinkedIn, etc.) etait identique pour toutes les variantes — aucun pont entre la methode du Technicien et l'ambiance visee.

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| QUALITY | `enhance-image/index.ts` | `resolveNegativeConflicts()` — filtre les conflits Technicien × Derive avec word boundaries |
| INFRA | `enhance-image/index.ts` | Injection `technicianNegativePrompts` avant appel Nano Banana (Faithful uniquement) |
| INFRA | `_shared/aiClient.ts` | Parametre `technicianNegativePrompts?: string[]` dans options + injection avant `negative_prompt` final |
| QUALITY | `enhance-image/index.ts` | FUSION BRIDGE v18.10 — lie l'ambiance du Derive a la methode exclusive du Technicien actif |

### Architecture post-fix (mode Faithful)
- **4 prompts negatifs differents** : Sculpteur ≠ Coloriste ≠ Opticien ≠ Restaurateur au niveau de l'IA de generation
- **4 fusions derivees differentes** : chaque Technicien exprime l'ambiance du Derive via SA methode
- **Regle d'or preservee** : si un negatif du Technicien contredit l'ambiance du Derive, il est automatiquement revoque (l'humeur prime sur la technique)
- **Artefacts toujours bloques** : `glowing skin`, `soft focus`, `split toning` etc. ne sont jamais revoques meme si le prompt positif contient des mots similaires (word boundaries)

---

## Changelog v18.9 — Purge Pollution Creative (2026-03-15)

### Probleme resolu
En mode Faithful, les recettes Gemini (generees en mode creatif par defaut) etaient injectees dans le moteur via `GEMINI_RECIPE` (stage 1b de faithfulEngine). Ces descriptions creatives ("Apply editorial cinematic look", "golden hour clarity") polluaient les instructions destinees aux 4 methodes de retouche pro (Sculpteur/Coloriste/Opticien/Restaurateur), rendant le resultat "aleatoire" plutot que technique et precis.

De plus, les titres des variantes affichaient le nom Gemini creatif ("golden hour clarity") au lieu du titre prestige de la signature ("Le Sculpteur — Volume & Relief").

### Corrections appliquees

| Type | Fichier | Ligne | Changement |
|------|---------|-------|------------|
| QUALITY | enhance-image/index.ts | ~1472 | `recipeContext: ''` en mode Faithful — purge description creative Gemini |
| UX | enhance-image/index.ts | ~2402 | `strategy.name` utilise `signatureBlend.title` en mode Faithful |

### Architecture post-fix (mode Faithful)
- **Pilote la retouche** : `coherentPrompt` (diagnostic technique Gemini) + `signatureBlend` (ZONE_SYSTEM — 4 methodes mathematiques)
- **Supprime du moteur** : `recipeDescription` Gemini (creative, contextuelle, non-deterministe)
- **Titres affich es** : "Le Sculpteur — Volume & Relief", "Le Coloriste — Cinema", etc.
- **Mode Creatif** : inchange — `recipeDescription` toujours utilisee comme `recipeContext`

---

## Changelog v16.1+v16.2 — SSOT Strength + Quantum Convergence (2026-04-13)

### Problemes resolus
1. **Double source de verite pour le strength** : `universalMatrix.ts` et `enhance-image/index.ts` calculaient des strengths differents — le backend overridait parfois la matrice. Unified en une seule source (SSOT).
2. **Quantum scoring invisible a l'analyse initiale** : Le panneau 16 criteres ne s'affichait pas lors de la premiere analyse (avant generation). Seuls les scores legacy (4 axes) etaient visibles.
3. **Refinement deltas incorrects** : Les deltas de raffinement comparaient le score de la variante raffinee a l'image ORIGINALE au lieu du parent direct. Un raffinement +0.5 sur une variante a 8.2 affichait +1.7 (vs original 7.0) au lieu de +0.5.

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| QUALITY | `_shared/universalMatrix.ts` | SSOT Strength — toute la logique de calcul centralisee, plus de duplication |
| QUALITY | `enhance-image/index.ts` | Consomme `universalMatrix.getStrength()` directement, sans recalcul local |
| UX | `src/components/enhancement/DetailsTab.tsx` | Quantum panel affiche des l'analyse initiale (pas seulement apres generation) |
| UX | `src/components/EnhancementFlow.tsx` | Refinement deltas: compare au score du PARENT variant, pas a l'original |

### Impact
- Score de force (strength) identique entre matrice et backend — zero divergence
- Panneau 16 criteres visible des la premiere analyse — utilisateur comprend le scoring immediatement
- Deltas de raffinement precis — l'utilisateur voit la vraie progression par iteration

---

## Changelog v16.3 — Premium Inversion (2026-04-14)

### Probleme resolu
Le flux utilisateur etait : Upload → Categorie → Mode → Analyse. L'utilisateur choisissait sa categorie/focus AVANT de savoir quel mode (Faithful/Creative) il utiliserait. Consequence : les focus invalides en mode Faithful (ex: "Maquillage" pour un paysage) etaient decouverts APRES selection, via un popup de correction — anti-pattern UX (laisser l'erreur se produire puis corriger).

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| UX | `src/pages/Upload.tsx` | Inversion : Upload → Mode (step 2) → Categorie (step 3) → Analyse |
| UX | `src/components/DualModeSelector.tsx` | Micro-descriptions sous chaque bouton d'intensite + barre de charge visuelle (20%/50%/85%) |
| UX | `src/components/CategorySelector.tsx` | Badges focus grises + tooltip pour les zones invalides en Faithful. Warning inline orange |
| CLEANUP | `src/components/FaithfulModePopup.tsx` | **SUPPRIME** — remplace par prevention inline (badges grises) |
| NEW | `src/lib/faithfulFocusRules.ts` | Logique de validation focus extraite : `FAITHFUL_ALLOWED_FOCUS`, `isFocusValidForFaithful()` |
| UX | `src/components/ProgressStepper.tsx` | Steps renommes : Style (2), Zone (3), Analyse (4), Amelioration (5) |
| i18n | `src/lib/translations/*.ts` (6 fichiers) | +30 cles : descriptions intensite, labels zone, tooltips, warnings |

### Architecture post-fix
- **Flux** : upload → mode → category → analyzing → result (mode AVANT categorie)
- **Prevention > Correction** : les focus invalides sont GRISEES, pas selectionnables — plus de popup d'erreur
- **Micro-descriptions** : chaque intensite explique son effet ("Retouche invisible, peau perfectionnee" vs "Transformation creative moderee")
- **Charge bar** : indicateur visuel 20/50/85% pour ancrer la perception de l'intensite

---

## Changelog v16.3.1 — Back Buttons (2026-04-14)

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| UX | `src/pages/History.tsx` | Back button ArrowLeft ajoute dans le header |
| UX | `src/pages/Profile.tsx` | Back button ArrowLeft ajoute dans le header |
| UX | `src/pages/Upload.tsx` | Result step back → category (au lieu de mode qui sautait une etape) |

---

## Changelog v18.0 — The Architect's Seal: Ultimate Convergence Sprint (2026-04-14)

### Philosophy
V18 = "The Architect's Seal" — Resolve ALL 12 remaining audit items from VERIFICATION_ULTIME.md in a single sprint. 4-phase cascade: Intelligence → UX → Infrastructure → Certification.

### Phase 1 — Intelligence & DNA (P1 Backend)

| # | Type | Files | Description |
|---|------|-------|-------------|
| 13 | SCORING | `enhancementScoring.ts`, `types/gemini.ts`, `useEnhancementGeneration.ts`, `EnhancementFlow.tsx` | Creative Refinement Fix — skip skin_tone/skin_texture as refinement targets in Creative mode (unless catastrophic < 4.0). renderMode param added to calculateRefinementGoal. |
| 14 | WEIGHTS | `contextualWeights.ts` | Derivative-specific weights — Architecture category (6 entries), E-commerce products (technical 0.35), Editorial fashion (aesthetic 0.45). |
| 23 | SCORING | `scoringConstants.ts` (FE+BE) | Dynamic Thresholds — `getDynamicThresholds(isBlurrySource)` relaxes critical/warning for blurry sources (4.5/5.5 vs 5.5/6.5). |
| 16 | BACKEND+FE | `derivativeBlender.ts`, `enhance-image/index.ts`, `creativeEngine.ts`, `DerivativeBlendSlider.tsx`, `CategorySelector.tsx` | v19.0 Smart Derivative Blending Engine — signature-aware dimension assignment (5 dims: atmosphere/colors/outfit/lighting/framing), HSL color interpolation (saturation-preserving), semantic collision arbitrage (warm vs cold atmosphere dominance), Gemini auto-pilot weight suggestions, proportional slider redistribution, 3-derivative cap. |
| 17 | BACKEND+FE | `goldenMasterPrompt.ts`, `aiClient.ts`, `analyze-image/index.ts`, `useImageAnalysis.ts`, `Upload.tsx` | v19.1 Hybrid Brain — multi-derivative prompt injection in analysis pipeline. Compact notation ("LinkedIn (70%) + Dating (30%)") in Golden Master Prompt + aiClient fallback. Hybrid Recipes directive for Gemini. derivativeWeights parsed from request body and propagated through full chain (frontend→hook→backend→prompt). Single-derivative backward compat preserved. |

### Phase 2 — Le Miroir de Luxe (P2 Frontend)

| # | Type | Files | Description |
|---|------|-------|-------------|
| 15 | UI | `VariantCarousel.tsx` | Mini-Delta Badges — green (+X.X) / red (-X.X) badges on carousel thumbnails. |
| 24 | UI | `DetailsTab.tsx` | Simple/Expert Toggle — default shows 4 category bars only; "Expert Details" reveals 16 sub-criteria. |
| 17 | CLEANUP | `ModeSelector.tsx` (DELETED) | Orphaned component (0 imports) removed from codebase. |

### Phase 3 — Infrastructure & SEO

| # | Type | Files | Description |
|---|------|-------|-------------|
| 20 | SECURITY | `deviceFingerprint.ts` (NEW), `apiClient.ts`, `useEnhancementGeneration.ts`, `useImageAnalysis.ts` | Browser Fingerprinting — canvas+user-agent+screen djb2 hash sent as X-Device-FP header on all API calls. |
| 21 | SECURITY | `RedeemCodeCard.tsx` | Promo Code Rate Limiting — max 5 attempts per 5 minutes (localStorage-based throttle). |
| 18 | SEO | `App.tsx` | hreflang tags for 6 languages (fr, en, de, es, it, pt) + x-default + canonical URL. |
| 19 | SEO | `App.tsx` | JSON-LD structured data (SoftwareApplication / PhotoEditingApplication schema). |

### Phase 4 — Certification

| # | Type | Files | Description |
|---|------|-------|-------------|
| 22 | TESTS | `edgeCases.test.ts` (NEW) | 12 edge case tests: dynamic thresholds, creative refinement skip, stylistic tolerance, weakest scores, refinement constants. |

### Architecture Post-V18
- **Fingerprint pipeline**: Client → X-Device-FP header → Edge Functions (ready for server-side enforcement)
- **Creative DNA Intelligence**: calculateRefinementGoal is now renderMode-aware — Creative respects artistic intent
- **Dynamic Scoring**: Blurry sources get relaxed thresholds — no unfair penalties
- **Simple/Expert UX**: Non-experts see clean 4-category view; power users toggle 16-criteria detail
- **SEO Foundation**: hreflang + JSON-LD + canonical URLs for international reach
- **Test coverage**: 162 tests across 14 files (all pass)

---

## Changelog v17.0 — Expert Mirror: Transparency + GA4 + Stop Condition (2026-04-14)

### Philosophy
V17 = "The Expert Mirror" — Bridge the gap between backend intelligence and user-facing UI. ZERO backend changes. All logic in frontend `scoringConstants.ts` (SSOT).

### Changes Applied

| Axe | Type | Files | Description |
|-----|------|-------|-------------|
| 1 (P0) | TYPE | `VariantCarousel.tsx`, `types/enhancement.ts` | `isBlurrySource?: boolean` in VariantData |
| 1 (P0) | I18N | 6 translation files | `chooseFocus` renamed to localized "Zone d'amélioration" |
| 1 (P0) | I18N | 6 translation files | Focus hints for 10 categories (fashion, food, products, creative, nature, architecture, events, sports, pets, ads) |
| 2 (P1) | SCORING | `scoringConstants.ts` | Stylistic Tolerance — `isStylisticTolerance()` for skin_tone/skin_texture in Creative (6.0-7.5 range) |
| 2 (P1) | SCORING | `scoringConstants.ts` | `getWeakestScores()`, `generateDiagnosis()` helper functions |
| 2 (P1) | UI | `VariantCarousel.tsx` | Tolerant sub-scores get 🎨 prefix instead of amber/red |
| 3 (P1) | UI | `History.tsx` | Full 16-criteria quantum display with t_quantum labels + color-coded values |
| 4 (P1) | UI | `DetailsTab.tsx` | QuantumPanel: amber banner (blurry source), confidence badge (🛡 ~90%/~60%), weaknesses summary (3 worst), diagnosis display, Creative DNA tooltip |
| 4 (P1) | UI | `DetailsTab.tsx` | Stylistic tolerance blue bars in sub-score display |
| 5 (P1) | SEO | `App.tsx` | `react-helmet-async` HelmetProvider + DynamicHelmet (route-based page titles) |
| 5 (P1) | ANALYTICS | `useAnalytics.ts`, `EnhancementFlow.tsx` | GA4 tracking (glow_up_start, variant_selected, refine_clicked) |
| STOP | SCORING | `useEnhancementGeneration.ts` | Delta check: if improvement < REFINEMENT_MIN_DELTA (0.3), show "quasi-optimal" convergence toast |
| STOP | UI | `VariantCarousel.tsx` | Refine button tooltip shows "Score quasi-optimal" when score >= REFINEMENT_CEILING (9.6) |

### DNA Sovereignty Principle (v17 lesson)
- **ZERO EXCLUSION**: All 16 quantum criteria scored in ALL modes — identity is the soul of GUG
- **STYLISTIC TOLERANCE**: In Creative Intense/Balanced, skin_tone/skin_texture (6.0-7.5) shown as "🎨 Adaptation d'ambiance" with blue bar — NOT excluded from scoring
- **TRUTH TOOLTIP**: Pedagogical explanation instead of hiding criteria
- osteological + feature_fidelity remain STRICT in all modes

### Architecture Post-V17
- **SSOT**: `scoringConstants.ts` is the single source of truth for ALL frontend scoring display logic
- **No backend touched**: All transparency features computed client-side from existing quantum_scores
- **GA4**: Conversion funnel tracked (glow_up_start → variant_selected → refine_clicked)
- **Stop condition**: 3 layers — (1) REFINEMENT_CEILING >= 9.6, (2) no_refinement_needed goal, (3) delta < 0.3 convergence

---

## Changelog v16.4 — Blindage Credits + SEO + DB (2026-04-14)

### Problemes resolus
1. **Race condition Gift Cards** : La redemption etait multi-step (SELECT → check → UPDATE gift → UPDATE profile). 2 requetes simultanees pouvaient doubler les credits.
2. **Refund endpoint non-atomique** : `refund-credits/index.ts` faisait SELECT + calcul JS + UPDATE — vulnerable aux lost updates.
3. **Gift Card RLS trop permissive** : `USING (auth.uid() IS NOT NULL)` permettait a tout user authentifie de cibler n'importe quelle gift card.
4. **SEO absences** : Pas de favicon link, pas de canonical URL, pas de og:image dimensions, /admin indexable par Google.
5. **Dead code** : Block inatteignable dans `buildContextPreamble()` apres la quarantaine v18.11.

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| SECURITY | `supabase/migrations/20260414_v16_4_blindage_credits.sql` | `redeem_gift_card_v2()` — RPC atomique avec `SELECT FOR UPDATE` sur gift card ET profil |
| SECURITY | `src/components/RedeemCodeCard.tsx` | Frontend bascule sur `supabase.rpc('redeem_gift_card_v2')` — 1 appel au lieu de 5 |
| SECURITY | `supabase/functions/refund-credits/index.ts` | Bascule sur `refund_credits_atomic` RPC + suppression default amount=10 |
| SECURITY | Migration SQL | RLS gift_cards: `USING (used_by IS NULL OR used_by = auth.uid())` |
| PERF | Migration SQL | `CREATE INDEX idx_history_user_id` + `idx_history_created_at` |
| PERF | Migration SQL | FK `ON DELETE SET NULL` sur promo_codes/gift_cards |
| SEO | `index.html` | `<link rel="icon">`, `<link rel="canonical">`, `og:image:width/height` (1200x630) |
| SEO | `public/robots.txt` | `Disallow: /admin` |
| CLEANUP | `_shared/contextualDerivatives.ts` | Suppression block faithful orphelin (lignes 3436-3440) — quarantaine v18.11 preservee |

### Architecture post-fix
- **Credits** : Toute operation de credit passe par une fonction SQL avec `SELECT FOR UPDATE` — zero race condition possible
- **Audit trail** : `redeem_gift_card_v2` log dans `credit_transactions` avec metadata gift_card_id
- **RLS** : Gift cards accessibles uniquement si non-utilisees OU si deja attribuees a l'utilisateur courant
- **SEO** : favicon + canonical + og:image dimensions + admin bloque — pret pour l'indexation
- **DB** : Index sur `history(user_id)` et `history(created_at DESC)` — requetes historique instantanees meme avec 500+ photos

### Rapport d'audit associe
`docs/audits/AUDIT_FINAL_100_PERCENT.md` — Audit complet des 3 derniers axes (Derives, Credits/DB, SEO) + cross-checks inter-modules (naming, technicians, weights). 23 actions priorisees P0/P1/P2.

---

## V28.2 — Radiance Synergy (2026-04-18)

### Probleme
Le commit c45b02e (v28.1b, 17 avril) avait etendu la suppression de vocabulaire de TRACE-only (<15%) a ACCENT+TRACE (<30%) dans 3 fichiers simultanement. Cela a tue TOUTES les specs physiques (K, °, EV, stops, ratios) pour les derivatifs entre 15-30% de poids — causant une regression visible dans les descriptions sous les cartes variantes et dans la qualite des retouches faithful.

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| FIX P0 | `_shared/faithfulEngine.ts` | ACCENT tier restaure — extraction multi-unites (CCT, EV, stops, ratios) via 4 regex, SANS nom de derivatif (style trigger) |
| FIX P0 | `_shared/contextualDerivatives.ts` | ACCENT tier CCT-only restaure dans `buildFaithfulDerivativeContext()` |
| FIX P0 | `_shared/derivativeBlender.ts` | ACCENT tier 2-word physics hint restaure |
| FIX P1 | `_shared/signatureBlend.ts` | 12 faithfulGoals V1 (Sculpteur) enrichis avec EV/stops/ratios SOTA |
| FIX P0 | `enhance-image/index.ts` | SSE description: `derivatives?.[0]` → `derivative` (PRIMARY par poids) + diagnostic technique condense |

### Architecture post-fix
- **ACCENT tier (15-30%)**: Recoit specs physiques SANS nom de derivatif — equilibre entre expressivite et protection anti-style-trigger
- **TRACE tier (<15%)**: Reste a zero vocabulaire — aucun risque de hijack
- **faithfulGoals V1**: Tous les 12 derivatifs contiennent desormais des unites physiques extractables (EV, stops, ratios)
- **SSE descriptions**: Utilisent le derivatif PRIMARY (par poids via reduce()) et non le premier element du tableau

### Lecon critique
**Anti-pattern "over-correction"**: Quand on corrige un probleme de style-trigger (noms de derivatifs qui overpower le prompt), ne pas tuer TOUT le vocabulaire y compris les specs physiques qui ont ZERO pouvoir de style-hijacking. Precision chirurgicale > suppression globale.

### Rapport d'audit associe
`docs/audits/AUDIT_FAITHFUL_REGRESSION_FORENSIQUE_2026-04-18.md` — Audit forensique formel avec 6 axes (A-F), scorecard (6.5/10 pre-fix), plan 30-to-3, matrice Pareto P0/P1/P2.

---

## V28.3 — Biometric Sovereignty Final (2026-04-18)

### Probleme
Plan Gemini "V28.1 — BIOMETRIC SOVEREIGNTY" verifie par audit forensique. 3/5 axes deja 100% implementes (V23.1 Biometric Fortress, V24.0 Model-Aware Caps, SSE identityStabilized). 2 vrais gaps identifies.

### Corrections appliquees

| Type | Fichier | Changement |
|------|---------|------------|
| FIX P0 | `enhance-image/index.ts` | Fallback refinement: `referenceImageForIdentity` inclut desormais `image` (body.imageBase64) — empeche Identity Pass d'etre silencieusement saute |
| FIX P1 | `_shared/faithfulEngine.ts` | DNA LOCK + MYOLOGY FREEDOM dans HUMAN_BIOMETRIC_LOCK — separation semantique os immutable vs muscles libres |
| FIX P1 | `enhance-image/index.ts` | DNA LOCK + MYOLOGY FREEDOM dans bioPrompt (Biometric Fortress) |
| FIX P2 | `_shared/faithfulEngine.ts` | "Bigonial width" ajoute a CEPHALOMETRIC_ANCHORS |
| FIX P2 | `enhance-image/index.ts` | "Bigonial width" ajoute au bioPrompt CEPHALOMETRIC section |

### Architecture post-fix
- **Fallback chain uniforme**: Refinement Identity Pass utilise desormais la meme cascade que Biometric Fortress (originalImageUrl > originalImageBase64 > image)
- **Separation semantique**: DNA LOCK (osteological = immutable) / MYOLOGY FREEDOM (expression = libre si os pixel-fixed) — dans les 2 moteurs (faithfulEngine + bioPrompt)
- **Vocabulaire SOTA complet**: IPD + mandibular + zygomatic + bigonial — les 4 landmarks cephalometriques majeurs

### Rapport d'audit associe
`docs/audits/AUDIT_BIOMETRIC_SOVEREIGNTY_FORENSIQUE_2026-04-18.md` — Score 8.8/10, Plan A (Chirurgie Minimale) valide et execute.

---

## V29.0 — Quantum Lock Focus (2026-04-20)

### Probleme racine adresse
Plainte utilisateur recurrente : *« le refinement claim cibler les 3 sub-scores les plus faibles, mais en pratique d'autres details perdent/gagnent des points »*. Audit forensique (AUDIT_QUANTUM_LOCK_FOCUS_2026-04-20.md) a identifie 4 causes racines structurelles que V25 -> V28 avaient ratees :
1. **Dilution du prompt** : correctivePassBlock ne representait que 9-14% d'un prompt ~14 000 chars (noye dans les etages non-correctifs)
2. **buildQuantumDirective() sabotait le focus** : la phrase *« All 4 variants target every weakness »* (signatureBlend:1417) annulait le top-3 en refinement
3. **Scoring aveugle au targeting** : `scoreImageSmart` ne recevait aucun contexte, `improvement_delta` etait global → drift collateral masquait les wins cibles
4. **Regression V25.2** : `.split('.')[0]` tronquait le vocabulaire secondaire ET cassait les valeurs numeriques (`f/2.8`, `f/5.6`, `a*/b*`, `2-8px`)

### Ce que V29.0 apporte (100% additif — Zero Deconstruction)

| Fix | Fichier:Ligne | Effet |
|-----|---------------|-------|
| Retrait `.split('.')[0]` + FULL vocab PRIMARY+SECONDARY tech par secondary | `faithfulEngine.ts:485-523` | Chaque secondary passe de ~150 a ~300 chars avec vocab physique complet |
| `buildQuantumDirective` param `refinementTargets` | `signatureBlend.ts:1371-1446` | Filtre weaknesses au top-3, supprime la phrase anti-focus, synth fallback quand score > seuil |
| CORRECTIVE REINFORCEMENT END expanded ~320 -> ~1680 chars | `faithfulEngine.ts:1692-1726` | Physics hints pour primary + secondaries + IGNORE narrow-scope + safety locks ABSOLUTE (BIOMETRIC/SCENE/POSE/CLOTHING/IDENTITY) |
| `scoreImageSmart` accepte refinementGoal + secondaryGoals | `aiClient.ts:786-802` | Optional end-of-signature (backward compat) — diagnostic log only, scoring reste impartial |
| Calcul `targeted_delta` + `per_criterion_deltas` + `target_outcomes` | `enhance-image/index.ts:2395-2475` | Le user voit le score de SA demande (equipond. 1/3 des 3 cibles), pas juste le delta global |
| Statut ACHIEVED/IMPROVED/STABLE/REGRESSED par cible | `scoringConstants.ts` + `types/gemini.ts` (mirror SSOT) | Seuils : >+1.0 ACHIEVED, >+0.3 IMPROVED, `|Δ|` ≤ 0.3 STABLE, <-0.3 REGRESSED |

### UX livrees
- **Tooltip pre-refine** : *« Will focus on: osteological, skin_texture, color_harmony »* avant le clic (transparence V29)
- **Toast enrichi** : 3 deltas avec icone statut (🎯 ACHIEVED / ✅ IMPROVED / = STABLE / ⚠️ REGRESSED)
- **DetailsTab** : badge status sur les 3 sub-criteria cibles + ring + bg primary/5 (distinction visuelle des cibles vs 13 autres)
- **Banner Surgical mode** : pendant le RefinementLoader si user etait en Creative (explique le switch invisible vers Faithful precision)
- **i18n 6 langues** : willFocusOn + refinementComplete + surgicalMode (FR/EN/ES/PT/DE/IT)

### Anti-regression
- **2 tests Deno nouveaux** (`signatureBlend_v29_test.ts` 7 asserts + `faithfulEngine_v29_test.ts` 3 asserts) bloquent le retour de la phrase *« All 4 variants target every weakness »* en refinement ET verifient presence des physics hints dans REINFORCEMENT END
- **Quarantaine v18.11 respectee** : aucun ajout de texte apres `buildFaithfulPrompt()` return — toutes les modifications sont INSIDE l'assembly du prompt
- **Backward compat strict** : scoreImageSmart + getSignatureBlend nouveaux params optional en fin de signature, SSE fields V29 optionnels (initial gen = undefined)

### Scorecard
Score audit : **3.2/10 → 8.75/10 (+5.55)**. Verification post-resolution : `VERIFICATION_V29_QUANTUM_LOCK_FOCUS.md` — 13/13 Audit-Source EFFECTIVE + 6/6 Regression SAFE + 7/7 Cross-Module CONNECTED + TS = 0 erreurs.

### Cascade map (pour futures modifications)
- **Nouveau goal `fix_*` ajoute** -> mettre a jour `GOAL_TO_SUBKEY` dans FE (`enhancementScoring.ts`) ET BE (`enhance-image/index.ts:2395-2415`) + potentiellement `TECHNICIAN_WEAKNESS_AFFINITY` + `WEAKNESS_VOCABULARY` si c'est un nouveau critere
- **Modification des seuils TARGET_ACHIEVED/IMPROVED** -> MIRROR obligatoire FE (`scoringConstants.ts`) + BE (`types/gemini.ts`)
- **Nouvelle string UI refinement** -> les 6 fichiers `translations/*.ts`
- **Nouveau status au-dela de ACHIEVED/IMPROVED/STABLE/REGRESSED** -> mettre a jour `classifyTargetOutcome()` FE+BE + `TargetOutcomeStatus` type + icone map dans `useEnhancementGeneration.ts` et `DetailsTab.tsx`

### Rapports d'audit associes
- `docs/audits/AUDIT_QUANTUM_LOCK_FOCUS_2026-04-20.md` — audit forensique + Plan 30 TO 3
- `docs/audits/VERIFICATION_V29_QUANTUM_LOCK_FOCUS.md` — verification post-resolution (pre-push gate)
- `docs/audits/VERIFICATION_V25_2_REFINEMENT_POLISH.md` — footer ajoute corrigeant l'item 3 faussement resolu

---

## V30.0 — Semantic Weight Propagation + Derivative Contract (2026-04-20)

### Probleme racine adresse
Plainte utilisateur persistante : *« Quand je choisis 15% CYBERPUNK + 55% Vacation + 30% Dating apps, la repartition visuelle ne reflete pas ces pourcentages — malgre V27.0, V28.0 et V28.2 »*. Audit forensique (AUDIT_PROPORTIONAL_BLENDING_SEMANTIC_2026-04-20.md) a identifie que le transport des poids est FIDELE end-to-end **mais 5 collapse sites PRIMARY-only** dans la couche SEMANTIQUE (vs la couche PHYSICS qui est blendee depuis V27) cassent la proportionnalite :
1. `getSignatureBlend()` jamais etendu avec weights — philosophie etage 3 = 100% PRIMARY
2. `buildCreativeEngine()` motors (atmosphere/lighting/outfit) = 100% PRIMARY
3. Path mono-derive `generateContextualDerivativePrompt` = cecite totale aux weights
4. Schizophrenie Faithful : etage 2.5 blende (OK) vs etage 3 monolithique (contradiction)
5. Absence de DERIVATIVE CONTRACT explicite en tete de prompt (pas de prior semantique quantitatif)

### Ce que V30.0 apporte (100% additif — Zero Deconstruction strict)

| Fix | Fichier:Ligne | Effet |
|-----|---------------|-------|
| `buildDerivativeContract()` helper + injection etage 0a Faithful + tete Creative | `derivativeBlender.ts:889-944` + `faithfulEngine.ts:1515-1540` + `enhance-image/index.ts:1633-1670` | Prior semantique quantitatif en TETE de prompt (hierarchie explicite rank-based + NEGATIVE guidance + safety locks ABSOLUTE) |
| `buildWeightedAccentBlock()` helper + injection apres `result.philosophy` dans `getSignatureBlend()` | `signatureBlend.ts:1494-1540` + ligne 1615 append | Philosophie enrichie d'accents weight-tier-gated pour secondary/tertiary (mono-path unchanged) |
| Meme helper reuse dans `buildCreativeEngine()` (import DRY) | `creativeEngine.ts:4, 1192-1204` | Motors Creative enrichis des memes accents |
| `CHAR_BUDGET_RATIOS` constants + `getCharBudget()` | `signatureBlend.ts:1160-1180` | Budget char par tier : DOMINANT 100%, SIGNIFICANT 25%, ACCENT 10%, TRACE 0% |
| `buildWeightReminderEnd()` dual injection END (mirror V29 pattern) | `derivativeBlender.ts:946-956` + `faithfulEngine.ts:1747-1755` + `enhance-image/index.ts:1665-1670` | Re-enonce le CONTRACT en fin de prompt — recency bias anti-dilution |
| `DerivativeTransformationParams.derivativeWeights?` | `contextualDerivatives.ts:224-235` | Path mono-derive peut recevoir les weights (backward compat) |
| Log diagnostic `[V30 PROPORTIONAL BLEND]` char density | `faithfulEngine.ts:1770-1785` | Monitoring empirique de la proportion reelle dans le prompt final |

### Thresholds V28.0 preserves (SSOT alignee)
- `WEIGHT_TIER`: DOMINANT=55, SIGNIFICANT=30, ACCENT=15 — **inchanges** (plan.txt v2 proposait 50/20/10 → tranche sur V28.0 pour eviter cascade sur contextualDerivatives et deno tests V28 existants)
- Role labels dans CONTRACT : RANK-BASED (i===0 "base aesthetic layer") et non weight-tier-based — evite paradoxe "PRIMARY a 55% labellise injected accents"

### Anti-regression
- **13 tests Deno** (`proportionalBlending_v30_test.ts`) — CONTRACT presence + rank labels + guard mono-derivative + TRACE skip + V29 anti-focus phrase absence + thresholds V28.0 preserves + char budget ratios + normalizeWeights 15/55/30 audit scenario + char density quantitative
- **Quarantaine v18.11** : aucun ajout apres `buildFaithfulPrompt()` return — DERIVATIVE_CONTRACT inside sections array, WEIGHT REMINDER END via `sections.push()` AVANT `const fullPrompt = sections.join(...)`
- **Backward compat strict** : tous les nouveaux params optionnels en fin de signature. Mono-derivative path (`length < 2`) identique au comportement pre-V30

### UX livrees
V30 est **backend-only** (prompt engineering). Aucune string UI utilisateur modifiee — d'ou i18n N/A (le prompt envoye au modele image est en anglais par defaut, traduire les labels creerait de la confusion).

### Scorecard
Score audit : **4.2/10 → 9.5/10 (+5.3)**. Verification post-resolution : `VERIFICATION_V30_SEMANTIC_WEIGHT_PROPAGATION.md` (a produire post-commit pre-push).

### Cascade map (pour futures modifications)
- **Nouveau derive ajoute** (ex: pour un nouveau contexte utilisateur) → mettre a jour `getDerivativeZonePriority()` dans `signatureBlend.ts:780` avec `faithfulGoal` (utilise par `buildWeightedAccentBlock` pour le vocab accent)
- **Modification des `CHAR_BUDGET_RATIOS`** → vérifier impact sur les 13 tests deno V30 (assertions quantitatives) + documenter dans MEMORY
- **Modification des `WEIGHT_TIER` thresholds** → MIRROR obligatoire dans `contextualDerivatives.ts` (existing gates V28.0) + mise a jour tests deno V28 + V30
- **Nouveau champ SSE pour exposer char density per-derivative a l'UI** (si necessite future) → type `VariantScoreData.per_derivative_density?: Record<string, number>` + injection dans le scores object

### Rapports d'audit associes
- `docs/audits/AUDIT_PROPORTIONAL_BLENDING_SEMANTIC_2026-04-20.md` — audit forensique V30 + Plan 30 TO 3 + rétrospective V27/V28/V28.2
- `docs/audits/AUDIT_PROPORTIONAL_BLENDING_V28.md` — footer ajoute corrigeant les axes 1-2 faussement resolus (scope limite a contextualDerivatives)
