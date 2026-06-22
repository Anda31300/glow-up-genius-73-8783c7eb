-- Sprint 2A — Seed SHOWCASE_MOCK examples into hero_showcase_examples
-- Source: src/lib/heroShowcaseData.ts :: SHOWCASE_MOCK (20 entries)
-- These are pre-existing curated before/after pairs, not imported from history.
-- render_mode and technician_name are intentionally null (no real mode metadata exists).
-- validation_status is set to 'ready' directly to bypass the mode-required check.

-- Partial unique index prevents duplicate runs (only applies to seeded rows with no source_history_id)
CREATE UNIQUE INDEX IF NOT EXISTS hero_showcase_seed_img_unique_idx
  ON public.hero_showcase_examples (before_image_url, after_image_url)
  WHERE source_history_id IS NULL;

INSERT INTO public.hero_showcase_examples (
  display_order,
  is_published,
  before_image_url,
  after_image_url,
  before_score,
  after_score,
  render_mode,
  model_slug,
  model_display_name,
  technician_name,
  source_history_id,
  source_variant_index,
  criteria,
  validation_status,
  metadata_missing_reason
) VALUES

-- case-01-nb: Nano Banana
(0, true,
  '/assets/examples/01_6_nb_before.png',
  '/assets/examples/01_6_nb_after.png',
  5.3, 7.2, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":3.5,"icon":"Sparkles"},{"key":"technical_resolution","label":"Resolution","gainPts":3.5,"icon":"Monitor"},{"key":"technical_denoise_quality","label":"Noise","gainPts":2.5,"icon":"Zap"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":2.5,"icon":"Scan"}]'::jsonb,
  'ready', null),

-- case-01-nb2: Nano Banana 2
(1, true,
  '/assets/examples/01_6_nb2_before.png',
  '/assets/examples/01_6_nb2_after.png',
  5.3, 7.3, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"technical_resolution","label":"Resolution","gainPts":5.0,"icon":"Monitor"},{"key":"technical_denoise_quality","label":"Noise","gainPts":3.5,"icon":"Zap"},{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":3.0,"icon":"Sparkles"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":2.5,"icon":"Scan"}]'::jsonb,
  'ready', null),

-- case-02-nb: Nano Banana
(2, true,
  '/assets/examples/02_3_nb_before.png',
  '/assets/examples/02_3_nb_after.png',
  5.9, 7.4, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":2.5,"icon":"Sparkles"},{"key":"theme_mood_alignment","label":"Atmosphere","gainPts":2.0,"icon":"Sun"},{"key":"technical_resolution","label":"Resolution","gainPts":2.0,"icon":"Monitor"},{"key":"aesthetics_composition","label":"Composition","gainPts":2.0,"icon":"Layout"}]'::jsonb,
  'ready', null),

-- case-02-nb2: Nano Banana 2
(3, true,
  '/assets/examples/02_3_nb2_before.png',
  '/assets/examples/02_3_nb2_after.png',
  5.9, 7.5, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"technical_resolution","label":"Resolution","gainPts":2.5,"icon":"Monitor"},{"key":"technical_exposure","label":"Exposure","gainPts":2.5,"icon":"Sun"},{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":2.5,"icon":"Sparkles"},{"key":"theme_mood_alignment","label":"Atmosphere","gainPts":2.0,"icon":"Sun"}]'::jsonb,
  'ready', null),

-- case-03-nb: Nano Banana
(4, true,
  '/assets/examples/03_1_nb_before.png',
  '/assets/examples/03_1_nb_after.png',
  5.9, 7.4, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":2.5,"icon":"Sparkles"},{"key":"technical_resolution","label":"Resolution","gainPts":2.5,"icon":"Monitor"},{"key":"technical_exposure","label":"Exposure","gainPts":1.5,"icon":"Sun"},{"key":"aesthetics_composition","label":"Composition","gainPts":1.5,"icon":"Layout"}]'::jsonb,
  'ready', null),

-- case-03-nb2: Nano Banana 2
(5, true,
  '/assets/examples/03_1_nb2_before.png',
  '/assets/examples/03_1_nb2_after.png',
  5.9, 7.4, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":3.0,"icon":"Sparkles"},{"key":"technical_resolution","label":"Resolution","gainPts":2.0,"icon":"Monitor"},{"key":"aesthetics_composition","label":"Composition","gainPts":2.0,"icon":"Layout"},{"key":"technical_denoise_quality","label":"Noise","gainPts":2.0,"icon":"Zap"}]'::jsonb,
  'ready', null),

-- case-04-nb: Nano Banana
(6, true,
  '/assets/examples/04_7_nb_before.png',
  '/assets/examples/04_7_nb_after.png',
  5.9, 7.4, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":3.0,"icon":"Sparkles"},{"key":"technical_exposure","label":"Exposure","gainPts":2.5,"icon":"Sun"},{"key":"identity_feature_fidelity","label":"Facial Detail","gainPts":1.5,"icon":"User"},{"key":"theme_mood_alignment","label":"Atmosphere","gainPts":1.5,"icon":"Sun"}]'::jsonb,
  'ready', null),

-- case-04-nb2: Nano Banana 2
(7, true,
  '/assets/examples/04_7_nb2_before.png',
  '/assets/examples/04_7_nb2_after.png',
  5.9, 7.4, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"technical_exposure","label":"Exposure","gainPts":3.5,"icon":"Sun"},{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":3.0,"icon":"Sparkles"},{"key":"technical_resolution","label":"Resolution","gainPts":1.5,"icon":"Monitor"},{"key":"identity_feature_fidelity","label":"Facial Detail","gainPts":1.5,"icon":"User"}]'::jsonb,
  'ready', null),

-- case-05-nb: Nano Banana
(8, true,
  '/assets/examples/05_2_nb_before.png',
  '/assets/examples/05_2_nb_after.png',
  5.9, 7.4, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":3.0,"icon":"Sparkles"},{"key":"technical_resolution","label":"Resolution","gainPts":1.5,"icon":"Monitor"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":1.5,"icon":"Scan"},{"key":"technical_exposure","label":"Exposure","gainPts":1.5,"icon":"Sun"}]'::jsonb,
  'ready', null),

-- case-05-nb2: Nano Banana 2
(9, true,
  '/assets/examples/05_2_nb2_before.png',
  '/assets/examples/05_2_nb2_after.png',
  5.9, 7.1, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"technical_denoise_quality","label":"Noise","gainPts":2.0,"icon":"Zap"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":1.5,"icon":"Scan"},{"key":"technical_resolution","label":"Resolution","gainPts":1.5,"icon":"Monitor"},{"key":"technical_exposure","label":"Exposure","gainPts":1.5,"icon":"Sun"}]'::jsonb,
  'ready', null),

-- case-06-nb: Nano Banana
(10, true,
  '/assets/examples/06_5_nb_before.png',
  '/assets/examples/06_5_nb_after.png',
  5.8, 7.2, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":3.0,"icon":"Sparkles"},{"key":"technical_denoise_quality","label":"Noise","gainPts":1.5,"icon":"Zap"},{"key":"technical_exposure","label":"Exposure","gainPts":1.5,"icon":"Sun"},{"key":"technical_resolution","label":"Resolution","gainPts":1.5,"icon":"Monitor"}]'::jsonb,
  'ready', null),

-- case-06-nb2: Nano Banana 2
(11, true,
  '/assets/examples/06_5_nb2_before.png',
  '/assets/examples/06_5_nb2_after.png',
  5.8, 7.4, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":3.5,"icon":"Sparkles"},{"key":"technical_exposure","label":"Exposure","gainPts":3.0,"icon":"Sun"},{"key":"technical_denoise_quality","label":"Noise","gainPts":2.5,"icon":"Zap"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":1.5,"icon":"Scan"}]'::jsonb,
  'ready', null),

-- case-07-nb: Nano Banana
(12, true,
  '/assets/examples/07_4_nb_before.png',
  '/assets/examples/07_4_nb_after.png',
  5.9, 7.4, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"technical_resolution","label":"Resolution","gainPts":2.0,"icon":"Monitor"},{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":2.0,"icon":"Sparkles"},{"key":"theme_mood_alignment","label":"Atmosphere","gainPts":2.0,"icon":"Sun"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":1.5,"icon":"Scan"}]'::jsonb,
  'ready', null),

-- case-07-nb2: Nano Banana 2
(13, true,
  '/assets/examples/07_4_nb2_before.png',
  '/assets/examples/07_4_nb2_after.png',
  5.9, 7.4, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"technical_resolution","label":"Resolution","gainPts":2.0,"icon":"Monitor"},{"key":"theme_mood_alignment","label":"Atmosphere","gainPts":2.0,"icon":"Sun"},{"key":"aesthetics_composition","label":"Composition","gainPts":2.0,"icon":"Layout"},{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":2.0,"icon":"Sparkles"}]'::jsonb,
  'ready', null),

-- case-08-nb: Nano Banana
(14, true,
  '/assets/examples/08_7_nb_before.png',
  '/assets/examples/08_7_nb_after.png',
  5.9, 7.2, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"theme_background_logic","label":"Background","gainPts":1.5,"icon":"Image"},{"key":"technical_denoise_quality","label":"Noise","gainPts":1.5,"icon":"Zap"},{"key":"technical_resolution","label":"Resolution","gainPts":1.5,"icon":"Monitor"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":1.5,"icon":"Scan"}]'::jsonb,
  'ready', null),

-- case-08-nb2: Nano Banana 2
(15, true,
  '/assets/examples/08_7_nb2_before.png',
  '/assets/examples/08_7_nb2_after.png',
  5.9, 7.2, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"technical_resolution","label":"Resolution","gainPts":2.0,"icon":"Monitor"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":1.5,"icon":"Scan"},{"key":"technical_exposure","label":"Exposure","gainPts":1.5,"icon":"Sun"},{"key":"technical_denoise_quality","label":"Noise","gainPts":1.5,"icon":"Zap"}]'::jsonb,
  'ready', null),

-- case-09-nb: Nano Banana
(16, true,
  '/assets/examples/09_6_nb_before.png',
  '/assets/examples/09_6_nb_after.png',
  5.9, 7.4, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":3.5,"icon":"Sparkles"},{"key":"theme_mood_alignment","label":"Atmosphere","gainPts":2.0,"icon":"Sun"},{"key":"technical_resolution","label":"Resolution","gainPts":1.5,"icon":"Monitor"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":1.5,"icon":"Scan"}]'::jsonb,
  'ready', null),

-- case-09-nb2: Nano Banana 2
(17, true,
  '/assets/examples/09_6_nb2_before.png',
  '/assets/examples/09_6_nb2_after.png',
  5.9, 7.2, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"technical_denoise_quality","label":"Noise","gainPts":3.0,"icon":"Zap"},{"key":"technical_exposure","label":"Exposure","gainPts":2.0,"icon":"Sun"},{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":2.0,"icon":"Sparkles"},{"key":"identity_skin_texture","label":"Skin Texture","gainPts":1.5,"icon":"Scan"}]'::jsonb,
  'ready', null),

-- case-10-nb: Nano Banana
(18, true,
  '/assets/examples/10_2_nb_before.png',
  '/assets/examples/10_2_nb_after.png',
  6.4, 7.3, null, 'banana', 'Nano Banana', null, null, null,
  '[{"key":"technical_exposure","label":"Exposure","gainPts":3.0,"icon":"Sun"},{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":2.0,"icon":"Sparkles"},{"key":"technical_resolution","label":"Resolution","gainPts":2.0,"icon":"Monitor"},{"key":"technical_denoise_quality","label":"Noise","gainPts":1.0,"icon":"Zap"}]'::jsonb,
  'ready', null),

-- case-10-nb2: Nano Banana 2
(19, true,
  '/assets/examples/10_2_nb2_before.png',
  '/assets/examples/10_2_nb2_after.png',
  6.4, 7.4, null, 'banana-pro', 'Nano Banana 2', null, null, null,
  '[{"key":"technical_exposure","label":"Exposure","gainPts":3.0,"icon":"Sun"},{"key":"aesthetics_visual_pop","label":"Visual Pop","gainPts":2.5,"icon":"Sparkles"},{"key":"technical_resolution","label":"Resolution","gainPts":1.5,"icon":"Monitor"},{"key":"theme_mood_alignment","label":"Atmosphere","gainPts":1.5,"icon":"Sun"}]'::jsonb,
  'ready', null)

ON CONFLICT (before_image_url, after_image_url) WHERE source_history_id IS NULL DO NOTHING;
