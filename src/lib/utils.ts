import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Sanitize AI-generated text by removing problematic Unicode characters
 * that appear as squares on some devices (especially mobile/Android).
 */
export function sanitizeAiText(text: string | undefined | null): string {
  if (!text) return "";
  
  let cleaned = text;
  
  // Remove soft hyphens (U+00AD) and other invisible formatting
  cleaned = cleaned.replace(/\u00AD/g, ""); // Soft hyphen
  cleaned = cleaned.replace(/[\u200B-\u200D]/g, ""); // Zero-width spaces
  cleaned = cleaned.replace(/\uFEFF/g, ""); // Zero-width no-break space
  
  // Replace non-breaking spaces with regular spaces
  cleaned = cleaned.replace(/\u00A0/g, " ");
  
  // Remove ASCII control characters except newline
  cleaned = cleaned.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, "");
  
  // Fix malformed escape sequences from AI (e.g., \bn → \n)
  cleaned = cleaned.replace(/\\bn/g, "\n");
  cleaned = cleaned.replace(/\\br/g, "\r");
  cleaned = cleaned.replace(/\\bt/g, "\t");
  
  // Decode escaped newlines \\n → \n
  cleaned = cleaned.replace(/\\n/g, "\n");
  
  // Remove markdown code fences if present
  cleaned = cleaned.replace(/```[a-z]*\n?/gi, "");
  
  // Normalize to NFC (canonical composition)
  cleaned = cleaned.normalize("NFC");
  
  // Trim whitespace
  cleaned = cleaned.trim();
  
  return cleaned;
}

/**
 * Format AI-generated summary text into a numbered list with explanation
 * Expected format: "1. Item\n2. Item\n3. Item\n\nExplanation paragraph"
 * Returns object with points array and explanation string
 */
export function formatSummary(summary: string | undefined | null): {
  points: string[];
  explanation: string;
} {
  if (!summary) return { points: [], explanation: '' };
  
  // Clean the text first
  const cleaned = sanitizeAiText(summary);
  
  // Split by double newline to separate list from explanation
  const parts = cleaned.split(/\n\n+/);
  
  // Extract numbered points from the first part
  const numberedRegex = /\d+\.\s*([^\n]+)/g;
  const matches = [...(parts[0] || '').matchAll(numberedRegex)];
  
  const points = matches
    .map(match => match[1].trim())
    .filter(item => item.length > 0)
    .slice(0, 3); // Max 3 items
  
  // Extract explanation paragraph (everything after the list)
  const explanation = parts.slice(1).join('\n\n').trim();
  
  return { points, explanation };
}
