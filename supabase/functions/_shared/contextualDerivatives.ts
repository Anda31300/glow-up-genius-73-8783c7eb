/**
 * 🧠 CONTEXTUAL DERIVATIVES - INTELLIGENT TRANSFORMATION SYSTEM
 *
 * Remplace les mandates hardcodés (vacation=plage) par une logique RELATIVE à l'image source.
 *
 * 🎯 PRINCIPE:
 * - AVANT: derivative="Vacances" → FORCE "plage tropicale" (STÉRÉOTYPE)
 * - APRÈS: derivative="Vacances" → ANALYSE fond actuel → ADAPTE transformation
 *
 * 🔬 COMPATIBILITÉ:
 * - N'interfère PAS avec weightGenerator.ts (Phases 1.1, 1.2)
 * - N'interfère PAS avec safetyGuardrails.ts (Phase 2.1)
 * - N'interfère PAS avec qualityAdaptation.ts (Phase 2.2)
 * - Couche additionnelle SEULEMENT pour prompt generation
 *
 * @author Claude Code
 * @date 2025-12-05
 * @version 1.0.0
 */

export interface ImageContext {
  background: string;    // Type de fond: 'mountain', 'beach', 'urban', 'forest', 'indoor', 'studio', 'neutral'
  environment: string;   // Environment: 'natural', 'urban', 'professional', 'casual', 'domestic'
  lighting: string;      // Lighting: 'natural', 'artificial', 'mixed', 'golden_hour', 'overcast'
  setting: string;       // Setting: 'outdoor', 'indoor', 'studio', 'mixed'
}

export interface DerivativeTransformationParams {
  derivative: string;
  intensityMode: 'subtle' | 'balanced' | 'intense';
  renderMode: 'faithful' | 'creative';
  category: string;
  imageContext: ImageContext;
}

export interface FramingPromptParams {
  framingType: 'full-body' | 'upper-body' | 'face-only' | 'full-image' | 'none';
  subCategory: string;
  intensityMode: 'subtle' | 'balanced' | 'intense';
  renderMode: 'faithful' | 'creative';
  category: string;
  imageContext: ImageContext;
  baseInstruction: string; // The dynamic instruction from derivativeConstraints
}

/**
 * 🎯 PHASE 3: Generate enriched framing prompt
 *
 * Takes dynamic framing instruction from derivativeConstraints and enriches it
 * with category-specific and context-specific guidance.
 */
export function generateFramingPrompt(params: FramingPromptParams): string {
  const { framingType, subCategory, intensityMode, renderMode, category, imageContext, baseInstruction } = params;

  if (!baseInstruction) {
    return '';
  }

  let enrichedPrompt = baseInstruction;

  // 🎨 CATEGORY-SPECIFIC ENRICHMENTS
  if (category === 'Selfie/Portrait' || category === 'Couple/Group') {
    if (framingType === 'full-body') {
      enrichedPrompt += `\n\n🎯 PORTRAIT FULL BODY SPECIFICS:
- Maintain facial features and identity recognition
- ${renderMode === 'creative' && intensityMode === 'intense' ? 'IMAGINE missing body parts with REALISTIC anatomy and natural proportions' : 'Work carefully with existing body elements'}
- Natural pose: ${intensityMode === 'intense' ? 'dynamic, confident, magazine-worthy' : intensityMode === 'balanced' ? 'natural, relaxed' : 'subtle, minimal changes'}
- ${imageContext.setting === 'outdoor' ? `Outdoor ${imageContext.lighting} lighting environment` : 'Indoor/studio setting'}`;
    } else if (framingType === 'face-only') {
      enrichedPrompt += `\n\n🎯 FACIAL PORTRAIT SPECIFICS:
- Preserve ALL facial features authentically
- ${renderMode === 'creative' ? 'Flattering angles and professional portrait lighting' : 'Natural, authentic facial presentation'}
- Skin texture: natural and realistic (${intensityMode === 'intense' ? 'professional retouching but preserve texture' : 'minimal to no retouching'})`;
    } else if (framingType === 'upper-body') {
      enrichedPrompt += `\n\n🎯 UPPER BODY PORTRAIT SPECIFICS:
- Show head, shoulders, and torso clearly
- ${renderMode === 'creative' && intensityMode === 'intense' ? 'Confident, powerful upper body composition. Imagine lower torso naturally if needed.' : 'Natural upper body framing'}`;
    }
  }

  if (category === 'Fashion') {
    if (framingType === 'full-body') {
      enrichedPrompt += `\n\n👗 FASHION FULL BODY SPECIFICS:
- SHOWCASE complete outfit from head to shoes
- ${renderMode === 'creative' ? 'Dynamic editorial-style pose and composition' : 'Clean catalog-style presentation'}
- Fashion-forward framing: ${intensityMode === 'intense' ? 'bold, magazine editorial' : intensityMode === 'balanced' ? 'professional lookbook' : 'clean product showcase'}`;
    }
  }

  if (category === 'Product') {
    enrichedPrompt += `\n\n📦 PRODUCT FRAMING:
- Ensure product is CLEARLY visible and well-lit
- ${renderMode === 'creative' ? 'Creative product styling and presentation' : 'Clean, professional product photography'}
- Commercial quality: pristine presentation`;
  }

  if (category === 'Food/Beverage') {
    enrichedPrompt += `\n\n🍽️ FOOD FRAMING:
- Make food look APPETIZING and fresh
- ${renderMode === 'creative' ? 'Creative food styling and composition' : 'Natural, authentic food presentation'}
- Professional food photography quality`;
  }

  if (category === 'Nature') {
    enrichedPrompt += `\n\n🏞️ NATURE FRAMING:
- Showcase natural beauty and scenic elements
- ${imageContext.lighting === 'golden_hour' ? 'Maximize golden hour warm lighting impact' : `Work with ${imageContext.lighting} lighting conditions`}
- ${renderMode === 'creative' && intensityMode === 'intense' ? 'Dramatic landscape composition' : 'Natural scenic presentation'}`;
  }

  // 🌍 CONTEXT-BASED ENRICHMENTS
  if (imageContext.setting === 'outdoor' && renderMode === 'creative') {
    enrichedPrompt += `\n- Environment: natural outdoor with ${imageContext.lighting} lighting`;
  }

  if (imageContext.background !== 'neutral' && renderMode === 'creative' && intensityMode === 'intense') {
    enrichedPrompt += `\n- Background context: ${imageContext.background} setting (can be enhanced creatively)`;
  }

  return enrichedPrompt;
}

/**
 * 🧠 MASTER FUNCTION: Generate contextual derivative prompt
 *
 * Cette fonction remplace COMPLÈTEMENT les derivativeMandates hardcodés.
 * Elle génère des prompts ADAPTATIFS basés sur l'analyse réelle de l'image.
 */
export function generateContextualDerivativePrompt(params: DerivativeTransformationParams): string {
  const { derivative, intensityMode, renderMode, category, imageContext } = params;

  const derivativeLower = derivative.toLowerCase();

  // 🛡️ RÈGLE D'OR: Faithful mode = NO location change, only atmosphere
  if (renderMode === 'faithful') {
    return generateFaithfulModePrompt(derivative, intensityMode, imageContext);
  }

  // 🎨 Creative mode: Authorized to transform, but CONTEXTUALLY

  // 1️⃣ VACATION / VACANCES
  if (derivativeLower.includes('vacation') || derivativeLower.includes('vacances')) {
    return generateVacationPrompt(intensityMode, imageContext);
  }

  // 2️⃣ PROFESSIONAL / PROFESSIONNEL / LINKEDIN
  if (derivativeLower.includes('professional') || derivativeLower.includes('professionnel') || derivativeLower.includes('linkedin')) {
    return generateProfessionalPrompt(intensityMode, imageContext);
  }

  // 3️⃣ DATING / RENCONTRE / APPLICATIONS DE RENCONTRE
  if (derivativeLower.includes('dating') || derivativeLower.includes('rencontre')) {
    return generateDatingPrompt(intensityMode, imageContext);
  }

  // 4️⃣ SOCIAL MEDIA / RÉSEAUX SOCIAUX
  if (derivativeLower.includes('social') || derivativeLower.includes('réseaux')) {
    return generateSocialMediaPrompt(intensityMode, imageContext);
  }

  // 5️⃣ E-COMMERCE / MARKETPLACE
  if (derivativeLower.includes('commerce') || derivativeLower.includes('marketplace')) {
    return generateEcommercePrompt(intensityMode, imageContext, category);
  }

  // 6️⃣ EDITORIAL / ÉDITORIAL
  if (derivativeLower.includes('editorial') || derivativeLower.includes('éditorial')) {
    return generateEditorialPrompt(intensityMode, imageContext);
  }

  // 7️⃣ PORTFOLIO
  if (derivativeLower.includes('portfolio')) {
    return generatePortfolioPrompt(intensityMode, imageContext, category);
  }

  // 8️⃣ EVENTS / ÉVÉNEMENTS
  if (derivativeLower.includes('event') || derivativeLower.includes('événement')) {
    return generateEventsPrompt(intensityMode, imageContext);
  }

  // 9️⃣ RESTAURANT MENU / MENU RESTAURANT
  if (derivativeLower.includes('menu') || derivativeLower.includes('restaurant')) {
    return generateRestaurantMenuPrompt(intensityMode, imageContext);
  }

  // 🔟 LOOKBOOK
  if (derivativeLower.includes('lookbook')) {
    return generateLookbookPrompt(intensityMode, imageContext);
  }

  // 1️⃣1️⃣ ADS / PUBLICITÉS
  if (derivativeLower.includes('ads') || derivativeLower.includes('publicité')) {
    return generateAdsPrompt(intensityMode, imageContext, category);
  }

  // 1️⃣2️⃣ CATALOG / CATALOGUE
  if (derivativeLower.includes('catalog') || derivativeLower.includes('catalogue')) {
    return generateCatalogPrompt(intensityMode, imageContext);
  }

  // 1️⃣3️⃣ BLOG / BLOGGING
  if (derivativeLower.includes('blog')) {
    return generateBlogPrompt(intensityMode, imageContext);
  }

  // 1️⃣4️⃣ ADOPTION (Pets)
  if (derivativeLower.includes('adoption')) {
    return generateAdoptionPrompt(intensityMode, imageContext);
  }

  // 1️⃣5️⃣ PORTRAIT STUDIO
  if (derivativeLower.includes('studio') && derivativeLower.includes('portrait')) {
    return generatePortraitStudioPrompt(intensityMode, imageContext);
  }

  // ❓ FALLBACK: Generic enhancement
  return generateGenericDerivativePrompt(derivative, intensityMode, imageContext);
}

/**
 * 🛡️ FAITHFUL MODE: NO location change, only atmosphere adjustments
 */
function generateFaithfulModePrompt(derivative: string, intensityMode: string, context: ImageContext): string {
  const base = `FAITHFUL MODE - PRESERVE LOCATION: Do NOT change the setting or background location. Only adjust lighting, warmth, and atmosphere to suggest "${derivative}" mood.`;

  if (intensityMode === 'intense') {
    return `${base} Apply STRONG atmospheric adjustments (lighting, color temperature, mood) while keeping the exact same location.`;
  } else if (intensityMode === 'balanced') {
    return `${base} Apply MODERATE atmospheric enhancements to suggest the context.`;
  } else {
    return `${base} Apply SUBTLE atmospheric touches.`;
  }
}

/**
 * 1️⃣ VACATION: Contextual vacation atmosphere based on current background
 */
function generateVacationPrompt(intensityMode: string, context: ImageContext): string {
  const { background, environment } = context;

  // 🏔️ MOUNTAIN CONTEXT
  if (background.includes('mountain') || background.includes('snow') || background.includes('alpine')) {
    if (intensityMode === 'intense') {
      return '❄️ TRANSFORM to stunning WINTER VACATION paradise: enhance snowy mountain peaks, add warm cozy chalet ambiance, vibrant alpine colors, premium ski resort atmosphere, golden hour mountain lighting.';
    } else if (intensityMode === 'balanced') {
      return '⛷️ Enhance mountain background with VACATION vibe: warm winter lighting, cozy alpine atmosphere, snowy peaks enhancement, relaxed mountain getaway mood.';
    } else {
      return '🏔️ Add subtle winter vacation warmth: gentle golden tones on snow, cozy mountain ambiance, peaceful alpine retreat feel.';
    }
  }

  // 🏙️ URBAN CONTEXT
  else if (background.includes('urban') || background.includes('city') || background.includes('street') || background.includes('building')) {
    if (intensityMode === 'intense') {
      return '🌆 TRANSFORM to vibrant URBAN VACATION scene: enhance city backdrop with lively tourist atmosphere, warm golden hour city lights, cosmopolitan travel vibes, iconic city destination feel.';
    } else if (intensityMode === 'balanced') {
      return '🏙️ Enhance urban background with VACATION atmosphere: warm city evening lights, relaxed tourist exploration mood, cosmopolitan getaway vibe.';
    } else {
      return '🌃 Add subtle urban vacation mood: gentle warm city tones, casual exploration atmosphere, relaxed city break feel.';
    }
  }

  // 🏖️ BEACH CONTEXT (already coherent - just enhance)
  else if (background.includes('beach') || background.includes('ocean') || background.includes('sea') || background.includes('sand')) {
    if (intensityMode === 'intense') {
      return '🌴 DRAMATICALLY ENHANCE beach vacation paradise: ultra-vivid tropical colors, crystal-clear turquoise waters, golden sand brilliance, ultimate seaside getaway atmosphere.';
    } else if (intensityMode === 'balanced') {
      return '🏖️ Enhance beach vacation setting: warm tropical tones, vibrant ocean blues, relaxed seaside atmosphere, perfect beach holiday mood.';
    } else {
      return '🌊 Add subtle beach vacation warmth: gentle tropical tones, soft ocean breeze feel, peaceful coastal relaxation.';
    }
  }

  // 🌲 FOREST/NATURE CONTEXT
  else if (background.includes('forest') || background.includes('tree') || background.includes('nature') || background.includes('green')) {
    if (intensityMode === 'intense') {
      return '🌿 TRANSFORM to lush NATURE VACATION paradise: vibrant forest greens, eco-tourism atmosphere, adventure travel vibes, pristine natural retreat setting.';
    } else if (intensityMode === 'balanced') {
      return '🌳 Enhance forest background with VACATION atmosphere: warm natural lighting, eco-retreat vibes, peaceful nature getaway mood.';
    } else {
      return '🍃 Add subtle nature vacation warmth: gentle forest ambiance, peaceful eco-retreat feel, natural relaxation.';
    }
  }

  // 🏠 INDOOR/DOMESTIC CONTEXT
  else if (background.includes('indoor') || background.includes('room') || background.includes('home') || environment === 'domestic') {
    if (intensityMode === 'intense') {
      return '🏡 TRANSFORM to cozy STAYCATION paradise: enhance indoor space with vacation resort ambiance, warm relaxing lighting, home-vacation luxury feel.';
    } else if (intensityMode === 'balanced') {
      return '🛋️ Add indoor VACATION vibes: cozy relaxing atmosphere, warm home-retreat lighting, staycation comfort mood.';
    } else {
      return '🪴 Add subtle staycation warmth: gentle relaxing home ambiance, peaceful indoor retreat feel.';
    }
  }

  // 🎨 NEUTRAL/STUDIO CONTEXT (only case where we can propose generic locations)
  else if (background.includes('neutral') || background.includes('studio') || background.includes('plain')) {
    if (intensityMode === 'intense') {
      return '🌍 REPLACE neutral background with vibrant VACATION destination: tropical beach, mountain resort, iconic city landmark, or lush nature retreat (choose based on subject style and lighting). Create ultimate getaway atmosphere.';
    } else if (intensityMode === 'balanced') {
      return '✈️ Transform neutral background to VACATION setting: beach, mountain, city, or nature backdrop that complements subject. Add warm travel atmosphere.';
    } else {
      return '🧳 Add subtle vacation atmosphere: warm tones suggesting relaxed getaway mood, travel-ready vibe, without major background change.';
    }
  }

  // ❓ UNKNOWN CONTEXT: Generic enhancement without forcing stereotypes
  else {
    if (intensityMode === 'intense') {
      return '☀️ ENHANCE current setting with STRONG vacation atmosphere: warm vibrant lighting, relaxed holiday mood, travel-destination vibes (adapt to existing environment).';
    } else if (intensityMode === 'balanced') {
      return '🌞 Add VACATION atmosphere to current setting: warm lighting, relaxed travel mood, holiday vibes.';
    } else {
      return '🌤️ Add subtle vacation warmth: gentle relaxing tones, peaceful getaway feel.';
    }
  }
}

/**
 * 2️⃣ PROFESSIONAL: Contextual professional enhancement
 */
function generateProfessionalPrompt(intensityMode: string, context: ImageContext): string {
  const { background, environment, setting } = context;

  // 🌳 OUTDOOR PROFESSIONAL (photographer, architect, field worker)
  if (setting === 'outdoor' || background.includes('outdoor') || background.includes('nature') || background.includes('street')) {
    if (intensityMode === 'intense') {
      return '📸 ENHANCE for OUTDOOR PROFESSIONAL presence: refined natural lighting, executive outdoor confidence, sophisticated outdoor professional atmosphere (preserve outdoor setting).';
    } else if (intensityMode === 'balanced') {
      return '🏞️ Add professional polish to outdoor setting: refined lighting, executive presence, outdoor professional credibility.';
    } else {
      return '🌿 Add subtle professional refinement: clean outdoor presentation, polished look.';
    }
  }

  // 🏢 STUDIO/NEUTRAL (can transform to office/studio)
  else if (background.includes('studio') || background.includes('neutral') || background.includes('plain')) {
    if (intensityMode === 'intense') {
      return '💼 TRANSFORM to high-end PROFESSIONAL studio: premium corporate backdrop, executive lighting, sophisticated office/studio environment, top-tier professional presence.';
    } else if (intensityMode === 'balanced') {
      return '🏢 Transform to professional setting: clean corporate background, refined office/studio atmosphere, executive-ready presentation.';
    } else {
      return '📋 Add professional polish: clean background, refined corporate presentation.';
    }
  }

  // 🏠 INDOOR (home office - modern trend)
  else if (background.includes('indoor') || background.includes('room') || environment === 'domestic') {
    if (intensityMode === 'intense') {
      return '💻 ENHANCE for PROFESSIONAL home office: refined indoor lighting, modern remote-work atmosphere, executive home presence, sophisticated background.';
    } else if (intensityMode === 'balanced') {
      return '🏡 Add professional home-office vibes: refined indoor lighting, credible remote-work setting.';
    } else {
      return '🪴 Add subtle professional polish: clean indoor presentation, work-ready atmosphere.';
    }
  }

  // ❓ GENERIC
  else {
    if (intensityMode === 'intense') {
      return '🎯 ENHANCE for MAXIMUM professional impact: refined lighting, executive presence, sophisticated atmosphere (adapt to current setting).';
    } else {
      return '✨ Add professional polish: refined presentation, credible professional atmosphere.';
    }
  }
}

/**
 * 3️⃣ DATING: Contextual dating appeal (NO location change - only atmosphere)
 */
function generateDatingPrompt(intensityMode: string, context: ImageContext): string {
  // Dating derivative should PRESERVE location (policy decision)
  // Only enhance lighting and atmosphere for attractiveness

  if (intensityMode === 'intense') {
    return '💕 MAXIMUM DATING APPEAL: stunning flattering lighting, warm inviting atmosphere, highly attractive presentation, approachable charm (preserve current setting, enhance atmosphere only).';
  } else if (intensityMode === 'balanced') {
    return '😊 ENHANCE for dating appeal: flattering lighting, warm approachable atmosphere, attractive presentation.';
  } else {
    return '🌸 Add subtle dating warmth: gentle flattering lighting, friendly approachable vibe.';
  }
}

/**
 * 4️⃣ SOCIAL MEDIA: Contextual social enhancement
 */
function generateSocialMediaPrompt(intensityMode: string, context: ImageContext): string {
  const { background } = context;

  if (intensityMode === 'intense') {
    return `🚀 MAXIMIZE SOCIAL MEDIA impact: vibrant eye-catching colors, scroll-stopping appeal, trendy social atmosphere (enhance ${background} background for maximum engagement).`;
  } else if (intensityMode === 'balanced') {
    return '📱 Optimize for SOCIAL MEDIA: vibrant appealing colors, engaging presentation, shareable quality.';
  } else {
    return '✨ Add subtle social polish: gentle color enhancement, clean presentation.';
  }
}

/**
 * 5️⃣ E-COMMERCE: Product-focused contextual enhancement
 */
function generateEcommercePrompt(intensityMode: string, context: ImageContext, category: string): string {
  const { background } = context;

  // CRITICAL: Products must preserve identity
  const preservationWarning = category.toLowerCase().includes('product')
    ? 'CRITICAL: Preserve product identity, logos, and features exactly. '
    : '';

  if (background.includes('white') || background.includes('neutral') || background.includes('plain')) {
    // Clean background - perfect for e-commerce
    if (intensityMode === 'intense') {
      return `🛍️ ${preservationWarning}OPTIMIZE for E-COMMERCE: pristine clean background, professional product lighting, high-clarity detail, commercial-ready presentation.`;
    } else {
      return `🏬 ${preservationWarning}Enhance for e-commerce: clean background, clear product presentation, commercial quality.`;
    }
  } else {
    // Lifestyle/contextual background
    if (intensityMode === 'intense') {
      return `🎁 ${preservationWarning}LIFESTYLE E-COMMERCE: enhance current setting for product appeal, warm commercial lighting, aspirational presentation.`;
    } else {
      return `🛒 ${preservationWarning}Add e-commerce polish: enhance for product appeal, commercial presentation.`;
    }
  }
}

/**
 * 6️⃣ EDITORIAL: Magazine-quality contextual enhancement
 */
function generateEditorialPrompt(intensityMode: string, context: ImageContext): string {
  if (intensityMode === 'intense') {
    return '📰 DRAMATIC EDITORIAL transformation: magazine-quality lighting, cinematic mood, storytelling atmosphere, high-fashion editorial feel, bold artistic choices.';
  } else if (intensityMode === 'balanced') {
    return '📖 Editorial enhancement: magazine-quality lighting, refined storytelling atmosphere, professional editorial polish.';
  } else {
    return '📄 Subtle editorial refinement: clean editorial presentation, refined quality.';
  }
}

/**
 * 7️⃣ PORTFOLIO: Professional showcase contextual
 */
function generatePortfolioPrompt(intensityMode: string, context: ImageContext, category: string): string {
  if (intensityMode === 'intense') {
    return `🎨 PREMIUM PORTFOLIO presentation: exceptional ${category} showcase quality, professional mastery, impressive artistic execution, gallery-worthy presentation.`;
  } else if (intensityMode === 'balanced') {
    return `📂 Portfolio-quality enhancement: professional ${category} showcase, refined presentation, credible mastery.`;
  } else {
    return '📋 Subtle portfolio polish: clean professional presentation, portfolio-ready quality.';
  }
}

/**
 * 8️⃣ EVENTS: Celebration-focused contextual
 */
function generateEventsPrompt(intensityMode: string, context: ImageContext): string {
  const { background, lighting } = context;

  if (intensityMode === 'intense') {
    return `🎉 DRAMATIC EVENT transformation: vibrant celebration atmosphere, premium event lighting, festive ${background} enhancement, memorable occasion feel.`;
  } else if (intensityMode === 'balanced') {
    return '🎊 Event enhancement: festive atmosphere, celebration lighting, special occasion mood.';
  } else {
    return '🎈 Subtle event warmth: gentle celebration atmosphere, special occasion feel.';
  }
}

/**
 * 9️⃣ RESTAURANT MENU: Appetizing food presentation
 */
function generateRestaurantMenuPrompt(intensityMode: string, context: ImageContext): string {
  if (intensityMode === 'intense') {
    return '🍽️ PREMIUM MENU presentation: ultra-appetizing appearance, professional culinary lighting, haute-cuisine quality, irresistible food appeal, restaurant-quality perfection.';
  } else if (intensityMode === 'balanced') {
    return '🥘 Restaurant menu enhancement: appetizing presentation, professional culinary quality, menu-worthy appeal.';
  } else {
    return '🍴 Subtle menu polish: clean appetizing presentation, restaurant-ready quality.';
  }
}

/**
 * 🔟 LOOKBOOK: Fashion showcase
 */
function generateLookbookPrompt(intensityMode: string, context: ImageContext): string {
  if (intensityMode === 'intense') {
    return '👗 DRAMATIC LOOKBOOK presentation: high-fashion styling, premium fashion lighting, runway-quality presentation, bold style statement.';
  } else if (intensityMode === 'balanced') {
    return '👔 Lookbook enhancement: fashion-quality presentation, style showcase, polished fashion look.';
  } else {
    return '👚 Subtle lookbook polish: clean fashion presentation, style-ready quality.';
  }
}

/**
 * 1️⃣1️⃣ ADS: Commercial advertising focus
 */
function generateAdsPrompt(intensityMode: string, context: ImageContext, category: string): string {
  if (intensityMode === 'intense') {
    return `📢 MAXIMUM ADVERTISING impact: ultra-vibrant commercial appeal, attention-grabbing ${category} presentation, premium ad-quality lighting, scroll-stopping visual.`;
  } else if (intensityMode === 'balanced') {
    return `📣 Advertising enhancement: commercial appeal, eye-catching ${category} presentation, ad-worthy quality.`;
  } else {
    return '📝 Subtle advertising polish: clean commercial presentation, ad-ready quality.';
  }
}

/**
 * 1️⃣2️⃣ CATALOG: Clean product catalog
 */
function generateCatalogPrompt(intensityMode: string, context: ImageContext): string {
  if (intensityMode === 'intense') {
    return '📚 PREMIUM CATALOG quality: pristine product presentation, professional catalog lighting, exceptional clarity, catalog-perfect presentation.';
  } else {
    return '📖 Catalog enhancement: clean product presentation, catalog-worthy quality, professional polish.';
  }
}

/**
 * 1️⃣3️⃣ BLOG: Casual sharing-focused
 */
function generateBlogPrompt(intensityMode: string, context: ImageContext): string {
  if (intensityMode === 'intense') {
    return '✍️ VIBRANT BLOG content: engaging storytelling atmosphere, warm relatable feel, highly shareable quality, authentic blog aesthetic.';
  } else if (intensityMode === 'balanced') {
    return '📝 Blog enhancement: engaging presentation, warm authentic feel, shareable quality.';
  } else {
    return '📄 Subtle blog polish: clean casual presentation, blog-ready quality.';
  }
}

/**
 * 1️⃣4️⃣ ADOPTION: Pet adoption focus
 */
function generateAdoptionPrompt(intensityMode: string, context: ImageContext): string {
  if (intensityMode === 'intense') {
    return '🐾 MAXIMUM ADOPTION appeal: heart-melting pet presentation, warm loving atmosphere, irresistible cuteness, instant connection feeling, adoption-ready perfection.';
  } else if (intensityMode === 'balanced') {
    return '🐕 Adoption enhancement: adorable pet presentation, warm approachable feel, adoption-worthy appeal.';
  } else {
    return '🐈 Subtle adoption polish: clean pet presentation, friendly approachable atmosphere.';
  }
}

/**
 * 1️⃣5️⃣ PORTRAIT STUDIO: Professional studio portrait
 */
function generatePortraitStudioPrompt(intensityMode: string, context: ImageContext): string {
  const { background } = context;

  if (background.includes('studio') || background.includes('neutral')) {
    if (intensityMode === 'intense') {
      return '📸 PREMIUM STUDIO PORTRAIT: exceptional studio lighting mastery, flawless professional presentation, gallery-worthy portrait quality, studio perfection.';
    } else {
      return '🎭 Studio portrait enhancement: professional studio lighting, refined portrait presentation, studio-quality polish.';
    }
  } else {
    // Non-studio background - enhance for studio-like quality
    if (intensityMode === 'intense') {
      return '🎨 Transform to STUDIO-QUALITY portrait: professional portrait lighting, refined background treatment, studio-level presentation (preserve identity).';
    } else {
      return '📷 Add studio-quality polish: professional portrait lighting, refined presentation.';
    }
  }
}

/**
 * ❓ GENERIC FALLBACK: Universal enhancement
 */
function generateGenericDerivativePrompt(derivative: string, intensityMode: string, context: ImageContext): string {
  const { background } = context;

  if (intensityMode === 'intense') {
    return `🎯 OPTIMIZE for "${derivative}" context: enhance ${background} background to match use case, refined atmosphere, appropriate presentation for this purpose.`;
  } else if (intensityMode === 'balanced') {
    return `✨ Enhance for "${derivative}": adapt atmosphere to match use case, appropriate quality level.`;
  } else {
    return `🌟 Subtle enhancement for "${derivative}": gentle adaptation to context.`;
  }
}

/**
 * 🔍 HELPER: Analyze image context from base64 using Gemini Vision
 *
 * Analyse RÉELLE de l'image via Gemini Vision pour extraction précise du contexte.
 */
export async function extractImageContext(
  imageBase64: string,
  category: string = 'photo'
): Promise<ImageContext> {
  try {
    // Import scoreImageWithGemini (reuse existing Gemini client)
    const { scoreImageWithGemini } = await import('./aiClient.ts');

    // 🎯 Prompt spécifique pour analyse contextuelle
    const analysisPrompt = `Analyze the BACKGROUND and ENVIRONMENT of this image and describe:

1. BACKGROUND TYPE (choose ONE):
   - mountain (if snowy peaks, alpine, ski resort visible)
   - beach (if ocean, sand, seaside visible)
   - urban (if city, buildings, streets visible)
   - forest (if trees, woods, nature visible)
   - indoor (if inside room, house, building)
   - studio (if plain backdrop, neutral background)
   - neutral (if plain/white/simple background)

2. ENVIRONMENT (choose ONE):
   - natural (outdoor nature setting)
   - urban (city/street setting)
   - professional (office/studio setting)
   - casual (home/everyday setting)
   - domestic (home interior)

3. LIGHTING (choose ONE):
   - natural (daylight, outdoor light)
   - artificial (indoor lights, studio lights)
   - mixed (combination)
   - golden_hour (warm sunset/sunrise light)
   - overcast (cloudy, diffused light)

4. SETTING (choose ONE):
   - outdoor
   - indoor
   - studio
   - mixed

IMPORTANT: Focus ONLY on the BACKGROUND and ENVIRONMENT, not the subject.

Respond EXACTLY in this JSON format (no additional text):
{
  "background": "mountain",
  "environment": "natural",
  "lighting": "natural",
  "setting": "outdoor"
}`;

    // Call Gemini Vision with analysis prompt
    const result = await scoreImageWithGemini(imageBase64, category, analysisPrompt);

    // Gemini returns result with potential analysis field
    let contextData: any;

    // Try to parse JSON from result
    if (typeof result === 'string') {
      // Extract JSON from string (Gemini might add extra text)
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        contextData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in Gemini response');
      }
    } else if (result && typeof result === 'object') {
      contextData = result;
    } else {
      throw new Error('Invalid Gemini response format');
    }

    // Validate and return context
    const context: ImageContext = {
      background: contextData.background || 'neutral',
      environment: contextData.environment || 'casual',
      lighting: contextData.lighting || 'natural',
      setting: contextData.setting || 'unknown'
    };

    console.log('[ContextualDerivatives] 🔍 Gemini Vision context extracted:', context);

    return context;

  } catch (error) {
    console.warn('[ContextualDerivatives] ⚠️ Gemini Vision analysis failed, using neutral fallback:', error);

    // Fallback: neutral context
    return {
      background: 'neutral',
      environment: 'casual',
      lighting: 'natural',
      setting: 'unknown'
    };
  }
}
