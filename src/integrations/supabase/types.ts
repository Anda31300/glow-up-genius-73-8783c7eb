export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      analysis_diagnostics: {
        Row: {
          auto_correction_applied: string | null
          category: string
          created_at: string | null
          error_details: Json | null
          error_type: string | null
          execution_time_ms: number | null
          id: string
          image_dimensions: string | null
          image_size_bytes: number
          retry_count: number | null
          sub_category: string
          timeout_occurred: boolean | null
          user_id: string | null
        }
        Insert: {
          auto_correction_applied?: string | null
          category: string
          created_at?: string | null
          error_details?: Json | null
          error_type?: string | null
          execution_time_ms?: number | null
          id?: string
          image_dimensions?: string | null
          image_size_bytes: number
          retry_count?: number | null
          sub_category: string
          timeout_occurred?: boolean | null
          user_id?: string | null
        }
        Update: {
          auto_correction_applied?: string | null
          category?: string
          created_at?: string | null
          error_details?: Json | null
          error_type?: string | null
          execution_time_ms?: number | null
          id?: string
          image_dimensions?: string | null
          image_size_bytes?: number
          retry_count?: number | null
          sub_category?: string
          timeout_occurred?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      analysis_queue: {
        Row: {
          category: string
          created_at: string | null
          derivatives: Json | null
          error_log: Json | null
          id: string
          image_url: string
          language: string
          result: Json | null
          status: string
          sub_category: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string | null
          derivatives?: Json | null
          error_log?: Json | null
          id?: string
          image_url: string
          language?: string
          result?: Json | null
          status?: string
          sub_category: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string | null
          derivatives?: Json | null
          error_log?: Json | null
          id?: string
          image_url?: string
          language?: string
          result?: Json | null
          status?: string
          sub_category?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      diagnostic_iterations: {
        Row: {
          advice: string | null
          aesthetic_appeal: number | null
          created_at: string | null
          delta: number
          derivative: string
          explanation: string | null
          id: string
          identity_preservation: number | null
          image_path: string
          is_fallback: boolean | null
          iteration: number
          job_id: string
          mode: string
          score: number
          sub_category: string
          technical_quality: number | null
          theme_relevance: number | null
        }
        Insert: {
          advice?: string | null
          aesthetic_appeal?: number | null
          created_at?: string | null
          delta: number
          derivative: string
          explanation?: string | null
          id?: string
          identity_preservation?: number | null
          image_path: string
          is_fallback?: boolean | null
          iteration: number
          job_id: string
          mode: string
          score: number
          sub_category: string
          technical_quality?: number | null
          theme_relevance?: number | null
        }
        Update: {
          advice?: string | null
          aesthetic_appeal?: number | null
          created_at?: string | null
          delta?: number
          derivative?: string
          explanation?: string | null
          id?: string
          identity_preservation?: number | null
          image_path?: string
          is_fallback?: boolean | null
          iteration?: number
          job_id?: string
          mode?: string
          score?: number
          sub_category?: string
          technical_quality?: number | null
          theme_relevance?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "diagnostic_iterations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "diagnostic_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      diagnostic_jobs: {
        Row: {
          category: string
          created_at: string | null
          error_message: string | null
          id: string
          language: string
          max_iterations: number
          progress_current: number | null
          progress_total: number | null
          results: Json | null
          state: Json | null
          status: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          language: string
          max_iterations?: number
          progress_current?: number | null
          progress_total?: number | null
          results?: Json | null
          state?: Json | null
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          language?: string
          max_iterations?: number
          progress_current?: number | null
          progress_total?: number | null
          results?: Json | null
          state?: Json | null
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      diagnostic_logs: {
        Row: {
          context: Json | null
          created_at: string | null
          id: string
          job_id: string
          level: string
          message: string
        }
        Insert: {
          context?: Json | null
          created_at?: string | null
          id?: string
          job_id: string
          level: string
          message: string
        }
        Update: {
          context?: Json | null
          created_at?: string | null
          id?: string
          job_id?: string
          level?: string
          message?: string
        }
        Relationships: [
          {
            foreignKeyName: "diagnostic_logs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "diagnostic_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      enhancement_series: {
        Row: {
          category: string
          created_at: string | null
          derivatives: string[] | null
          id: string
          iterations: Json | null
          locked_intensity_mode: string
          locked_render_mode: string
          locked_weights: Json
          original_image_hash: string
          original_perceptual_hash: string
          original_score: number
          sub_category: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string | null
          derivatives?: string[] | null
          id?: string
          iterations?: Json | null
          locked_intensity_mode: string
          locked_render_mode: string
          locked_weights: Json
          original_image_hash: string
          original_perceptual_hash: string
          original_score: number
          sub_category: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string | null
          derivatives?: string[] | null
          id?: string
          iterations?: Json | null
          locked_intensity_mode?: string
          locked_render_mode?: string
          locked_weights?: Json
          original_image_hash?: string
          original_perceptual_hash?: string
          original_score?: number
          sub_category?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      gift_cards: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          credits: number
          expires_at: string | null
          id: string
          used_at: string | null
          used_by: string | null
        }
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          credits: number
          expires_at?: string | null
          id?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          credits?: number
          expires_at?: string | null
          id?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gift_cards_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gift_cards_used_by_fkey"
            columns: ["used_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      history: {
        Row: {
          advice: string | null
          advice_combinations: Json | null
          all_generated_images: Json | null
          auto_chosen_mode: string | null
          auto_mode_reasoning: string | null
          category: string
          chosen_improved_url: string | null
          coherent_prompts: Json | null
          combination_signature: string | null
          created_at: string
          derivatives: string[] | null
          enhancement_iterations: number | null
          enhancement_mode: string | null
          explanation: string
          final_adherence: number | null
          final_aesthetic: number | null
          final_preservation: number | null
          final_score: number | null
          final_technical: number | null
          final_theme: number | null
          id: string
          image_url: string
          improved_images: Json | null
          improvement_count: number
          improvements_summary: string | null
          iteration_scores: Json | null
          iteration_scores_detailed: Json | null
          manual_selection: Json | null
          score_adherence: number | null
          score_aesthetic: number | null
          score_original: number
          score_preservation: number | null
          score_technical: number | null
          score_theme: number | null
          processing_status: string | null
          render_mode: string | null
          source_mode: string | null
          quantum_scores: Json | null
          selected_model: string | null
          selected_recipe: Json | null
          sub_category: string
          suggested_mode: string | null
          user_id: string
          variant_seeds: Json | null
        }
        Insert: {
          advice?: string | null
          advice_combinations?: Json | null
          all_generated_images?: Json | null
          auto_chosen_mode?: string | null
          auto_mode_reasoning?: string | null
          category: string
          chosen_improved_url?: string | null
          coherent_prompts?: Json | null
          combination_signature?: string | null
          created_at?: string
          derivatives?: string[] | null
          enhancement_iterations?: number | null
          enhancement_mode?: string | null
          explanation: string
          final_adherence?: number | null
          final_aesthetic?: number | null
          final_preservation?: number | null
          final_score?: number | null
          final_technical?: number | null
          final_theme?: number | null
          id?: string
          image_url: string
          improved_images?: Json | null
          improvement_count?: number
          improvements_summary?: string | null
          iteration_scores?: Json | null
          iteration_scores_detailed?: Json | null
          manual_selection?: Json | null
          score_adherence?: number | null
          score_aesthetic?: number | null
          score_original: number
          score_preservation?: number | null
          score_technical?: number | null
          score_theme?: number | null
          processing_status?: string | null
          render_mode?: string | null
          source_mode?: string | null
          quantum_scores?: Json | null
          selected_model?: string | null
          selected_recipe?: Json | null
          sub_category: string
          suggested_mode?: string | null
          user_id: string
          variant_seeds?: Json | null
        }
        Update: {
          advice?: string | null
          advice_combinations?: Json | null
          all_generated_images?: Json | null
          auto_chosen_mode?: string | null
          auto_mode_reasoning?: string | null
          category?: string
          chosen_improved_url?: string | null
          coherent_prompts?: Json | null
          combination_signature?: string | null
          created_at?: string
          derivatives?: string[] | null
          enhancement_iterations?: number | null
          enhancement_mode?: string | null
          explanation?: string
          final_adherence?: number | null
          final_aesthetic?: number | null
          final_preservation?: number | null
          final_score?: number | null
          final_technical?: number | null
          final_theme?: number | null
          id?: string
          image_url?: string
          improved_images?: Json | null
          improvement_count?: number
          improvements_summary?: string | null
          iteration_scores?: Json | null
          iteration_scores_detailed?: Json | null
          manual_selection?: Json | null
          score_adherence?: number | null
          score_aesthetic?: number | null
          score_original?: number
          score_preservation?: number | null
          score_technical?: number | null
          score_theme?: number | null
          processing_status?: string | null
          render_mode?: string | null
          source_mode?: string | null
          quantum_scores?: Json | null
          selected_model?: string | null
          selected_recipe?: Json | null
          sub_category?: string
          suggested_mode?: string | null
          user_id?: string
          variant_seeds?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      image_analysis_cache: {
        Row: {
          advice: string
          advice_combinations: Json | null
          aesthetic_appeal: number | null
          category: string
          confidence: number | null
          created_at: string | null
          derivatives: Json | null
          explanation: string
          id: string
          identity_preservation: number | null
          image_hash: string
          iteration_count: number | null
          language: string
          perceptual_hash: string | null
          perceptual_similarity: number | null
          reasoning: string | null
          score: number
          sub_category: string
          suggested_mode: string | null
          technical_quality: number | null
          theme_relevance: number | null
          variant_index: number | null
          visual_quality_score: number | null
        }
        Insert: {
          advice: string
          advice_combinations?: Json | null
          aesthetic_appeal?: number | null
          category: string
          confidence?: number | null
          created_at?: string | null
          derivatives?: Json | null
          explanation: string
          id?: string
          identity_preservation?: number | null
          image_hash: string
          iteration_count?: number | null
          language?: string
          perceptual_hash?: string | null
          perceptual_similarity?: number | null
          reasoning?: string | null
          score: number
          sub_category: string
          suggested_mode?: string | null
          technical_quality?: number | null
          theme_relevance?: number | null
          variant_index?: number | null
          visual_quality_score?: number | null
        }
        Update: {
          advice?: string
          advice_combinations?: Json | null
          aesthetic_appeal?: number | null
          category?: string
          confidence?: number | null
          created_at?: string | null
          derivatives?: Json | null
          explanation?: string
          id?: string
          identity_preservation?: number | null
          image_hash?: string
          iteration_count?: number | null
          language?: string
          perceptual_hash?: string | null
          perceptual_similarity?: number | null
          reasoning?: string | null
          score?: number
          sub_category?: string
          suggested_mode?: string | null
          technical_quality?: number | null
          theme_relevance?: number | null
          variant_index?: number | null
          visual_quality_score?: number | null
        }
        Relationships: []
      }
      moderation_queue: {
        Row: {
          category: string
          created_at: string
          id: string
          image_url: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["moderation_status"]
          sub_category: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          image_url: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["moderation_status"]
          sub_category: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          image_url?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["moderation_status"]
          sub_category?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_queue_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          auto_delete_days: number | null
          birth_date: string | null
          country: string | null
          created_at: string
          credits: number
          email: string
          id: string
          language: string
          preferred_theme: string | null
          ratings_this_month: number
          subscription_status: Database["public"]["Enums"]["subscription_status"]
          updated_at: string
          username: string
        }
        Insert: {
          auto_delete_days?: number | null
          birth_date?: string | null
          country?: string | null
          created_at?: string
          credits?: number
          email: string
          id: string
          language?: string
          preferred_theme?: string | null
          ratings_this_month?: number
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
          username: string
        }
        Update: {
          auto_delete_days?: number | null
          birth_date?: string | null
          country?: string | null
          created_at?: string
          credits?: number
          email?: string
          id?: string
          language?: string
          preferred_theme?: string | null
          ratings_this_month?: number
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          current_uses: number
          discount_percent: number
          expires_at: string | null
          id: string
          influencer_percent: number | null
          max_uses: number | null
        }
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          current_uses?: number
          discount_percent: number
          expires_at?: string | null
          id?: string
          influencer_percent?: number | null
          max_uses?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          current_uses?: number
          discount_percent?: number
          expires_at?: string | null
          id?: string
          influencer_percent?: number | null
          max_uses?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "promo_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_enhancement_preferences: {
        Row: {
          avg_score_gain: number | null
          category: string
          created_at: string | null
          favorite_aspects: Json | null
          id: string
          last_enhancement_at: string | null
          preferred_intensity: string | null
          preferred_render_mode: string | null
          total_enhancements: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avg_score_gain?: number | null
          category: string
          created_at?: string | null
          favorite_aspects?: Json | null
          id?: string
          last_enhancement_at?: string | null
          preferred_intensity?: string | null
          preferred_render_mode?: string | null
          total_enhancements?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avg_score_gain?: number | null
          category?: string
          created_at?: string | null
          favorite_aspects?: Json | null
          id?: string
          last_enhancement_at?: string | null
          preferred_intensity?: string | null
          preferred_render_mode?: string | null
          total_enhancements?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      analysis_health_metrics: {
        Row: {
          auto_corrections: number | null
          avg_execution_ms: number | null
          avg_image_size_mb: number | null
          error_count: number | null
          hour: string | null
          timeout_count: number | null
          total_analyses: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["user_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      reset_monthly_ratings: { Args: never; Returns: undefined }
    }
    Enums: {
      moderation_status: "pending" | "approved" | "rejected"
      subscription_status:
        | "freemium"
        | "basic"
        | "standard"
        | "pro"
        | "ultra"
        | "inactive"
      user_role: "user" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      moderation_status: ["pending", "approved", "rejected"],
      subscription_status: [
        "freemium",
        "basic",
        "standard",
        "pro",
        "ultra",
        "inactive",
      ],
      user_role: ["user", "admin"],
    },
  },
} as const
