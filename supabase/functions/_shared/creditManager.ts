/**
 * Credit Management Utilities
 * Handles atomic credit operations with race condition protection
 */

import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

export interface CreditDeductionResult {
  success: boolean;
  newBalance: number;
  errorCode?: string;
}

/**
 * Atomically deduct credits from user account
 * Uses database function to prevent race conditions
 *
 * @param supabase - Supabase client (must have service role key)
 * @param userId - User ID
 * @param amount - Amount to deduct
 * @param operationId - Optional operation ID for tracking
 * @returns Result with success status and new balance
 */
export async function deductCreditsAtomic(
  supabase: SupabaseClient,
  userId: string,
  amount: number,
  operationId?: string
): Promise<CreditDeductionResult> {
  try {
    // 🔐 SECURITY: Truncate user ID in logs (No PII)
    console.log(
      `[creditManager] Attempting to deduct ${amount} credits for user ${userId.substring(0, 8)}...`
    );

    const { data, error } = await supabase.rpc("deduct_credits_atomic", {
      p_user_id: userId,
      p_amount: amount,
      p_operation_id: operationId || null,
    });

    if (error) {
      console.error("[creditManager] RPC error:", error);
      return {
        success: false,
        newBalance: 0,
        errorCode: "DATABASE_ERROR",
      };
    }

    if (!data || data.length === 0) {
      console.error("[creditManager] No data returned from RPC");
      return {
        success: false,
        newBalance: 0,
        errorCode: "UNKNOWN_ERROR",
      };
    }

    const result = data[0];

    if (!result.success) {
      console.warn(
        `[creditManager] Credit deduction failed: ${result.error_code}`
      );
      return {
        success: false,
        newBalance: result.new_balance || 0,
        errorCode: result.error_code,
      };
    }

    console.log(
      `[creditManager] ✅ Credits deducted successfully. New balance: ${result.new_balance}`
    );

    return {
      success: true,
      newBalance: result.new_balance,
    };
  } catch (err) {
    console.error("[creditManager] Unexpected error:", err);
    return {
      success: false,
      newBalance: 0,
      errorCode: "UNEXPECTED_ERROR",
    };
  }
}

/**
 * Atomically refund credits to user account
 * Requires admin authorization
 *
 * @param supabase - Supabase client with admin authorization
 * @param userId - User ID to refund
 * @param amount - Amount to refund
 * @param reason - Reason for refund
 * @param operationId - Optional operation ID
 * @returns Result with success status
 */
export async function refundCreditsAtomic(
  supabase: SupabaseClient,
  userId: string,
  amount: number,
  reason: string = "refund",
  operationId?: string
): Promise<CreditDeductionResult> {
  try {
    // 🔐 SECURITY: Truncate user ID in logs (No PII)
    console.log(
      `[creditManager] Attempting to refund ${amount} credits for user ${userId.substring(0, 8)}...`
    );

    const { data, error } = await supabase.rpc("refund_credits_atomic", {
      p_user_id: userId,
      p_amount: amount,
      p_reason: reason,
      p_operation_id: operationId || null,
    });

    if (error) {
      console.error("[creditManager] RPC error:", error);
      return {
        success: false,
        newBalance: 0,
        errorCode: "DATABASE_ERROR",
      };
    }

    if (!data || data.length === 0) {
      return {
        success: false,
        newBalance: 0,
        errorCode: "UNKNOWN_ERROR",
      };
    }

    const result = data[0];

    if (!result.success) {
      console.warn(`[creditManager] Refund failed: ${result.error_code}`);
      return {
        success: false,
        newBalance: result.new_balance || 0,
        errorCode: result.error_code,
      };
    }

    console.log(
      `[creditManager] ✅ Credits refunded successfully. New balance: ${result.new_balance}`
    );

    return {
      success: true,
      newBalance: result.new_balance,
    };
  } catch (err) {
    console.error("[creditManager] Unexpected error:", err);
    return {
      success: false,
      newBalance: 0,
      errorCode: "UNEXPECTED_ERROR",
    };
  }
}

/**
 * Get user credit balance
 * Safe read-only operation
 */
export async function getCreditBalance(
  supabase: SupabaseClient,
  userId: string
): Promise<number | null> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("credits")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("[creditManager] Error fetching balance:", error);
      return null;
    }

    return data?.credits ?? null;
  } catch (err) {
    console.error("[creditManager] Unexpected error:", err);
    return null;
  }
}

/**
 * Get credit transaction history
 */
export async function getCreditHistory(
  supabase: SupabaseClient,
  userId: string,
  limit: number = 50
): Promise<any[] | null> {
  try {
    const { data, error } = await supabase
      .from("credit_transactions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("[creditManager] Error fetching history:", error);
      return null;
    }

    return data;
  } catch (err) {
    console.error("[creditManager] Unexpected error:", err);
    return null;
  }
}
