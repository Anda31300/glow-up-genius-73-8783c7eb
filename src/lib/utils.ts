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
