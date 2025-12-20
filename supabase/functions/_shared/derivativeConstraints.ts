/**
 * DERIVATIVE-AWARE CONSTRAINTS - v6.7.0 STANDARDIZED (ENGLISH-ONLY)
 *
 * ALL prompts are in ENGLISH regardless of UI language key.
 * AI models (Nano Banana/Flux/SD) understand English at 99%.
 * No more legacy compositionRules - only optimized faithful/creative structures.
 */

export interface FramingConstraint {
  type: 'full-image' | 'face-only' | 'upper-body' | 'full-body' | 'none';
  mandatoryForAllStrategies: boolean;
  preservationAdjustment: number;
  scoringBonus: number;

  // v6.7.0: ONLY optimized structure - NO legacy compositionRules
  faithful: {
    subtle: string;
    balanced: string;
    intense: string;
  };
  creative: {
    subtle: string;
    balanced: string;
    intense: string;
  };
}

// ═══════════════════════════════════════════════════════════════════
// v6.7.0 OPTIMIZED TEMPLATES (ENGLISH-ONLY, SURGICAL, NO DEFENSIVE VOCAB)
// These templates are used by ALL language variants
// ═══════════════════════════════════════════════════════════════════

const FULL_IMAGE_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Maintain full scene composition. Technical polish only. Original framing locked.",
    balanced: "Full scene composition. Professional adjustments allowed. Framing structure locked.",
    intense: "Full scene with pro-level enhancements. Clothing/hair polish allowed. Original framing locked."
  },
  creative: {
    subtle: "Full scene with subtle creative refinements. Minor pose adjustments allowed.",
    balanced: "Full scene with creative freedom. Pose and angle adjustments authorized.",
    intense: "Full scene with MAXIMUM creative latitude. Pose, angle, staging, clothing changes AUTHORIZED per LAW 3."
  }
};

const FACE_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Tight portrait crop chin-to-forehead. Minimal adjustments. Face boundaries locked.",
    balanced: "Professional facial close-up. Optimize framing. Identity locked.",
    intense: "Magazine-quality tight facial crop. Maximum skin polish. Bone structure LOCKED."
  },
  creative: {
    subtle: "Flattering facial close-up. Subtle lighting optimization.",
    balanced: "Editorial facial portrait. Professional lighting and composition.",
    intense: "Cover-quality facial portrait. Dramatic lighting. Perfect skin presentation (texture visible)."
  }
};

const UPPER_BODY_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Frame waist-up. Minimal adjustments. Original boundaries locked.",
    balanced: "Professional upper body portrait. Head, shoulders, torso visible. Identity locked.",
    intense: "Strong upper body framing. Bold composition. Bone structure LOCKED."
  },
  creative: {
    subtle: "Upper body with subtle creative framing. Natural presentation.",
    balanced: "Dynamic upper body portrait. Confident pose. Magazine-quality.",
    intense: "Powerful upper body shot. Dynamic pose AUTHORIZED. Editorial presentation."
  }
};

const FULL_BODY_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Show more body if cropped. Minimal extension. Work with existing elements.",
    balanced: "Extend frame to reveal more body naturally. Anatomical correctness mandatory.",
    intense: "Full head-to-feet framing. Bold composition adjustments. Anatomy and identity LOCKED."
  },
  creative: {
    subtle: "Expand to suggest full body. Subtle artistic adjustments.",
    balanced: "Full body with natural pose. Generate missing parts with correct anatomy.",
    intense: "Professional full-body shot. GENERATE missing parts with PERFECT anatomy. Dynamic pose AUTHORIZED."
  }
};

// ═══════════════════════════════════════════════════════════════════
// OUTFIT / FASHION TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const OUTFIT_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Focus on clothing. Minimal color correction. Fabric texture locked.",
    balanced: "Enhance clothing presentation. Professional lighting on fabric. Original colors locked.",
    intense: "Magazine-quality outfit shot. Maximum fabric detail. Hue and saturation LOCKED."
  },
  creative: {
    subtle: "Flattering outfit presentation. Subtle styling optimization.",
    balanced: "Editorial outfit shot. Dynamic fabric presentation. Styling improvements allowed.",
    intense: "High-fashion outfit shot. Dramatic fabric rendering. Full styling freedom."
  }
};

const FULL_OUTFIT_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Show complete outfit top-to-bottom. Minimal adjustments. All clothing visible.",
    balanced: "Full outfit from head to shoes. Professional presentation. Original garments locked.",
    intense: "Complete look head-to-feet. Maximum polish. All clothing items LOCKED."
  },
  creative: {
    subtle: "Complete outfit with subtle enhancements. Natural styling.",
    balanced: "Full look with creative styling. Pose adjustments allowed.",
    intense: "Full editorial look. Complete styling freedom. Dynamic pose AUTHORIZED."
  }
};

const UPPER_FASHION_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Frame upper garments (shirt, jacket). Minimal adjustments. Fabric locked.",
    balanced: "Professional upper clothing shot. Torso and shoulders visible. Colors locked.",
    intense: "Editorial upper-body fashion. Maximum fabric detail. Original garments LOCKED."
  },
  creative: {
    subtle: "Flattering upper clothing presentation. Subtle improvements.",
    balanced: "Dynamic upper fashion shot. Professional styling.",
    intense: "High-fashion upper body. Full creative latitude on presentation."
  }
};

const LOWER_FASHION_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Frame lower garments (pants, skirt, shoes). Minimal adjustments.",
    balanced: "Professional lower clothing shot. Clear garment visibility. Colors locked.",
    intense: "Editorial lower-body fashion. Maximum detail. Original garments LOCKED."
  },
  creative: {
    subtle: "Flattering lower clothing presentation.",
    balanced: "Dynamic lower fashion shot. Professional styling.",
    intense: "High-fashion lower body. Full creative latitude."
  }
};

const FLAT_LAY_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Top-down flat lay. Minimal adjustments. All elements visible.",
    balanced: "Professional flat lay composition. Organized presentation. Items locked.",
    intense: "Magazine-quality flat lay. Maximum organization. All items LOCKED."
  },
  creative: {
    subtle: "Artistic flat lay with subtle refinements.",
    balanced: "Creative flat lay composition. Styling improvements allowed.",
    intense: "Editorial flat lay. Full creative freedom on arrangement."
  }
};

const ACCESSORIES_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Focus on accessories (jewelry, bags). Minimal adjustments.",
    balanced: "Professional accessory shot. Detail visibility. Original items locked.",
    intense: "Editorial accessory focus. Maximum detail. Items LOCKED."
  },
  creative: {
    subtle: "Flattering accessory presentation.",
    balanced: "Creative accessory styling. Professional presentation.",
    intense: "High-fashion accessory shot. Full styling freedom."
  }
};

const FOOTWEAR_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Frame footwear clearly. Shape and design visible. Minimal adjustments.",
    balanced: "Professional shoe shot. Detail visibility. Original appearance locked.",
    intense: "Editorial footwear. Maximum detail and polish. Color LOCKED."
  },
  creative: {
    subtle: "Flattering footwear presentation.",
    balanced: "Creative shoe styling. Dynamic angles allowed.",
    intense: "High-fashion footwear shot. Full creative freedom."
  }
};

// ═══════════════════════════════════════════════════════════════════
// MAKEUP / HAIR TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const MAKEUP_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Tight face focus for makeup. Skin texture visible. Minimal adjustments.",
    balanced: "Close portrait for makeup detail. Professional lighting. Makeup colors locked.",
    intense: "Magazine-quality makeup shot. Maximum skin polish (texture visible). Makeup LOCKED."
  },
  creative: {
    subtle: "Flattering makeup presentation. Subtle lighting optimization.",
    balanced: "Editorial makeup portrait. Professional beauty lighting.",
    intense: "Cover-quality beauty shot. Dramatic lighting. Artistic makeup enhancement."
  }
};

const HAIRSTYLE_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Frame top of head to shoulders. Hairstyle visible. Minimal adjustments.",
    balanced: "Professional hair portrait. Complete hairstyle visible. Hair color locked.",
    intense: "Editorial hair shot. Maximum hair detail. Color and style LOCKED."
  },
  creative: {
    subtle: "Flattering hair presentation. Subtle shine optimization.",
    balanced: "Dynamic hair portrait. Professional styling.",
    intense: "High-fashion hair shot. Dramatic lighting. Full styling latitude."
  }
};

// ═══════════════════════════════════════════════════════════════════
// GROUP / COUPLE TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const GROUP_FACES_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Tight framing on group faces. All faces visible. Minimal adjustments.",
    balanced: "Professional group facial close-up. All identities locked.",
    intense: "Magazine-quality group faces. Maximum polish. All identities LOCKED."
  },
  creative: {
    subtle: "Flattering group facial portrait. Subtle optimization.",
    balanced: "Editorial group portrait. Professional lighting.",
    intense: "Cover-quality group shot. Dramatic lighting. Perfect skin presentation."
  }
};

const GROUP_COMPOSITION_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Balanced group framing. All subjects visible. Minimal adjustments.",
    balanced: "Professional group composition. All positions locked.",
    intense: "Editorial group shot. Maximum polish. Positions LOCKED."
  },
  creative: {
    subtle: "Flattering group arrangement. Subtle optimization.",
    balanced: "Dynamic group composition. Balanced presentation.",
    intense: "High-impact group shot. Creative positioning allowed."
  }
};

// ═══════════════════════════════════════════════════════════════════
// FOOD TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const FULL_DISH_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Show complete dish and presentation. Minimal adjustments.",
    balanced: "Professional food shot. Full dish visible. Colors locked.",
    intense: "Editorial food photography. Maximum appetite appeal. Original dish LOCKED."
  },
  creative: {
    subtle: "Appetizing dish presentation. Subtle optimization.",
    balanced: "Creative food styling. Professional presentation.",
    intense: "High-end food photography. Full styling freedom."
  }
};

const FOOD_CLOSEUP_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Tight framing on food details. Texture visible. Minimal adjustments.",
    balanced: "Professional food detail shot. Appetizing textures. Colors locked.",
    intense: "Editorial macro food. Maximum texture detail. Colors LOCKED."
  },
  creative: {
    subtle: "Appetizing close-up. Subtle texture enhancement.",
    balanced: "Creative food detail. Professional lighting.",
    intense: "High-end food macro. Dramatic lighting and texture."
  }
};

const DRINK_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Frame complete drink. Glass and content visible. Minimal adjustments.",
    balanced: "Professional beverage shot. Appetizing presentation. Colors locked.",
    intense: "Editorial drink photography. Maximum appeal. Colors LOCKED."
  },
  creative: {
    subtle: "Appetizing drink presentation. Subtle optimization.",
    balanced: "Creative beverage styling. Professional presentation.",
    intense: "High-end beverage shot. Full styling freedom."
  }
};

const INGREDIENTS_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Frame ingredients clearly. Organized composition. Minimal adjustments.",
    balanced: "Professional ingredient shot. All elements visible. Colors locked.",
    intense: "Editorial ingredient display. Maximum freshness appeal. LOCKED."
  },
  creative: {
    subtle: "Appetizing ingredient arrangement. Subtle optimization.",
    balanced: "Creative ingredient styling. Professional composition.",
    intense: "High-end ingredient shot. Full arrangement freedom."
  }
};

const TABLE_SETTING_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Show complete table setting. Overall composition. Minimal adjustments.",
    balanced: "Professional table shot. Full setting visible. Arrangement locked.",
    intense: "Editorial table setting. Maximum elegance. Arrangement LOCKED."
  },
  creative: {
    subtle: "Elegant table presentation. Subtle optimization.",
    balanced: "Creative table styling. Professional composition.",
    intense: "High-end table shot. Full styling freedom."
  }
};

// ═══════════════════════════════════════════════════════════════════
// PRODUCTS TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const FULL_PRODUCT_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Show complete product. Clear visibility. Minimal adjustments.",
    balanced: "Professional product shot. Full product visible. Appearance locked.",
    intense: "Commercial-quality product. Maximum detail. Appearance LOCKED."
  },
  creative: {
    subtle: "Appealing product presentation. Subtle optimization.",
    balanced: "Creative product styling. Professional presentation.",
    intense: "High-end product photography. Full styling freedom."
  }
};

const PACKAGING_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Focus on packaging. Labels visible. Minimal adjustments.",
    balanced: "Professional packaging shot. Full package visible. Design locked.",
    intense: "Commercial packaging. Maximum clarity. Design LOCKED."
  },
  creative: {
    subtle: "Appealing packaging presentation. Subtle optimization.",
    balanced: "Creative packaging styling. Professional presentation.",
    intense: "High-end packaging shot. Full styling freedom."
  }
};

const LIFESTYLE_PRODUCT_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Product in context. Natural setting. Minimal adjustments.",
    balanced: "Professional lifestyle shot. Product visible. Context locked.",
    intense: "Editorial lifestyle product. Maximum appeal. Context LOCKED."
  },
  creative: {
    subtle: "Aspirational context. Subtle optimization.",
    balanced: "Creative lifestyle styling. Professional setting.",
    intense: "High-end lifestyle shot. Full context freedom."
  }
};

// ═══════════════════════════════════════════════════════════════════
// PETS TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const PET_PORTRAIT_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Pet as main subject. Portrait framing. Minimal adjustments.",
    balanced: "Professional pet portrait. Animal clearly visible. Features locked.",
    intense: "Editorial pet portrait. Maximum appeal. Features LOCKED."
  },
  creative: {
    subtle: "Charming pet presentation. Subtle optimization.",
    balanced: "Creative pet portrait. Professional lighting.",
    intense: "High-end pet photography. Dramatic lighting allowed."
  }
};

const FULL_PET_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Show complete pet. Full animal visible. Minimal adjustments.",
    balanced: "Professional full pet shot. Complete body visible. Markings locked.",
    intense: "Editorial full pet. Maximum detail. Markings LOCKED."
  },
  creative: {
    subtle: "Complete pet presentation. Subtle optimization.",
    balanced: "Creative pet styling. Dynamic pose allowed.",
    intense: "High-end pet photography. Full creative latitude."
  }
};

const OWNER_PET_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Owner and pet together. Balanced framing. Minimal adjustments.",
    balanced: "Professional owner+pet shot. Both visible. Identities locked.",
    intense: "Editorial owner+pet. Maximum connection. Identities LOCKED."
  },
  creative: {
    subtle: "Charming owner+pet moment. Subtle optimization.",
    balanced: "Creative duo portrait. Professional presentation.",
    intense: "High-end owner+pet shot. Full creative latitude."
  }
};

const PET_ACTION_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Dynamic pet moment. Movement captured. Minimal adjustments.",
    balanced: "Professional action shot. Movement clear. Pet features locked.",
    intense: "Editorial pet action. Maximum energy. Features LOCKED."
  },
  creative: {
    subtle: "Dynamic pet capture. Subtle optimization.",
    balanced: "Creative action shot. Motion enhancement allowed.",
    intense: "High-energy pet photography. Full motion freedom."
  }
};

const BREED_DETAIL_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Focus on breed characteristics. Morphology visible. Minimal adjustments.",
    balanced: "Professional breed shot. Distinctive features visible. Markings locked.",
    intense: "Editorial breed detail. Maximum detail. Markings LOCKED."
  },
  creative: {
    subtle: "Flattering breed presentation. Subtle optimization.",
    balanced: "Creative breed focus. Professional lighting.",
    intense: "High-end breed photography. Dramatic lighting allowed."
  }
};

// ═══════════════════════════════════════════════════════════════════
// NATURE / LANDSCAPE TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const FULL_VIEW_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Wide panoramic view. All elements visible. Minimal adjustments.",
    balanced: "Professional landscape. Full scene visible. Composition locked.",
    intense: "Editorial landscape. Maximum scenic impact. Composition LOCKED."
  },
  creative: {
    subtle: "Scenic panorama. Subtle color grading.",
    balanced: "Creative landscape. Artistic color treatment.",
    intense: "High-impact landscape. Full creative color grading."
  }
};

const LANDMARK_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Monument as main subject. Prominent framing. Minimal adjustments.",
    balanced: "Professional landmark shot. Monument clearly visible. Structure locked.",
    intense: "Editorial landmark. Maximum architectural impact. Structure LOCKED."
  },
  creative: {
    subtle: "Flattering landmark presentation. Subtle optimization.",
    balanced: "Creative landmark styling. Artistic lighting.",
    intense: "High-impact landmark. Dramatic lighting allowed."
  }
};

const SCENIC_DETAIL_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Close focus on scenic detail. Texture visible. Minimal adjustments.",
    balanced: "Professional nature detail. Macro framing. Colors locked.",
    intense: "Editorial nature macro. Maximum texture. Colors LOCKED."
  },
  creative: {
    subtle: "Artistic nature detail. Subtle optimization.",
    balanced: "Creative macro styling. Artistic color treatment.",
    intense: "High-end nature macro. Full creative color freedom."
  }
};

const GOLDEN_HOUR_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Optimize warm light. Atmospheric quality. Minimal adjustments.",
    balanced: "Professional golden hour. Maximum warm impact. Original tones locked.",
    intense: "Editorial golden hour. Maximum atmosphere. Tones LOCKED."
  },
  creative: {
    subtle: "Enhanced golden hour. Subtle warmth optimization.",
    balanced: "Creative golden hour. Artistic warm grading.",
    intense: "High-impact golden hour. Full creative warm grading."
  }
};

// ═══════════════════════════════════════════════════════════════════
// ARCHITECTURE TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const EXTERIOR_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Full building exterior. Architectural lines visible. Minimal adjustments.",
    balanced: "Professional exterior. Full facade. Lines locked.",
    intense: "Editorial exterior. Maximum architectural impact. Lines LOCKED."
  },
  creative: {
    subtle: "Flattering exterior. Subtle lighting optimization.",
    balanced: "Creative architectural shot. Artistic lighting.",
    intense: "High-impact exterior. Dramatic lighting allowed."
  }
};

const INTERIOR_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Frame interior space. Room layout visible. Minimal adjustments.",
    balanced: "Professional interior. Spatial sense. Layout locked.",
    intense: "Editorial interior. Maximum spatial impact. Layout LOCKED."
  },
  creative: {
    subtle: "Flattering interior. Subtle lighting optimization.",
    balanced: "Creative interior styling. Professional presentation.",
    intense: "High-end interior. Full staging freedom."
  }
};

const ARCHITECTURAL_DETAIL_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Focus on architectural detail. Texture visible. Minimal adjustments.",
    balanced: "Professional detail shot. Material clarity. Texture locked.",
    intense: "Editorial architectural detail. Maximum texture. LOCKED."
  },
  creative: {
    subtle: "Artistic detail focus. Subtle optimization.",
    balanced: "Creative architectural detail. Artistic lighting.",
    intense: "High-end detail. Dramatic lighting allowed."
  }
};

const STAGING_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Professional staging. Space presentation. Minimal adjustments.",
    balanced: "Real estate quality. Best light. Arrangement locked.",
    intense: "Editorial staging. Maximum appeal. Arrangement LOCKED."
  },
  creative: {
    subtle: "Aspirational staging. Subtle optimization.",
    balanced: "Creative staging. Professional presentation.",
    intense: "High-end staging. Full arrangement freedom."
  }
};

// ═══════════════════════════════════════════════════════════════════
// EVENTS TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const GROUP_SHOT_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "All people visible. Balanced group. Minimal adjustments.",
    balanced: "Professional group. All positions locked.",
    intense: "Editorial group shot. Maximum polish. Positions LOCKED."
  },
  creative: {
    subtle: "Flattering group moment. Subtle optimization.",
    balanced: "Creative group composition. Dynamic energy.",
    intense: "High-impact group. Full creative positioning."
  }
};

const COUPLE_HIGHLIGHT_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Couple as focal point. Both visible. Minimal adjustments.",
    balanced: "Professional couple shot. Romantic composition. Identities locked.",
    intense: "Editorial couple. Maximum connection. Identities LOCKED."
  },
  creative: {
    subtle: "Romantic couple moment. Subtle optimization.",
    balanced: "Creative couple styling. Professional presentation.",
    intense: "High-end couple shot. Full creative latitude."
  }
};

const SPEAKER_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Speaker waist-up. Face and gestures visible. Minimal adjustments.",
    balanced: "Professional speaker shot. Presentation framing. Identity locked.",
    intense: "Editorial speaker. Maximum presence. Identity LOCKED."
  },
  creative: {
    subtle: "Dynamic speaker moment. Subtle optimization.",
    balanced: "Creative speaker styling. Professional lighting.",
    intense: "High-impact speaker. Dramatic lighting allowed."
  }
};

const CANDIDS_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Natural candid moment. Spontaneous composition. Minimal adjustments.",
    balanced: "Professional candid. Authentic framing. Moment locked.",
    intense: "Editorial candid. Maximum authenticity. Moment LOCKED."
  },
  creative: {
    subtle: "Authentic moment capture. Subtle optimization.",
    balanced: "Creative candid styling. Professional enhancement.",
    intense: "High-end candid. Full creative enhancement."
  }
};

// ═══════════════════════════════════════════════════════════════════
// SPORTS / FITNESS TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const ACTION_SHOT_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Dynamic action captured. Movement visible. Minimal adjustments.",
    balanced: "Professional action. Energy clear. Motion locked.",
    intense: "Editorial action. Maximum energy. Motion LOCKED."
  },
  creative: {
    subtle: "Dynamic moment. Subtle optimization.",
    balanced: "Creative action styling. Professional energy.",
    intense: "High-impact action. Full motion enhancement."
  }
};

const POSE_FORM_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Athletic pose visible. Technique clear. Minimal adjustments.",
    balanced: "Professional form shot. Body positioning locked.",
    intense: "Editorial form. Maximum technique clarity. Form LOCKED."
  },
  creative: {
    subtle: "Flattering form presentation. Subtle optimization.",
    balanced: "Creative athletic styling. Professional lighting.",
    intense: "High-end athletic. Dramatic lighting allowed."
  }
};

const EQUIPMENT_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Equipment clearly visible. Complete item. Minimal adjustments.",
    balanced: "Professional gear shot. Full item visible. Appearance locked.",
    intense: "Editorial equipment. Maximum detail. Appearance LOCKED."
  },
  creative: {
    subtle: "Appealing gear presentation. Subtle optimization.",
    balanced: "Creative equipment styling. Professional presentation.",
    intense: "High-end gear shot. Full styling freedom."
  }
};

const PROGRESS_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Consistent framing for comparison. Minimal adjustments.",
    balanced: "Professional progress shot. Before/after compatible. Locked.",
    intense: "Editorial progress. Maximum clarity. Framing LOCKED."
  },
  creative: {
    subtle: "Flattering progress capture. Subtle optimization.",
    balanced: "Creative progress styling. Professional presentation.",
    intense: "High-impact progress. Full creative enhancement."
  }
};

// ═══════════════════════════════════════════════════════════════════
// CREATIVE ART TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const FULL_SCENE_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Full artistic scene. Complete vision. Minimal adjustments.",
    balanced: "Professional art documentation. Scene locked.",
    intense: "Editorial art scene. Maximum presentation. Scene LOCKED."
  },
  creative: {
    subtle: "Artistic scene enhancement. Subtle optimization.",
    balanced: "Creative art styling. Professional presentation.",
    intense: "High-end art shot. Full creative freedom."
  }
};

const ART_DETAIL_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Focus on artistic detail. Technique visible. Minimal adjustments.",
    balanced: "Professional art detail. Craftsmanship clear. Texture locked.",
    intense: "Editorial art macro. Maximum texture. Technique LOCKED."
  },
  creative: {
    subtle: "Artistic detail enhancement. Subtle optimization.",
    balanced: "Creative detail styling. Artistic lighting.",
    intense: "High-end art detail. Full creative freedom."
  }
};

const MEDIUM_SPECIFIC_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Optimize for medium. Characteristics visible. Minimal adjustments.",
    balanced: "Professional medium documentation. Medium qualities locked.",
    intense: "Editorial medium shot. Maximum characteristics. LOCKED."
  },
  creative: {
    subtle: "Medium enhancement. Subtle optimization.",
    balanced: "Creative medium presentation. Professional styling.",
    intense: "High-end medium shot. Full creative freedom."
  }
};

const ART_TEXTURE_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Emphasize surface texture. Material quality visible. Minimal adjustments.",
    balanced: "Professional texture shot. Tactile qualities clear. Texture locked.",
    intense: "Editorial texture. Maximum surface detail. Texture LOCKED."
  },
  creative: {
    subtle: "Texture enhancement. Subtle optimization.",
    balanced: "Creative texture styling. Artistic lighting.",
    intense: "High-end texture. Full creative lighting."
  }
};

// ═══════════════════════════════════════════════════════════════════
// ADS / MARKETING TEMPLATES
// ═══════════════════════════════════════════════════════════════════
const PRODUCT_AD_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Product prominent for advertising. Commercial quality. Minimal adjustments.",
    balanced: "Professional product ad. Eye-catching framing. Product locked.",
    intense: "Editorial product ad. Maximum commercial appeal. Product LOCKED."
  },
  creative: {
    subtle: "Appealing product ad. Subtle optimization.",
    balanced: "Creative product styling. Professional presentation.",
    intense: "High-end product ad. Full creative freedom."
  }
};

const LIFESTYLE_AD_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Aspirational context. Product in setting. Minimal adjustments.",
    balanced: "Professional lifestyle ad. Context locked.",
    intense: "Editorial lifestyle. Maximum aspiration. Context LOCKED."
  },
  creative: {
    subtle: "Aspirational lifestyle. Subtle optimization.",
    balanced: "Creative lifestyle styling. Professional presentation.",
    intense: "High-end lifestyle ad. Full creative freedom."
  }
};

const BANNER_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Horizontal/wide format. Banner compatible. Minimal adjustments.",
    balanced: "Professional banner. Impactful composition. Format locked.",
    intense: "Editorial banner. Maximum impact. Format LOCKED."
  },
  creative: {
    subtle: "Dynamic banner. Subtle optimization.",
    balanced: "Creative banner styling. Professional presentation.",
    intense: "High-impact banner. Full creative freedom."
  }
};

const STORY_VERTICAL_TEMPLATE: Pick<FramingConstraint, 'faithful' | 'creative'> = {
  faithful: {
    subtle: "Vertical 9:16 format. Mobile-first. Minimal adjustments.",
    balanced: "Professional vertical. Engaging composition. Format locked.",
    intense: "Editorial vertical. Maximum engagement. Format LOCKED."
  },
  creative: {
    subtle: "Dynamic vertical. Subtle optimization.",
    balanced: "Creative vertical styling. Professional presentation.",
    intense: "High-impact vertical. Full creative freedom."
  }
};

/**
 * Get dynamic composition rules based on render mode and intensity
 * v6.7.0: No more fallback to legacy - all entries MUST have faithful/creative structure
 */
export function getCompositionRules(
  constraint: FramingConstraint,
  renderMode: 'faithful' | 'creative',
  intensityMode: 'subtle' | 'balanced' | 'intense'
): string {
  // v6.7.0: Direct access - no legacy fallback
  return constraint[renderMode]?.[intensityMode] || '';
}

/**
 * Détermine la contrainte de cadrage pour un derivative donné
 * v6.7.0: ALL entries use standardized ENGLISH templates
 */
export function getFramingConstraint(derivative: string): FramingConstraint {
  const framingDerivatives: Record<string, FramingConstraint> = {
    // ═══════════════════════════════════════════════════════════════════
    // FULL IMAGE - All language variants use FULL_IMAGE_TEMPLATE
    // ═══════════════════════════════════════════════════════════════════
    'Full Image': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...FULL_IMAGE_TEMPLATE
    },
    'Image entière': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...FULL_IMAGE_TEMPLATE
    },
    'Photo Complète': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...FULL_IMAGE_TEMPLATE
    },
    'Image complète': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...FULL_IMAGE_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // FACE - All language variants use FACE_TEMPLATE
    // ═══════════════════════════════════════════════════════════════════
    'Face': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...FACE_TEMPLATE
    },
    'Visage': { // FR
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...FACE_TEMPLATE
    },
    'Rostro': { // ES - NOW STANDARDIZED
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...FACE_TEMPLATE
    },
    'Gesicht': { // DE - NOW STANDARDIZED
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...FACE_TEMPLATE
    },
    'Rosto': { // PT - NOW STANDARDIZED
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...FACE_TEMPLATE
    },
    'Viso': { // IT - NOW STANDARDIZED
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...FACE_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // UPPER BODY - All language variants use UPPER_BODY_TEMPLATE
    // ═══════════════════════════════════════════════════════════════════
    'Upper Body': {
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...UPPER_BODY_TEMPLATE
    },
    'Haut du corps': { // FR
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...UPPER_BODY_TEMPLATE
    },
    'Parte superior del cuerpo': { // ES - NOW STANDARDIZED
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...UPPER_BODY_TEMPLATE
    },
    'Oberkörper': { // DE - NOW STANDARDIZED
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...UPPER_BODY_TEMPLATE
    },
    'Parte superior do corpo': { // PT - NOW STANDARDIZED
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...UPPER_BODY_TEMPLATE
    },
    'Parte superiore del corpo': { // IT - NOW STANDARDIZED
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...UPPER_BODY_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // FULL BODY - All language variants use FULL_BODY_TEMPLATE
    // ═══════════════════════════════════════════════════════════════════
    'Full Body': {
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: -0.03,
      scoringBonus: 0.3,
      ...FULL_BODY_TEMPLATE
    },
    'Corps entier': { // FR
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: -0.03,
      scoringBonus: 0.3,
      ...FULL_BODY_TEMPLATE
    },
    'Cuerpo completo': { // ES - NOW STANDARDIZED
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: -0.03,
      scoringBonus: 0.3,
      ...FULL_BODY_TEMPLATE
    },
    'Ganzer Körper': { // DE - NOW STANDARDIZED
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: -0.03,
      scoringBonus: 0.3,
      ...FULL_BODY_TEMPLATE
    },
    'Corpo inteiro': { // PT - NOW STANDARDIZED
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: -0.03,
      scoringBonus: 0.3,
      ...FULL_BODY_TEMPLATE
    },
    'Corpo intero': { // IT - NOW STANDARDIZED
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: -0.03,
      scoringBonus: 0.3,
      ...FULL_BODY_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // OUTFIT / FASHION - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Tenue': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...OUTFIT_TEMPLATE
    },
    'Outfit': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...OUTFIT_TEMPLATE
    },
    'Tenue complète': {
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.0,
      scoringBonus: 0.2,
      ...FULL_OUTFIT_TEMPLATE
    },
    'Full Outfit': {
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.0,
      scoringBonus: 0.2,
      ...FULL_OUTFIT_TEMPLATE
    },
    'Complete Look': {
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.0,
      scoringBonus: 0.2,
      ...FULL_OUTFIT_TEMPLATE
    },
    'Look complet': { // FR
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.0,
      scoringBonus: 0.2,
      ...FULL_OUTFIT_TEMPLATE
    },
    'Haut': {
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.15,
      ...UPPER_FASHION_TEMPLATE
    },
    'Upper': {
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.15,
      ...UPPER_FASHION_TEMPLATE
    },
    'Bas': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.15,
      ...LOWER_FASHION_TEMPLATE
    },
    'Lower': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.15,
      ...LOWER_FASHION_TEMPLATE
    },
    'Flat Lay': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...FLAT_LAY_TEMPLATE
    },
    'Accessoires': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...ACCESSORIES_TEMPLATE
    },
    'Accessories': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...ACCESSORIES_TEMPLATE
    },
    'Chaussures': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...FOOTWEAR_TEMPLATE
    },
    'Footwear': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...FOOTWEAR_TEMPLATE
    },
    'Amélioration de style': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.02,
      scoringBonus: 0.1,
      ...OUTFIT_TEMPLATE
    },
    'Style Enhancement': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.02,
      scoringBonus: 0.1,
      ...OUTFIT_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // MAKEUP / HAIR - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Maquillage': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.25,
      ...MAKEUP_TEMPLATE
    },
    'Make-up': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.25,
      ...MAKEUP_TEMPLATE
    },
    'Makeup': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.25,
      ...MAKEUP_TEMPLATE
    },
    'Coiffure': {
      type: 'face-only',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...HAIRSTYLE_TEMPLATE
    },
    'Hairstyle': {
      type: 'face-only',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...HAIRSTYLE_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // GROUP / COUPLE - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Visages uniquement': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...GROUP_FACES_TEMPLATE
    },
    'Faces Only': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      ...GROUP_FACES_TEMPLATE
    },
    'Composition de groupe': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...GROUP_COMPOSITION_TEMPLATE
    },
    'Group Composition': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...GROUP_COMPOSITION_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // FOOD - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Plat complet': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...FULL_DISH_TEMPLATE
    },
    'Full Dish': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...FULL_DISH_TEMPLATE
    },
    'Food Styling': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...FULL_DISH_TEMPLATE
    },
    'Gros plan': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.0,
      scoringBonus: 0.15,
      ...FOOD_CLOSEUP_TEMPLATE
    },
    'Close-up': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.0,
      scoringBonus: 0.15,
      ...FOOD_CLOSEUP_TEMPLATE
    },
    'Boisson': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...DRINK_TEMPLATE
    },
    'Drink': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...DRINK_TEMPLATE
    },
    'Dessert': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...FULL_DISH_TEMPLATE
    },
    'Ingrédients': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...INGREDIENTS_TEMPLATE
    },
    'Ingredients': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...INGREDIENTS_TEMPLATE
    },
    'Dressage de table': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...TABLE_SETTING_TEMPLATE
    },
    'Table Setting': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...TABLE_SETTING_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // PRODUCTS - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Produit complet': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.25,
      ...FULL_PRODUCT_TEMPLATE
    },
    'Full Product': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.25,
      ...FULL_PRODUCT_TEMPLATE
    },
    'Emballage': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...PACKAGING_TEMPLATE
    },
    'Packaging': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...PACKAGING_TEMPLATE
    },
    'Style de vie/Utilisation': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.02,
      scoringBonus: 0.15,
      ...LIFESTYLE_PRODUCT_TEMPLATE
    },
    'Lifestyle/In-use': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.02,
      scoringBonus: 0.15,
      ...LIFESTYLE_PRODUCT_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // PETS - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Portrait d\'animal': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...PET_PORTRAIT_TEMPLATE
    },
    'Pet Portrait': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...PET_PORTRAIT_TEMPLATE
    },
    'Full Pet': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...FULL_PET_TEMPLATE
    },
    'Animal complet': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...FULL_PET_TEMPLATE
    },
    'Propriétaire+Animal': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...OWNER_PET_TEMPLATE
    },
    'Owner+Pet': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...OWNER_PET_TEMPLATE
    },
    'Action': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.0,
      scoringBonus: 0.1,
      ...PET_ACTION_TEMPLATE
    },
    'Détail de race': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.15,
      ...BREED_DETAIL_TEMPLATE
    },
    'Breed Detail': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.15,
      ...BREED_DETAIL_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // NATURE / LANDSCAPE - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Full View': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: -0.04,
      scoringBonus: 0.2,
      ...FULL_VIEW_TEMPLATE
    },
    'Vue complète': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: -0.04,
      scoringBonus: 0.2,
      ...FULL_VIEW_TEMPLATE
    },
    'Landmark': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.04,
      scoringBonus: 0.25,
      ...LANDMARK_TEMPLATE
    },
    'Monument': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.04,
      scoringBonus: 0.25,
      ...LANDMARK_TEMPLATE
    },
    'Scenic Detail': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...SCENIC_DETAIL_TEMPLATE
    },
    'Détail pittoresque': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...SCENIC_DETAIL_TEMPLATE
    },
    'Golden Hour': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.02,
      scoringBonus: 0.2,
      ...GOLDEN_HOUR_TEMPLATE
    },
    'Heure dorée': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.02,
      scoringBonus: 0.2,
      ...GOLDEN_HOUR_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // ARCHITECTURE - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Exterior': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.25,
      ...EXTERIOR_TEMPLATE
    },
    'Extérieur': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.25,
      ...EXTERIOR_TEMPLATE
    },
    'Interior Room': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.02,
      scoringBonus: 0.2,
      ...INTERIOR_TEMPLATE
    },
    'Intérieur': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.02,
      scoringBonus: 0.2,
      ...INTERIOR_TEMPLATE
    },
    'Architectural Detail': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...ARCHITECTURAL_DETAIL_TEMPLATE
    },
    'Détail architectural': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...ARCHITECTURAL_DETAIL_TEMPLATE
    },
    'Staging': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: -0.02,
      scoringBonus: 0.15,
      ...STAGING_TEMPLATE
    },
    'Mise en scène': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: -0.02,
      scoringBonus: 0.15,
      ...STAGING_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // EVENTS - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Group Shot': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.06,
      scoringBonus: 0.2,
      ...GROUP_SHOT_TEMPLATE
    },
    'Photo de groupe': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.06,
      scoringBonus: 0.2,
      ...GROUP_SHOT_TEMPLATE
    },
    'Couple Highlight': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.07,
      scoringBonus: 0.25,
      ...COUPLE_HIGHLIGHT_TEMPLATE
    },
    'Mise en valeur du couple': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.07,
      scoringBonus: 0.25,
      ...COUPLE_HIGHLIGHT_TEMPLATE
    },
    'Speaker': {
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...SPEAKER_TEMPLATE
    },
    'Orateur': {
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      ...SPEAKER_TEMPLATE
    },
    'Candids': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.04,
      scoringBonus: 0.15,
      ...CANDIDS_TEMPLATE
    },
    'Spontanés': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.04,
      scoringBonus: 0.15,
      ...CANDIDS_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // SPORTS / FITNESS - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Action Shot': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.02,
      scoringBonus: 0.25,
      ...ACTION_SHOT_TEMPLATE
    },
    'Photo d\'action': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.02,
      scoringBonus: 0.25,
      ...ACTION_SHOT_TEMPLATE
    },
    'Pose/Form': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.04,
      scoringBonus: 0.2,
      ...POSE_FORM_TEMPLATE
    },
    'Pose/Forme': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.04,
      scoringBonus: 0.2,
      ...POSE_FORM_TEMPLATE
    },
    'Equipment': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.15,
      ...EQUIPMENT_TEMPLATE
    },
    'Équipement': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.05,
      scoringBonus: 0.15,
      ...EQUIPMENT_TEMPLATE
    },
    'Progress': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.06,
      scoringBonus: 0.2,
      ...PROGRESS_TEMPLATE
    },
    'Progrès': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.06,
      scoringBonus: 0.2,
      ...PROGRESS_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // CREATIVE ART - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Full Scene': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: -0.05,
      scoringBonus: 0.15,
      ...FULL_SCENE_TEMPLATE
    },
    'Scène complète': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: -0.05,
      scoringBonus: 0.15,
      ...FULL_SCENE_TEMPLATE
    },
    'Detail': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...ART_DETAIL_TEMPLATE
    },
    'Détail': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...ART_DETAIL_TEMPLATE
    },
    'Medium-specific': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.02,
      scoringBonus: 0.15,
      ...MEDIUM_SPECIFIC_TEMPLATE
    },
    'Spécifique au médium': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.02,
      scoringBonus: 0.15,
      ...MEDIUM_SPECIFIC_TEMPLATE
    },
    'Texture': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...ART_TEXTURE_TEMPLATE
    },
    'Texture artistique': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: 0.03,
      scoringBonus: 0.15,
      ...ART_TEXTURE_TEMPLATE
    },

    // ═══════════════════════════════════════════════════════════════════
    // ADS / MARKETING - v6.7.0 STANDARDIZED
    // ═══════════════════════════════════════════════════════════════════
    'Product Ad': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.03,
      scoringBonus: 0.25,
      ...PRODUCT_AD_TEMPLATE
    },
    'Publicité produit': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.03,
      scoringBonus: 0.25,
      ...PRODUCT_AD_TEMPLATE
    },
    'Lifestyle': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: -0.02,
      scoringBonus: 0.2,
      ...LIFESTYLE_AD_TEMPLATE
    },
    'Style de vie': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      preservationAdjustment: -0.02,
      scoringBonus: 0.2,
      ...LIFESTYLE_AD_TEMPLATE
    },
    'Banner': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.02,
      scoringBonus: 0.2,
      ...BANNER_TEMPLATE
    },
    'Bannière': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.02,
      scoringBonus: 0.2,
      ...BANNER_TEMPLATE
    },
    'Story/Vertical': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.02,
      scoringBonus: 0.2,
      ...STORY_VERTICAL_TEMPLATE
    },
    'Story/Vertical FR': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.02,
      scoringBonus: 0.2,
      ...STORY_VERTICAL_TEMPLATE
    }
  };

  // v6.7.0: Default fallback with empty faithful/creative structure (no legacy compositionRules)
  const DEFAULT_CONSTRAINT: FramingConstraint = {
    type: 'none',
    mandatoryForAllStrategies: false,
    preservationAdjustment: 0,
    scoringBonus: 0,
    faithful: {
      subtle: "Minimal adjustments. Original composition locked.",
      balanced: "Professional enhancement. Composition locked.",
      intense: "Maximum polish. All original elements LOCKED."
    },
    creative: {
      subtle: "Subtle creative optimization.",
      balanced: "Creative enhancement. Professional presentation.",
      intense: "Full creative freedom."
    }
  };

  return framingDerivatives[derivative] || DEFAULT_CONSTRAINT;
}

// ═══════════════════════════════════════════════════════════════════
// 👔 OUTFIT DIRECTIVE v7.3.0 - Dynamic Clothing Based on Derivative
// ═══════════════════════════════════════════════════════════════════
// FIX: AI was putting suits in vacation photos because of static
// "professional outfit" examples bleeding through.
// SOLUTION: Context-aware outfit directive per derivative.
// ═══════════════════════════════════════════════════════════════════

export interface OutfitDirective {
  directive: string;
  forbidden: string[];
  examples: string[];
}

/**
 * 👔 Get dynamic outfit directive based on derivative context
 *
 * @param derivative - The usage context (LinkedIn, Vacation, Dating, etc.)
 * @returns OutfitDirective with appropriate clothing guidance
 */
export function getOutfitDirective(derivative: string): OutfitDirective {
  const derivativeLower = (derivative || '').toLowerCase();

  // ═══════════════════════════════════════════════════════════════════
  // VACATION / BEACH / TROPICAL
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('vacation') ||
    derivativeLower.includes('vacances') ||
    derivativeLower.includes('beach') ||
    derivativeLower.includes('plage') ||
    derivativeLower.includes('tropical') ||
    derivativeLower.includes('summer') ||
    derivativeLower.includes('été') ||
    derivativeLower.includes('holiday')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Vacation/Beach Context):
• STYLE: Summer casual, relaxed, light fabrics
• ALLOWED: Linen shirts, cotton t-shirts, sundresses, shorts, flowy dresses, swimwear covers
• COLORS: Light, bright, tropical - white, beige, pastels, vibrant prints
• FABRIC: Breathable, natural fibers (linen, cotton, chambray)
• VIBE: Effortless vacation elegance, comfortable chic`,
      forbidden: ['suits', 'blazers', 'formal attire', 'ties', 'heavy fabrics', 'dark corporate colors', 'business wear'],
      examples: ['white linen shirt', 'flowy maxi dress', 'casual shorts', 'light cotton sundress']
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // LINKEDIN / PROFESSIONAL / CORPORATE
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('linkedin') ||
    derivativeLower.includes('professional') ||
    derivativeLower.includes('professionnel') ||
    derivativeLower.includes('corporate') ||
    derivativeLower.includes('business') ||
    derivativeLower.includes('cv') ||
    derivativeLower.includes('resume')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Professional/LinkedIn Context):
• STYLE: Business professional, polished, authoritative
• ALLOWED: Blazers, structured shirts, professional dresses, suits, smart casual
• COLORS: Navy, charcoal, black, white, subtle patterns, jewel tones
• FABRIC: Crisp, structured (wool blend, cotton poplin, silk blend)
• VIBE: Confident, competent, trustworthy`,
      forbidden: ['casual beachwear', 'shorts', 'flip flops', 'swimwear', 'overly casual'],
      examples: ['navy blazer', 'crisp white shirt', 'professional dress', 'tailored suit']
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // DATING / ROMANTIC / TINDER
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('dating') ||
    derivativeLower.includes('rencontre') ||
    derivativeLower.includes('tinder') ||
    derivativeLower.includes('romantic') ||
    derivativeLower.includes('romantique')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Dating/Romantic Context):
• STYLE: Approachable, attractive, confident but not overdressed
• ALLOWED: Smart casual, well-fitted clothes, stylish but comfortable
• COLORS: Warm tones, flattering colors, subtle patterns
• FABRIC: Quality fabrics that drape well
• VIBE: Genuine, warm, interesting person you'd want to meet`,
      forbidden: ['overly formal suits', 'corporate uniforms', 'gym clothes', 'sloppy casual'],
      examples: ['well-fitted sweater', 'stylish casual shirt', 'flattering dress', 'smart jeans with nice top']
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // WEDDING / FORMAL EVENT
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('wedding') ||
    derivativeLower.includes('mariage') ||
    derivativeLower.includes('formal') ||
    derivativeLower.includes('gala') ||
    derivativeLower.includes('cocktail')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Wedding/Formal Context):
• STYLE: Elegant formal wear, event-appropriate
• ALLOWED: Evening gowns, cocktail dresses, formal suits, tuxedos
• COLORS: Elegant colors (avoid white for guests), rich jewel tones, classic black
• FABRIC: Luxe fabrics (silk, satin, velvet, fine wool)
• VIBE: Sophisticated celebration-ready`,
      forbidden: ['casual wear', 'jeans', 'sneakers', 'white (unless bride)', 'beachwear'],
      examples: ['elegant cocktail dress', 'formal suit', 'evening gown', 'dressy separates']
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // CASUAL / EVERYDAY
  // ═══════════════════════════════════════════════════════════════════
  if (
    derivativeLower.includes('casual') ||
    derivativeLower.includes('everyday') ||
    derivativeLower.includes('quotidien')
  ) {
    return {
      directive: `👔 OUTFIT DIRECTIVE (Casual/Everyday Context):
• STYLE: Relaxed, comfortable, authentic
• ALLOWED: Well-fitting casual clothes, denim, comfortable layers
• COLORS: Natural palette, personal favorites
• FABRIC: Comfortable everyday fabrics
• VIBE: Authentic, approachable, real person`,
      forbidden: ['overly formal', 'costumes', 'uniforms', 'inappropriate for context'],
      examples: ['nice jeans and sweater', 'casual dress', 'comfortable but put-together look']
    };
  }

  // ═══════════════════════════════════════════════════════════════════
  // DEFAULT - Preserve original or adapt naturally
  // ═══════════════════════════════════════════════════════════════════
  return {
    directive: `👔 OUTFIT DIRECTIVE (Default - Context Adaptive):
• STYLE: Preserve original clothing OR adapt naturally to scene context
• RULE: If background changes significantly, outfit should harmonize
• VIBE: Authentic and context-appropriate`,
    forbidden: ['jarring mismatches', 'anachronistic clothing', 'culturally inappropriate'],
    examples: ['context-appropriate attire']
  };
}
