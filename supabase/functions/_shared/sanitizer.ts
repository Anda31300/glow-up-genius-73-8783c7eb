/** Extracted from promptGenerator.ts — Prompt Sanitization */

// ========================================
// 🧹 PROMPT SANITIZATION (v3.0.2)
// ========================================

/**
 * AGGRESSIVE PROMPT SANITIZER v3.0.2
 * Removes ALL noise before sending to AI generation service.
 *
 * @param prompt - Raw prompt with potential noise
 * @param renderMode - 'faithful' or 'creative' for contradiction detection
 * @returns Clean, English-only, AI-optimized prompt string
 */
export function sanitizePromptForGeneration(
  prompt: string,
  renderMode?: 'faithful' | 'creative',
  detailLevel?: 'standard' | 'high' | 'ultra',
  category?: string // v16.2: Category for Landscape Shield
): string {
  if (!prompt) return '';

  let sanitized = prompt;

  // ========================================
  // STEP 0: LANDSCAPE SHIELD v16.2 — Category-aware biometric purge
  // ========================================
  // SAFETY NET: If biometric terms leaked through Gemini's coherentPrompt
  // despite the Logic Matrix, strip them for non-human categories.
  if (category) {
    const catLowerSan = category.toLowerCase();
    const isHumanCategorySan = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
      .some(h => catLowerSan.includes(h));

    if (!isHumanCategorySan) {
      const BIOMETRIC_PURGE_TERMS = [
        /\b(?:preserve|lock|match|maintain)\s+(?:exact\s+)?skin\s+tone\b/gi,
        /\bskin\s+tone\s+(?:lock|preservation|matching)\b/gi,
        /\bSKIN\s+TONE\s+LOCK\b[^.]*\.?/gi,
        /\bGENDER\s+PRESERVATION\b[^.]*\.?/gi,
        /\bAGE\s+GROUP\s+LOCK\b[^.]*\.?/gi,
        /\bCHARACTER\s+LOCK\b[^.]*\.?/gi,
        /\bMULTI-FACE\s+IDENTITY\b[^.]*\.?/gi,
        /\bFACE\s+LOCK\b[^.]*\.?/gi,
        /\bpreserve\s+authentic\s+complexion\b/gi,
        /\bpreserve\s+(?:exact\s+)?melanin\b/gi,
        /\bnatural\s+melanin\s+distribution\b/gi,
        /\blimbal\s+rings?\b/gi,
        /\bnasolabial\b/gi,
        /\bcanthal\s+tilt\b/gi,
        /\binterpupillary\s+distance\b/gi,
        /\bosteological\b/gi,
        /\bdetected_gender\b/gi,
        /\bdetected_skin_tone\b/gi,
        /\bdetected_age_group\b/gi,
      ];

      let purgeCount = 0;
      for (const pattern of BIOMETRIC_PURGE_TERMS) {
        const before = sanitized;
        sanitized = sanitized.replace(pattern, '');
        if (sanitized !== before) purgeCount++;
      }
      if (purgeCount > 0) {
        console.log(`[Sanitizer] 🛡️ v16.2 LANDSCAPE SHIELD: Purged ${purgeCount} biometric term(s) from non-human category "${category}"`);
      }
    }
  }

  // ========================================
  // STEP 1: REMOVE ALL EMOJIS (AGGRESSIVE)
  // ========================================
  // Simple but comprehensive: remove ALL characters outside basic ASCII + extended Latin
  sanitized = sanitized.replace(/[\u{1F000}-\u{1FFFF}]/gu, ''); // All emoji blocks
  sanitized = sanitized.replace(/[\u{2600}-\u{27BF}]/gu, '');   // Misc symbols & dingbats
  sanitized = sanitized.replace(/[\u{2300}-\u{23FF}]/gu, '');   // Misc technical
  sanitized = sanitized.replace(/[\u{2B00}-\u{2BFF}]/gu, '');   // Misc symbols
  sanitized = sanitized.replace(/[\u{FE00}-\u{FE0F}]/gu, '');   // Variation selectors
  sanitized = sanitized.replace(/[\u{200D}]/gu, '');            // Zero-width joiner

  // ========================================
  // STEP 1.5: REMOVE DECORATIVE BOX CHARACTERS (v6.5.6)
  // ========================================
  // These characters add visual structure in code but are noise for AI
  sanitized = sanitized.replace(/[═━─┌┐└┘├┤┬┴┼│║╔╗╚╝╠╣╦╩╬]/g, ''); // Box drawing chars
  sanitized = sanitized.replace(/[▪▫▬▭▮▯▰▱►▻◄◅◆◇◈◉◊○●◌◍◎]/g, ''); // Geometric shapes
  sanitized = sanitized.replace(/[★☆✓✔✕✖✗✘✙✚✛✜✝✞✟]/g, '');         // Stars, checks, crosses
  // v8.0.17: Convert arrows to ASCII equivalent instead of removing
  // This preserves semantic meaning like "Basic cotton → Premium weave"
  sanitized = sanitized.replace(/[→⇒]/g, '>');  // Right arrows → ">"
  sanitized = sanitized.replace(/[←⇐]/g, '<');  // Left arrows → "<"
  sanitized = sanitized.replace(/[↑↓↔↕↖↗↘↙⇑⇓⇔]/g, ''); // Other arrows removed
  sanitized = sanitized.replace(/[•◦‣⁃∙·]/g, '');                   // Bullets (keep - for lists)

  // ========================================
  // STEP 2: REMOVE MARKDOWN FORMATTING
  // ========================================
  sanitized = sanitized.replace(/\*\*([^*]+)\*\*/g, '$1');     // **bold**
  sanitized = sanitized.replace(/__([^_]+)__/g, '$1');          // __bold__
  sanitized = sanitized.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '$1'); // *italic*
  sanitized = sanitized.replace(/^#{1,6}\s+/gm, '');            // ## headers
  sanitized = sanitized.replace(/```[\s\S]*?```/g, '');         // ```code blocks```
  sanitized = sanitized.replace(/`([^`]+)`/g, '$1');            // `inline code`

  // ========================================
  // STEP 2.5: ZONE SYSTEM TECHNICAL VALUES - v6.7.0 REFACTOR
  // ========================================
  // v6.7.0: KEEP RGB values, percentages, and Zone System terminology
  // These ARE meaningful for image generation when used in structured prompts
  // REMOVED: All stripping of %, RGB, luminance values - Zone System needs them

  // Only remove truly meaningless camera metadata:
  sanitized = sanitized.replace(/[+-]?\d+\.?\d*\s*EV\b/gi, '');           // +0.7 EV (camera exposure value)
  sanitized = sanitized.replace(/[+-]?\d+K\b/gi, '');                     // -400K (Kelvin - too technical)
  sanitized = sanitized.replace(/\bby\s*[+-]?\d+K\b/gi, '');              // by -400K

  // PRESERVED (v6.7.0 Zone System):
  // - RGB values: RGB(+12, +6, -4) - CRITICAL for split toning
  // - Percentages: +15%, -8% - CRITICAL for adjustment strength
  // - Luminance zones: 0-25%, 25-75%, 75-100% - CRITICAL for Zone System
  // - gamma values: Used in color grading workflows

  // ========================================
  // STEP 2.6: WHITELIST MODE - v6.7.0 ZONE SYSTEM
  // ========================================
  // PHILOSOPHY CHANGE: Instead of removing technical terms (causing "with ." bugs),
  // we now PRESERVE all Zone System and Pro Retoucher terminology.
  //
  // WHITELISTED TERMS (NEVER REMOVE):
  // - Laplacian, Deconvolution, High-frequency, Frequency Separation
  // - Zone System, D65, D50, Split Toning, Micro-contrast
  // - RGB values, percentages, luminance zones
  // - Dodge, Burn, Curves, Levels, Clarity, Vibrance
  //
  // ONLY remove truly problematic 3D/game terms:
  // v18.8 WHITELIST UPDATE: "subsurface scattering" is VITAL dermatological physics
  // (skin translucency, light diffusion through epidermis). Used by signatureBlend
  // thermal/skin models in BOTH modes. Removing it in Faithful mode was a parity error.
  // WHITELISTED (never strip): subsurface scattering, SSS, Luminosity Masking, Kajiya-Kay
  const removeOnly3DTerms = renderMode === 'creative'
    ? [
        /\bray tracing\b/gi,                    // 3D rendering — always strip
        /\bPBR\b/gi,                            // Physically Based Rendering — always strip
      ]
    : [
        /\bambient occlusion\b/gi,              // Pure 3D rendering (no photographic equivalent)
        /\bray tracing\b/gi,                    // 3D rendering
        /\bPBR\b/gi,                            // Physically Based Rendering (3D)
        // subsurface scattering: REMOVED from strip list (v18.8) — dermatological physics
      ];
  for (const pattern of removeOnly3DTerms) {
    sanitized = sanitized.replace(pattern, '');
  }

  // 🎯 Phase 3 M9: detail_level awareness — explicitly preserve all technical terms
  if (detailLevel && detailLevel !== 'standard') {
    console.log(`[Sanitizer] Phase 3: detailLevel=${detailLevel}, ALL technical terms preserved (sharpening, deconvolution, micro-contrast)`);
  }

  // ========================================
  // STEP 2.6b: ANTI-CARTOON TERMS - v9.0.5 CRITICAL
  // ========================================
  // These terms FORCE cartoon/CGI rendering and must be stripped from ALL prompts
  // CRITICAL: "anthropomorphic" causes animal-human hybrid rendering (E005 safety filter)
  const antiCartoonTerms = [
    /\banthropomorphic\b/gi,               // Forces cartoon animal-human hybrid
    /\bhumanized\b/gi,                     // Forces human features on animals
    /\bhumanoid\b/gi,                      // Forces human-like appearance
    /\bmascot\b/gi,                        // Character design term
    /\bcharacter design\b/gi,              // Animation/illustration term
    /\bcartoon\b/gi,                       // Obvious cartoon trigger
    /\bpixar\b/gi,                         // CGI animation studio style
    /\bdisney\b/gi,                        // Animation studio style
    /\bdreamworks\b/gi,                    // Animation studio style
    /\bghibli\b/gi,                        // Animation studio style
    /\b3d render(ed)?\b/gi,                // CGI rendering
    /\bcgi\b/gi,                           // Computer Generated Imagery
    /\billustration\b/gi,                  // Drawing style
    /\banimated\b/gi,                      // Animation style
    /\banime\b/gi,                         // Anime style
    /\bcomic\b/gi,                         // Comic book style
    /\bplush\b/gi,                         // Stuffed toy appearance
    /\bstuffed\b/gi,                       // Stuffed toy appearance
    /\btoy.?like\b/gi,                     // Toy appearance
    /\bfurry art\b/gi,                     // Anthropomorphic art style
    /\bchibi\b/gi,                         // Cute exaggerated anime style
    /\bstylized\b/gi,                      // Non-photorealistic
  ];
  for (const pattern of antiCartoonTerms) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 2.7: ORPHAN PREPOSITION CLEANUP - v6.7.0 BUG FIX (v9.0.8: Added "by")
  // ========================================
  // Fix "with .", "without .", "using .", "by ." bugs caused by empty variables
  // These patterns detect orphaned prepositions followed by only punctuation
  // v9.0.8: Added "by" for patterns like "Reduce overexposure by ."
  sanitized = sanitized.replace(/\b(with|without|using|via|through|by)\s+\./g, '.');
  sanitized = sanitized.replace(/\b(with|without|using|via|through|by)\s+,/g, ',');
  sanitized = sanitized.replace(/\b(with|without|using|via|through)\s+(with|without|using)\b/g, '$2');
  sanitized = sanitized.replace(/\band\s+(skin|texture|detail)?\s*\./g, '.');
  // v9.0.8: Additional cleanup for broken variable patterns
  sanitized = sanitized.replace(/\s+by\s*\.\s*/gi, '. ');   // " by ." or " by." → ". "
  sanitized = sanitized.replace(/\s+with\s*\.\s*/gi, '. '); // " with ." → ". "

  // ========================================
  // STEP 2.7b: TYPO EXTERMINATION - v9.0.11 NUCLEAR
  // ========================================
  // DIRECT KILL: "bagRED" is a persistent ghost typo (source unknown, possibly Gemini hallucination)
  // This regex will catch it regardless of where it comes from
  sanitized = sanitized.replace(/\bbagRED\b/gi, 'background');  // bagRED → background
  sanitized = sanitized.replace(/\bbag\s*RED\b/gi, 'background'); // bag RED → background
  sanitized = sanitized.replace(/\bbackgr[oe]und\s*RED\b/gi, 'background'); // backgroundRED → background

  console.log(`[Sanitizer] 💀 v9.0.11: bagRED extermination check passed`);

  // ========================================
  // STEP 2.7c: FAITHFUL LEAK KILLER - v9.8.1 NUCLEAR
  // ========================================
  // When in CREATIVE mode, strip all Faithful-mode directives that might
  // have leaked from precomputedStrategies or Gemini analysis.
  // These terms restrict Creative freedom and cause "SCENE LOCK" pollution.
  if (renderMode === 'creative') {
    const faithfulLeakTerms = [
      /\bSCENE[_\s]?LOCK\b[^.]*\.?/gi,
      /\bCOLOR[_\s]?LOCK\b[^.]*\.?/gi,
      /\bPOSE[_\s]?LOCK\b[^.]*\.?/gi,
      /\bCLOTHING[_\s]?LOCK\b[^.]*\.?/gi,
      /\bGEOMETRY[_\s]?LOCK\b[^.]*\.?/gi,
      /\bFINAL[_\s]?LOCK\b[^.]*\.?/gi,
      /\bBACKGROUND\s+PRESERVATION\b[^.]*\.?/gi,
      /\bSCENE\s+PRESERVATION\b[^.]*\.?/gi,
      /\bMaintain\s+composition\b[^.]*\.?/gi,
      /\bDo\s+not\s+add\s+objects\b[^.]*\.?/gi,
      /\bDo\s+not\s+change\s+identity\b[^.]*\.?/gi,
      /\bRestore\s+quality\s+only\b[^.]*\.?/gi,
      /\bFORBIDDEN:\s*Add\s+objects\b[^.]*\.?/gi,
    ];
    for (const pattern of faithfulLeakTerms) {
      sanitized = sanitized.replace(pattern, '');
    }
    console.log(`[Sanitizer] 🧹 v9.8.1: FAITHFUL LEAK KILLER active (Creative mode)`);
  }

  // ========================================
  // STEP 2.7d: IDENTITY PARASITE NEUTRALIZER - v15.9 BIOMETRIC GOD
  // ========================================
  // Replace terms that instruct AI to modify facial geometry or remove skin texture.
  // CONDITIONAL (Ajustement 3): Only activate if prompt contains human-subject
  // context keywords. This prevents damaging legitimate uses in product/architecture
  // descriptions (e.g., "flawless marble surface" stays untouched).
  const humanContextKeywords = /\b(skin|makeup|base|face|complexion|beauty|cheek|lip|brow|eye|lash|contour|foundation|concealer|blush|highlight)\b/i;
  const hasHumanContext = humanContextKeywords.test(sanitized);

  if (hasHumanContext) {
    const identityParasiteReplacements: Array<[RegExp, string]> = [
      // CRITICAL: Skin texture destruction terms (longest patterns first to avoid partial matches)
      [/\bflawless luminous base\b/gi, 'refined even-tone base'],
      [/\bflawless luminous skin\b/gi, 'refined luminous makeup on natural skin'],
      [/\bluminous porcelain skin\b/gi, 'refined luminous makeup on natural skin'],
      [/\bflawless luminous\b/gi, 'refined even-tone'],
      [/\bluminous porcelain\b/gi, 'refined luminous makeup'],
      [/\bmatte porcelain base\b/gi, 'matte refined base'],
      [/\bflawless skin\b/gi, 'clear even-toned skin'],
      [/\bflawless base\b/gi, 'refined even-tone base'],
      [/\bporcelain skin\b/gi, 'clear refined complexion'],
      [/\bporcelain base\b/gi, 'matte refined base'],
      // CRITICAL: Bone structure alteration terms (in makeup context)
      [/\bsculpted cheekbones\b/gi, 'contour-highlighted cheekbones'],
      [/\bsculpted contour\b/gi, 'contour makeup'],
      [/\bsculpted cheeks\b/gi, 'contour-highlighted cheeks'],
      [/\bcontoured cheeks\b/gi, 'contour-highlighted cheeks'],
      [/\bcontoured cheekbone\b/gi, 'contour-highlighted cheekbone'],
      // MODERATE: Over-smoothing trigger terms
      [/\bSkin smoothed\b/g, 'Skin refined'],
      [/\bglass-skin base\b/gi, 'hydrated dewy-finish base'],
    ];

    let parasiteCount = 0;
    for (const [pattern, replacement] of identityParasiteReplacements) {
      const before = sanitized;
      sanitized = sanitized.replace(pattern, replacement);
      if (sanitized !== before) parasiteCount++;
    }
    if (parasiteCount > 0) {
      console.log(`[Sanitizer] v15.9 IDENTITY PARASITE NEUTRALIZER: ${parasiteCount} parasites neutralized (human context detected)`);
    }
  } else {
    console.log(`[Sanitizer] v15.9 IDENTITY PARASITE NEUTRALIZER: SKIPPED (no human context keywords detected)`);
  }

  // ========================================
  // STEP 2.8: REMOVED - v6.7.0
  // ========================================
  // Previous version stripped technical enhancement lines, destroying Zone System.
  // Now PRESERVED: All technical directives pass through to AI.

  // ========================================
  // STEP 3: REMOVE META-LABELS (AGGRESSIVE)
  // ========================================
  const metaPatterns = [
    /\bMANTRA:\s*/gi,
    /\bPHASE\s*\d+[A-Z]?:\s*/gi,
    /\bCONTEXT:\s*/gi,
    /\bNOTE:\s*/gi,
    /\bSECTION:\s*/gi,
    /\bSTEP\s*\d+:\s*/gi,
    /\bRULE\s*\d+:\s*/gi,
    /\bLAW\s*\d+[A-Za-z]?:\s*/gi,
    /\bLAW OF [A-Z]+:\s*/gi,
    /\bTIP:\s*/gi,
    /\bREMINDER:\s*/gi,
    /\bDEBUG:\s*/gi,
    /\bCRITICAL:\s*/gi,
    /\bIMPORTANT:\s*/gi,
    /\bWARNING:\s*/gi,
    /\bLEGAL NOTICE:\s*/gi,
    /\bGOLDEN RULE:\s*/gi,
    // v6.5.8: Creative mode labels
    /\bAUTHORIZATION\s*\([^)]*\)\s*:\s*/gi,  // AUTHORIZATION (CREATIVE INTENSE):
    /\bFRAMING GUIDANCE\s*\([^)]*\)\s*:\s*/gi, // FRAMING GUIDANCE (subcategory: ...):
    /\bRENDERING STYLE\s*\([^)]*\)\s*:\s*/gi,  // RENDERING STYLE (CREATIVE MODE):
    /\bUSAGE CONTEXT\s*\([^)]*\)\s*:\s*/gi,    // USAGE CONTEXT (events):
    /\bPOSTURE CORRECTION AUTHORIZATION\s*\([^)]*\)\s*:\s*/gi, // POSTURE CORRECTION AUTHORIZATION (...):
    /\bFRAMING REQUIREMENT EMPHASIS\s*:\s*/gi, // FRAMING REQUIREMENT EMPHASIS:
    /\bMANDATORY FRAMING GUIDANCE\s*\([^)]*\)\s*:\s*/gi, // MANDATORY FRAMING GUIDANCE (upper body):
    /\bCREATIVE ENHANCEMENT\s*:\s*/gi,         // CREATIVE ENHANCEMENT:
    /\bCREATIVE MODE\s*:\s*/gi,                // CREATIVE MODE:
    /\bPRIMARY OBJECTIVE\s*:\s*/gi,            // PRIMARY OBJECTIVE:
    /\bCORE CREATIVE PRINCIPLES\s*:\s*/gi,     // CORE CREATIVE PRINCIPLES:
    /\bFORBIDDEN\s*\([^)]*\)\s*:\s*/gi,        // FORBIDDEN (lazy, not creative):
    /\bENCOURAGED\s*\([^)]*\)\s*:\s*/gi,       // ENCOURAGED (professional):
    /\bPRIORITY WEIGHTS\s*:\s*/gi,             // PRIORITY WEIGHTS:
    // v7.6.0: Prompt Monster cleanup - conversational noise
    /\bThink like:?\s*[^.\n]+\.?\s*/gi,        // Think like: Professional photographer...
    /\bWHY THIS MATTERS[^:\n]*:?\s*/gi,        // WHY THIS MATTERS AT 0.65:
    /\bWHY:\s*[^\n]+\n?/gi,                    // WHY: explanation lines
    /\bRESULT:\s*[^\n]+\n?/gi,                 // RESULT: explanation lines
    /\bThis creates the\s+[^\n]+\n?/gi,        // This creates the SIBLING EFFECT
    /\bZone\s*\d+:\s*/gi,                      // Zone 1: Zone 2:
    /\(\d+-\d+%\s*lum\)/gi,                    // (0-25% lum) (25-50% lum)
    /═{3,}/g,                                  // ═══════════ decorative lines
    /─{3,}/g,                                  // ─────────── decorative lines
  ];

  for (const pattern of metaPatterns) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 3.5: FIX TYPOS & CORRUPTED WORDS (v6.5.8)
  // ========================================
  sanitized = sanitized.replace(/\bALLOWEDSIONS?\b/gi, 'PERMISSIONS');    // ALLOWEDSIONS → PERMISSIONS
  sanitized = sanitized.replace(/\bcompletee\b/gi, 'complete');           // completee → complete
  sanitized = sanitized.replace(/\bALLOWEDSION\b/gi, 'PERMISSION');       // singular form

  // ========================================
  // STEP 4: TRANSLATE FRENCH TO ENGLISH (COMPREHENSIVE)
  // ========================================
  const frenchToEnglish: Record<string, string> = {
    // From derivativeConstraints.ts
    'CADRER CRÉATIVEMENT': 'Frame creatively',
    'CADRER FORTEMENT': 'Frame strongly',
    'CADRER': 'Frame',
    'CRÉATIVEMENT': 'creatively',
    'LIBERTÉ CRÉATIVE TOTALE': 'total creative freedom',
    'LIBERTÉ CRÉATIVE': 'creative freedom',
    'liberté créative': 'creative freedom',
    'DRAMATIQUES AUTORISÉS': 'dramatic changes authorized',
    'CHANGEMENTS AUTORISÉS': 'changes authorized',
    'composition complète': 'complete composition',
    'Composition complète': 'Complete composition',
    'portrait facial': 'facial portrait',
    'recadrage serré': 'tight cropping',
    'gros plan': 'close-up',
    'Gros plan': 'Close-up',
    'qualité magazine': 'magazine quality',
    'éclairage parfait': 'perfect lighting',
    'haut du corps': 'upper body',
    'de la taille vers le haut': 'from waist up',
    'tête, épaules, torse': 'head, shoulders, torso',
    'plan pied complet': 'full body shot',
    'corps entier': 'full body',
    'proportions réalistes': 'realistic proportions',
    'pose confiante': 'confident pose',
    'selon LAW': 'according to LAW',
    'Permettre ajustements': 'Allow adjustments',
    'subtils de pose': 'subtle pose',
    'Finition professionnelle': 'Professional finish',
    'Transformer vêtements': 'Transform clothing',
    'Transformer selon': 'Transform according to',
    'ajouter staging': 'add staging',
    'Réimaginer': 'Reimagine',
    'dynamiquement': 'dynamically',
    'visibilité complète': 'complete visibility',
    'angles flatteurs': 'flattering angles',
    'composition dynamique': 'dynamic composition',
    'présentation': 'presentation',
    'continuation naturelle': 'natural continuation',
    'Générer parties': 'Generate parts',
    'manquantes': 'missing',
    'naturellement et professionnellement': 'naturally and professionally',
    'IMAGINER': 'IMAGINE',
    'Élargir doucement': 'Gently widen',
    'révéler plus': 'reveal more',
    'suggérer naturellement': 'naturally suggest',
    'présence': 'presence',
    'ajustements artistiques': 'artistic adjustments',
    // Common terms
    'arrière-plan': 'background',
    'arriere-plan': 'background',
    'visage': 'face',
    'coiffure': 'hairstyle',
    'maquillage': 'makeup',
    'tenue': 'outfit',
    'image complète': 'complete image',
    'interdit': 'forbidden',
    'autorisé': 'authorized',
    'AUTORISÉ': 'AUTHORIZED',
    'jamais': 'never',
    'JAMAIS': 'NEVER',
    'toujours': 'always',
    'préserver': 'preserve',
    'PRÉSERVER': 'PRESERVE',
    'améliorer': 'enhance',
    'transformer': 'transform',
    'nettoyer': 'clean',
    'supprimer': 'remove',
    'ajouter': 'add',
    'réseaux sociaux': 'social media',
    'événement': 'event',
    'mariage': 'wedding',
    'vacances': 'vacation',
    'professionnel': 'professional',
    'rencontre': 'dating',
    'déverrouillage': 'unlock',
    'verrouillé': 'locked',
    'déverrouillé': 'unlocked',
    'époustouflant': 'stunning',
    'mettre en valeur': 'highlight',
    'METTRE EN VALEUR': 'HIGHLIGHT',
    'montrer': 'show',
    'MONTRER': 'SHOW',
    'assurer': 'ensure',
    'ASSURER': 'ENSURE',
    'inclure': 'include',
    'capturer': 'capture',
    'CAPTURER': 'CAPTURE',
    'optimiser': 'optimize',
    'OPTIMISER': 'OPTIMIZE',
    'maximiser': 'maximize',
    'clairement': 'clearly',
    'complètement': 'completely',
    'équilibrée': 'balanced',
    'équilibré': 'balanced',
    'visible': 'visible',
    'visibles': 'visible',
    'naturelle': 'natural',
    'naturel': 'natural',
    'audacieux': 'bold',
    'dramatique': 'dramatic',
    'DRAMATIQUE': 'DRAMATIC',
    'significatif': 'significant',
    'PERMIS': 'ALLOWED',
    'permis': 'allowed',
    // Additional terms from derivativeConstraints.ts (duplicates removed)
    'MAINTENIR': 'MAINTAIN',
    'maintenir': 'maintain',
    'ÉTENDRE': 'EXTEND',
    'étendre': 'extend',
    'GÉNÉRER': 'GENERATE',
    'générer': 'generate',
    'CRÉER': 'CREATE',
    'créer': 'create',
    'AJUSTER': 'ADJUST',
    'ajuster': 'adjust',
    'CADRAGE': 'FRAMING',
    'cadrage': 'framing',
    'composition': 'composition',
    'FOCUS sur': 'FOCUS on',
    'focus sur': 'focus on',
    'du haut': 'from top',
    'vers le haut': 'upward',
    'vers le bas': 'downward',
    'de la taille': 'from waist',
    'complet': 'complete',
    'complète': 'complete',
    'naturellement': 'naturally',
    'professionnellement': 'professionally',
    'AUDACIEUSEMENT': 'BOLDLY',
    'audacieusement': 'boldly',
    'FORTEMENT': 'STRONGLY',
    'fortement': 'strongly',
    'doucement': 'gently',
    'exactement': 'exactly',
    'strictement': 'strictly',
    'originaux': 'original',
    'original': 'original',
    'majeurs': 'major',
    'mineurs': 'minor',
    'existant': 'existing',
    'existants': 'existing',
    'manquant': 'missing',
    'recadrage': 'crop',
    'recadré': 'cropped',
    'serré': 'tight',
    'silhouette': 'figure',
    'menton': 'chin',
    'front': 'forehead',
    'épaules': 'shoulders',
    'torse': 'torso',
    'jambes': 'legs',
    'pieds': 'feet',
    'cheveux': 'hair',
    'peau': 'skin',
    'yeux': 'eyes',
    'lèvres': 'lips',
    'pose': 'pose',
    'angle': 'angle',
    'éclairage': 'lighting',
    'qualité': 'quality',
    'vêtement': 'garment',
    'vêtements': 'clothing',
    'accessoire': 'accessory',
    'accessoires': 'accessories',
    'bijoux': 'jewelry',
    'chaussures': 'footwear',
    'pantalon': 'pants',
    'jupe': 'skirt',
    'chemise': 'shirt',
    'veste': 'jacket',
    'sac': 'bag',
    'plat': 'dish',
    'boisson': 'drink',
    'dessert': 'dessert',
    'ingrédients': 'ingredients',
    'table': 'table',
    'dressage': 'setting',
    'appétissant': 'appetizing',
    'gourmand': 'gourmet',
    'produit': 'product',
    'emballage': 'packaging',
    'marque': 'brand',
    'animal': 'animal',
    'propriétaire': 'owner',
    'race': 'breed',
    'mouvement': 'movement',
    'action': 'action',
    'espace': 'space',
    'intérieur': 'interior',
    'extérieur': 'exterior',
    'bâtiment': 'building',
    'façade': 'facade',
    'architectural': 'architectural',
    'pièce': 'room',
    'groupe': 'group',
    'équipe': 'team',
    'orateur': 'speaker',
    'moment': 'moment',
    'spontané': 'candid',
    'authentique': 'authentic',
    'artistique': 'artistic',
    'créatif': 'creative',
    'commercial': 'commercial',
    'lifestyle': 'lifestyle',
    'vertical': 'vertical',
    'horizontal': 'horizontal',
    'panoramique': 'panoramic',
    'paysage': 'landscape',
    'monument': 'monument',
    'détail': 'detail',
    'texture': 'texture',
    'couleur': 'color',
    'forme': 'shape',
    'design': 'design',
    'élément': 'element',
    'éléments': 'elements',
    'sujet': 'subject',
    'sujets': 'subjects',
    // v6.5.6: SignatureBlend titles and common Faithful terms
    'Variante 1 :': 'Variant 1:',
    'Variante 2 :': 'Variant 2:',
    'Variante 3 :': 'Variant 3:',
    'Variante 4 :': 'Variant 4:',
    'Variante': 'Variant',
    'Texture Peau Naturelle': 'Natural Skin Texture',
    'Équilibre Lumière': 'Light Balance',
    'Précision Couleur': 'Color Accuracy',
    'Correction Complète': 'Full Technical',
    'PROTECTION ZONES': 'PROTECTION ZONES',
    'ZONE-BASED': 'ZONE-BASED',
    'GEMINI-ADAPTIVE': 'GEMINI-ADAPTIVE',
    'LUMINOSITY MASKING': 'LUMINOSITY MASKING',
    'TECHNIQUE ENHANCEMENT': 'TECHNIQUE ENHANCEMENT',
    'VISUAL IDENTITY': 'VISUAL IDENTITY',
    'EXPLICITLY FORBIDDEN': 'EXPLICITLY FORBIDDEN',
    'DOMINANT APPROACH': 'DOMINANT APPROACH',
    'APPLICATION ORDER': 'APPLICATION ORDER',
    'DERIVATIVE CONTEXT': 'DERIVATIVE CONTEXT',
    'TECHNICAL STACK': 'TECHNICAL STACK',
    'COLORIMETRY': 'COLORIMETRY',
    'COLOR IDENTITY': 'COLOR IDENTITY',
    'GOLDEN WARMTH': 'GOLDEN WARMTH',
    'COOL EDITORIAL': 'COOL EDITORIAL',
    'NATURAL VIBRANT': 'NATURAL VIBRANT',
    'TECHNICAL POLISH': 'TECHNICAL POLISH',
    // Common signatureBlend phrases
    'Sun-Kissed Luminosity': 'Sun-Kissed Luminosity',
    'High-Fashion Sophistication': 'High-Fashion Sophistication',
    'True Colors Enhanced': 'True Colors Enhanced',
    'Pure Correction Reference': 'Pure Correction Reference',
    'Skin Focus': 'Skin Focus',
    'Light Balance': 'Light Balance',
    'Color Accuracy': 'Color Accuracy',
    'Full Technical': 'Full Technical',
    // Additional French terms found in prompts
    'Peau': 'Skin',
    'Lumière': 'Light',
    'Couleur': 'Color',
    'Complète': 'Complete',
    'Naturelle': 'Natural',
    'Équilibre': 'Balance',
    'Précision': 'Precision',
    'Correction': 'Correction',
  };

  // Sort by length (longest first) to avoid partial replacements
  const sortedFrench = Object.entries(frenchToEnglish)
    .sort((a, b) => b[0].length - a[0].length);

  for (const [french, english] of sortedFrench) {
    const frenchRegex = new RegExp(french.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    sanitized = sanitized.replace(frenchRegex, english);
  }

  // ========================================
  // STEP 5: REMOVE REMAINING FRENCH SENTENCES
  // ========================================
  // Remove lines that are predominantly French (contain accented characters + French patterns)
  const frenchLinePatterns = [
    /^.*[éèêëàâäùûüîïôöç].*(?:du|de la|des|pour|avec|dans|sur|vers|jusqu|qu'|l'|d').*$/gim,
  ];

  for (const pattern of frenchLinePatterns) {
    // Don't remove, just log (too aggressive might break valid content)
  }

  // ========================================
  // STEP 6: ANTI-CONTRADICTION LOGIC
  // ========================================
  if (renderMode === 'faithful') {
    const creativeContradictions = [
      /dramatic transformation/gi,
      /complete transformation/gi,
      /transform clothing/gi,
      /change outfit/gi,
      /style upgrade/gi,
      /metamorphosis/gi,
      /geometry correction authorized/gi,
      /total creative freedom/gi,
      /dramatic changes authorized/gi,
    ];
    for (const regex of creativeContradictions) {
      sanitized = sanitized.replace(regex, '');
    }
  }

  // ========================================
  // STEP 6.5: FEAR TERMS BLACKLIST - v7.0.1 CLEAN SLATE
  // ========================================
  // PHILOSOPHY: Faithful mode is "THE BEST VERSION OF THIS SHOT"
  // Not "preservation mode" - we OPTIMIZE lighting, we don't fear it.
  //
  // v7.0.1 CLEAN SLATE UPDATE:
  // - ALLOWED (Technical Nuance): subtle, gentle, minimal, imperceptible, soft
  // - BANNED (Fear/Injonction): barely, don't touch, conservative, under-enhance
  //
  // Only ban terms that EXPLICITLY tell the AI to do nothing or fear change.
  // Technical nuance terms (subtle, gentle) are NECESSARY for Subtle mode.
  //
  const fearTermsBlacklist = [
    // === FEAR/INJONCTION TERMS (cause paralysis) ===
    /\bconservative\b/gi,                    // Triggers under-enhancement
    /\bunder-enhance\b/gi,                   // Explicit under-enhancement
    /\bbarely\b/gi,                          // Reduces confidence - use "imperceptible" instead
    /\bdon'?t touch\b/gi,                    // Absolute preservation = no improvement
    /\bleave as[- ]?is\b/gi,                 // Absolute preservation
    /\bkeep original lighting\b/gi,          // ENEMY #1 of semantic relighting
    /\bpreserve original lighting\b/gi,      // ENEMY #1 variant
    /\boriginal lighting\b/gi,               // Just remove "original" from lighting context
    /\bno enhancement needed\b/gi,           // Tells AI to do nothing
    /\bno correction needed\b/gi,            // Tells AI to do nothing
    /\bno changes? needed\b/gi,              // Tells AI to do nothing
    /\bavoid enhancement\b/gi,               // Fear of enhancement
    /\bavoid modification\b/gi,              // Fear of modification
    // === REMOVED FROM BAN (v7.0.1) - These are valid technical nuance terms ===
    // /\bminimal change\b/gi,               // NOW ALLOWED - valid for subtle adjustments
    // /\bminimal changes\b/gi,              // NOW ALLOWED
    // /\bsubtly preserve\b/gi,              // NOW ALLOWED - valid combination
    // /\bsubtle preservation\b/gi,          // NOW ALLOWED
    // /\bgently preserve\b/gi,              // NOW ALLOWED - valid for gentle adjustments
    // /\bminimize changes?\b/gi,            // NOW ALLOWED
    // /\bminimize enhancement\b/gi,         // NOW ALLOWED
    // /\bslight\b/gi,                       // NOW ALLOWED - valid for slight adjustments
  ];

  for (const pattern of fearTermsBlacklist) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 6.55: FORBIDDEN_PHRASES - v7.8.2 SCORCHED EARTH
  // ========================================
  // CRITICAL: These phrases MUST NEVER appear in final prompts.
  // They add noise, cause confusion, or indicate broken code.
  const FORBIDDEN_PHRASES = [
    /\bIn order to\b/gi,
    /\bMake sure to\b/gi,
    /\bPlease\b/gi,
    /\bAttempt to\b/gi,
    /\bThe goal is\b/gi,
    /\bThis variant focuses on\b/gi,
    /\bAs described above\b/gi,
    /\bUniversal required\b/gi,
    /\bUniversal forbidden\b/gi,
    /\bBiometric identity lock\b/gi,
    /\bPhotorealism enforcement\b/gi,
    /\bAnti-sibling rules?\b/gi,
    /\[object Object\]/gi,  // Code bug indicator
    /\bLAW 3\b/gi,          // Legacy reference
    /\bLaw 3\b/gi,
    /\bSIBLING EFFECT\b/gi,
    /\bWhy this matters\b/gi,
  ];

  for (const pattern of FORBIDDEN_PHRASES) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 6.57: POSE LEAKS & SYNTAX BUGS - v7.12.1 FAITHFUL PURITY
  // ========================================
  // PROBLEM: Old Gemini analyses (coherentPrompt) contain pose transformation
  // directives that pollute FAITHFUL mode which should NEVER change pose.
  //
  // POSE LEAKS BLACKLIST:
  // - "Dramatic pose changes are AUTHORIZED"
  // - "You may transform casual pose"
  // - "adjust viewing angle for maximum impact"
  // - "pose:" followed by permissive text
  //
  // SYNTAX BUGS:
  // - Orphan phrases ending with " ." due to missing variables
  // ========================================
  const POSE_LEAKS_BLACKLIST = [
    // === POSE TRANSFORMATION LEAKS (FAITHFUL SHOULD NEVER TOUCH POSE) ===
    /\bDramatic pose changes are AUTHORIZED\b/gi,
    /\bYou may transform casual pose\b/gi,
    /\badjust viewing angle for maximum impact\b/gi,
    /\bpose adjustments? (?:are |is )?authorized\b/gi,
    /\bpose transformation\b/gi,
    /\btransform(?:ing)? (?:the )?pose\b/gi,
    /\bchange(?:ing)? (?:the )?pose\b/gi,
    /\bmodify(?:ing)? (?:the )?pose\b/gi,
    /\bpose:\s*[^.\n]*(?:authorized|allowed|permitted|transform|change|dramatic)[^.\n]*/gi,
    // === ANGLE TRANSFORMATION LEAKS ===
    /\bangle adjustments? (?:are |is )?authorized\b/gi,
    /\bviewing angle (?:changes?|modifications?) (?:are |is )?(?:authorized|allowed)\b/gi,
    /\bchange(?:ing)? (?:the )?(?:viewing )?angle\b/gi,
    // === v8.1 FEAR TERMS (cause under-enhancement) ===
    /\bavoid changes?\b/gi,
  ];

  for (const pattern of POSE_LEAKS_BLACKLIST) {
    sanitized = sanitized.replace(pattern, '');
  }

  // === SYNTAX BUGS: Orphan phrases with isolated periods ===
  // Pattern: "Some text word ." where variable was missing
  // Examples: "Shift color temperature ." / "Apply enhancement ."
  sanitized = sanitized.replace(/\b\w+\s+\w+\s+\.\s*(?=\n|$)/g, ''); // "word word ." at end
  sanitized = sanitized.replace(/\s+\.\s*(?=\n)/g, '\n');            // " ." before newline
  sanitized = sanitized.replace(/\s+\.\s+\./g, '.');                 // " . ." → "."
  sanitized = sanitized.replace(/\s{2,}\./g, '.');                   // "  ." → "."

  console.log(`[Sanitizer] 🛡️ v7.12.1: Pose leaks and syntax bugs cleaned`);

  // ========================================
  // STEP 6.6: PRESERVE → LOCK REPLACEMENT - v6.8.0
  // ========================================
  // "Preserve" is ambiguous (preserve pixels vs preserve identity).
  // "LOCK" is surgical: locks specific elements while allowing optimization.
  //
  // CONTEXTUAL RULES:
  // - "Preserve bone structure" → "LOCK bone structure" (specific)
  // - "Preserve lighting" → REMOVED (we re-light, not preserve)
  // - "Preserve identity" → "LOCK identity" (specific)
  // - "Preserve image" → REMOVED (too broad, causes paralysis)

  // Remove overly broad "preserve" statements
  sanitized = sanitized.replace(/\bpreserve\s+(the\s+)?image\b/gi, '');
  sanitized = sanitized.replace(/\bpreserve\s+(the\s+)?photo\b/gi, '');
  sanitized = sanitized.replace(/\bpreserve\s+(the\s+)?lighting\b/gi, '');
  sanitized = sanitized.replace(/\bpreserve\s+(the\s+)?original\b/gi, '');

  // Convert specific "preserve" to surgical "LOCK"
  sanitized = sanitized.replace(/\bpreserve\s+(bone\s+structure|skeletal|facial\s+structure)/gi, 'LOCK $1');
  sanitized = sanitized.replace(/\bpreserve\s+(identity|identities)/gi, 'LOCK $1');
  sanitized = sanitized.replace(/\bpreserve\s+(clothing|garment|outfit)\s+(color|hue|tone)/gi, 'LOCK $1 $2');
  sanitized = sanitized.replace(/\bpreserve\s+(skin\s+tone)/gi, 'LOCK $1');

  // ========================================
  // STEP 7: REMOVE REDUNDANT LABELS (v6.5.6)
  // ========================================
  // These labels are repeated throughout but add no value for AI
  const redundantLabels = [
    /\bZONE\s*\d+\s*:/gi,                    // ZONE 1:, ZONE 2:, etc.
    /\bV\d+\s+(SIGNATURE|COLOR|VISUAL)\b/gi, // V1 SIGNATURE, V2 COLOR, etc.
    /\bTARGET\s*:/gi,                        // TARGET:
    /\bACTION\s*:/gi,                        // ACTION:
    /\bGOAL\s*:/gi,                          // GOAL:
    /\bADJUSTMENT\s*:/gi,                    // ADJUSTMENT:
    /\bEMPHASIS\s*:/gi,                      // EMPHASIS:
    // v9.6.6 FIX: AVOID: and FORBIDDEN: REMOVED from stripping!
    // These labels are CRITICAL for negative instructions - stripping them inverts the meaning!
    // Before: "⛔ FORBIDDEN: Add objects" → After strip: "⛔ Add objects" = POSITIVE instruction = BUG!
    // /\bAVOID\s*:/gi,                      // ❌ REMOVED - Stripping this inverts negative instructions
    /\bBALANCE\s*:/gi,                       // BALANCE:
    /\bPRIORITY\s*:/gi,                      // PRIORITY:
    /\bCONCEPT\s*:/gi,                       // CONCEPT:
    /\bEFFECT\s*:/gi,                        // EFFECT:
    // /\bFORBIDDEN\s*:/gi,                  // ❌ REMOVED - Stripping this inverts negative instructions
  ];

  for (const pattern of redundantLabels) {
    sanitized = sanitized.replace(pattern, '');
  }

  // ========================================
  // STEP 7.5: ORPHAN SYNTAX CLEANUP - v9.0.11
  // ========================================
  // Fix broken phrases from variable stripping or translation artifacts
  // Examples: "Add a to the cat" → "Add to the cat"
  //           ", , , ," → ","
  //           "created by ." → "created"

  // Orphan articles before "to the": "Add a to the" → "Add to the"
  sanitized = sanitized.replace(/\b(a|an)\s+to\s+the\b/gi, 'to the');

  // Multiple commas with optional spaces: ", , ," → ","
  sanitized = sanitized.replace(/,(\s*,)+/g, ',');

  // Orphan "the the" duplicates
  sanitized = sanitized.replace(/\bthe\s+the\b/gi, 'the');

  // Orphan prepositions at end: "Add to ." → "Add."
  sanitized = sanitized.replace(/\b(to|for|from|in|on|at)\s+\./g, '.');

  // Double periods: ".." → "."
  sanitized = sanitized.replace(/\.{2,}/g, '.');

  // Orphan colons: ": ." → "."
  sanitized = sanitized.replace(/:\s*\./g, '.');

  // Empty parenthetical content: "( )" or "(  )" → ""
  sanitized = sanitized.replace(/\(\s+\)/g, '');
  // v10.7 FIX: Remove parentheses with only whitespace or trailing space before )
  sanitized = sanitized.replace(/\(\s*\)/g, '');                    // ()
  sanitized = sanitized.replace(/\([^)]*\s+\)/g, (match) => {       // (SOMETHING )
    const inner = match.slice(1, -1).trim();
    return inner ? `(${inner})` : '';
  });

  console.log(`[Sanitizer] 🧹 v9.0.11: Orphan syntax cleaned`);

  // ========================================
  // STEP 8: FINAL CLEANUP (v6.5.6 Enhanced)
  // ========================================
  sanitized = sanitized.replace(/\n{3,}/g, '\n\n');     // Max 2 newlines
  sanitized = sanitized.replace(/[ \t]{2,}/g, ' ');     // Max 1 space
  sanitized = sanitized.replace(/^\s+$/gm, '');         // Remove whitespace-only lines
  sanitized = sanitized.replace(/^[\s:,.\-]+$/gm, '');  // Remove lines with only punctuation
  sanitized = sanitized.replace(/\(\s*\)/g, '');        // Remove empty parentheses
  sanitized = sanitized.replace(/\[\s*\]/g, '');        // Remove empty brackets
  sanitized = sanitized.replace(/:\s*\n/g, '\n');       // Remove trailing colons
  sanitized = sanitized.split('\n').map(l => l.trim()).join('\n');
  sanitized = sanitized.replace(/\n{3,}/g, '\n\n');     // Re-apply max 2 newlines after cleanup
  sanitized = sanitized.trim();

  console.log(`[Sanitizer] CLEANED: ${prompt.length} → ${sanitized.length} chars (${Math.round((1 - sanitized.length / prompt.length) * 100)}% reduction)`);

  return sanitized;
}
