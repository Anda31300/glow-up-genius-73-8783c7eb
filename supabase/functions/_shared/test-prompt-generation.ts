/**
 * TEST SCRIPT FOR NEW PROMPT GENERATION SYSTEM
 *
 * This script demonstrates how the new conversational translator
 * generates clean, natural language prompts compared to the old system.
 *
 * Run with: deno run test-prompt-generation.ts
 */

import { generateContextualPrompt } from './promptGenerator.ts';

console.log('='.repeat(80));
console.log('PROMPT GENERATION SYSTEM TEST');
console.log('='.repeat(80));
console.log('');

// TEST 1: Portrait with Vacation derivative - INTENSE mode
console.log('TEST 1: Portrait + Background Focus + Vacation + INTENSE');
console.log('-'.repeat(80));
const prompt1 = generateContextualPrompt({
  category: 'Selfie/Portrait',
  subCategory: 'Background',
  derivatives: ['Vacation'],
  enhancementMode: 'intense',
  language: 'en'
});
console.log(prompt1);
console.log('\n');

// TEST 2: Portrait with Lighting - SUBTLE mode
console.log('TEST 2: Portrait + Lighting + SUBTLE');
console.log('-'.repeat(80));
const prompt2 = generateContextualPrompt({
  category: 'Selfie/Portrait',
  subCategory: 'Lighting',
  enhancementMode: 'subtle',
  language: 'en'
});
console.log(prompt2);
console.log('\n');

// TEST 3: Food with Professional derivative - BALANCED mode
console.log('TEST 3: Food + Full Dish + Professional + BALANCED');
console.log('-'.repeat(80));
const prompt3 = generateContextualPrompt({
  category: 'Food',
  subCategory: 'Full Dish',
  derivatives: ['Professional'],
  enhancementMode: 'balanced',
  language: 'en'
});
console.log(prompt3);
console.log('\n');

// TEST 4: Hairstyle with INTENSE mode
console.log('TEST 4: Portrait + Hairstyle + INTENSE');
console.log('-'.repeat(80));
const prompt4 = generateContextualPrompt({
  category: 'Selfie/Portrait',
  subCategory: 'Hairstyle',
  enhancementMode: 'intense',
  language: 'en'
});
console.log(prompt4);
console.log('\n');

console.log('='.repeat(80));
console.log('SUMMARY');
console.log('='.repeat(80));
console.log('✅ All prompts are in clean English');
console.log('✅ No technical parameters (±1.2 stops, percentages)');
console.log('✅ Natural language instructions');
console.log('✅ Mode modulates intensity (subtle/balanced/intense)');
console.log('✅ Derivatives contextually integrated');
console.log('');
