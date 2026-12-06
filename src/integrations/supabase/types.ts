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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      annual_compass: {
        Row: {
          compass_text: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
          year: number
        }
        Insert: {
          compass_text: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
          year?: number
        }
        Update: {
          compass_text?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: []
      }
      body_exercises: {
        Row: {
          created_at: string
          id: string
          name: string
          position: number
          routine_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          position?: number
          routine_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          position?: number
          routine_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "body_exercises_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "body_routines"
            referencedColumns: ["id"]
          },
        ]
      }
      body_milestones: {
        Row: {
          achieved_at: string
          created_at: string
          id: string
          major: boolean
          note: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          achieved_at?: string
          created_at?: string
          id?: string
          major?: boolean
          note?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          achieved_at?: string
          created_at?: string
          id?: string
          major?: boolean
          note?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      body_routines: {
        Row: {
          created_at: string
          id: string
          position: number
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          position?: number
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_goal_logs: {
        Row: {
          completed_date: string
          created_at: string
          daily_goal_id: string
          id: string
          user_id: string
        }
        Insert: {
          completed_date: string
          created_at?: string
          daily_goal_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed_date?: string
          created_at?: string
          daily_goal_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_goal_logs_daily_goal_id_fkey"
            columns: ["daily_goal_id"]
            isOneToOne: false
            referencedRelation: "daily_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_goals: {
        Row: {
          created_at: string
          date: string
          id: string
          is_active: boolean
          name: string
          position: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          is_active?: boolean
          name: string
          position?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          is_active?: boolean
          name?: string
          position?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_intentions: {
        Row: {
          created_at: string
          date: string
          id: string
          intention: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          intention: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          intention?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      day_phase_settings: {
        Row: {
          created_at: string
          day_start: number
          evening_start: number
          morning_start: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          day_start?: number
          evening_start?: number
          morning_start?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          day_start?: number
          evening_start?: number
          morning_start?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      breath_sessions: {
        Row: {
          created_at: string
          date: string
          duration_seconds: number
          id: string
          technique: string
          user_id: string
        }
        Insert: {
          created_at?: string
          date: string
          duration_seconds: number
          id?: string
          technique: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          duration_seconds?: number
          id?: string
          technique?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_reflections: {
        Row: {
          created_at: string
          date: string
          id: string
          neglected: string | null
          updated_at: string
          user_id: string
          went_badly: string | null
          went_well: string | null
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          neglected?: string | null
          updated_at?: string
          user_id: string
          went_badly?: string | null
          went_well?: string | null
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          neglected?: string | null
          updated_at?: string
          user_id?: string
          went_badly?: string | null
          went_well?: string | null
        }
        Relationships: []
      }
      focus_sessions: {
        Row: {
          completed: boolean
          created_at: string
          duration_seconds: number
          id: string
          planned_duration_seconds: number
          started_at: string
          task_text: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          created_at?: string
          duration_seconds?: number
          id?: string
          planned_duration_seconds?: number
          started_at?: string
          task_text: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          duration_seconds?: number
          id?: string
          planned_duration_seconds?: number
          started_at?: string
          task_text?: string
          user_id?: string
        }
        Relationships: []
      }
      habit_logs: {
        Row: {
          completed_date: string
          created_at: string
          habit_id: string
          id: string
          user_id: string
        }
        Insert: {
          completed_date: string
          created_at?: string
          habit_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed_date?: string
          created_at?: string
          habit_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          created_at: string
          emoji: string | null
          id: string
          is_active: boolean
          name: string
          position: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          emoji?: string | null
          id?: string
          is_active?: boolean
          name: string
          position?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string | null
          id?: string
          is_active?: boolean
          name?: string
          position?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      monthly_focus: {
        Row: {
          created_at: string
          focus_text: string
          id: string
          month: number
          updated_at: string
          user_id: string
          year: number
        }
        Insert: {
          created_at?: string
          focus_text: string
          id?: string
          month?: number
          updated_at?: string
          user_id: string
          year?: number
        }
        Update: {
          created_at?: string
          focus_text?: string
          id?: string
          month?: number
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: []
      }
      primary_focus: {
        Row: {
          created_at: string
          date: string
          id: string
          is_completed: boolean
          task_text: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          is_completed?: boolean
          task_text: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          is_completed?: boolean
          task_text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      primary_habit_daily: {
        Row: {
          created_at: string
          date: string
          habit_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          date?: string
          habit_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          habit_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "primary_habit_daily_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      stoa_entries: {
        Row: {
          author: string | null
          content: string
          created_at: string
          id: string
          tag: Database["public"]["Enums"]["stoa_tag"] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          author?: string | null
          content: string
          created_at?: string
          id?: string
          tag?: Database["public"]["Enums"]["stoa_tag"] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          author?: string | null
          content?: string
          created_at?: string
          id?: string
          tag?: Database["public"]["Enums"]["stoa_tag"] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          auto_renew: boolean
          billing_period: Database["public"]["Enums"]["billing_period"]
          cost: number | null
          created_at: string
          currency: string | null
          id: string
          name: string
          notes: string | null
          provider: string | null
          renewal_date: string
          status: Database["public"]["Enums"]["subscription_status"]
          user_id: string
        }
        Insert: {
          auto_renew?: boolean
          billing_period?: Database["public"]["Enums"]["billing_period"]
          cost?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          name: string
          notes?: string | null
          provider?: string | null
          renewal_date: string
          status?: Database["public"]["Enums"]["subscription_status"]
          user_id: string
        }
        Update: {
          auto_renew?: boolean
          billing_period?: Database["public"]["Enums"]["billing_period"]
          cost?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          name?: string
          notes?: string | null
          provider?: string | null
          renewal_date?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          user_id?: string
        }
        Relationships: []
      }
      weekly_goals: {
        Row: {
          created_at: string
          id: string
          is_cancelled: boolean
          is_completed: boolean
          name: string
          rollover_count: number
          updated_at: string
          user_id: string
          week_start: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_cancelled?: boolean
          is_completed?: boolean
          name: string
          rollover_count?: number
          updated_at?: string
          user_id: string
          week_start: string
        }
        Update: {
          created_at?: string
          id?: string
          is_cancelled?: boolean
          is_completed?: boolean
          name?: string
          rollover_count?: number
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
      weekly_reviews: {
        Row: {
          created_at: string
          id: string
          is_completed: boolean
          outside_view: string | null
          updated_at: string
          user_id: string
          week_start: string
          what_didnt_work: string | null
          what_to_change: string | null
          what_worked: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_completed?: boolean
          outside_view?: string | null
          updated_at?: string
          user_id: string
          week_start: string
          what_didnt_work?: string | null
          what_to_change?: string | null
          what_worked?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_completed?: boolean
          outside_view?: string | null
          updated_at?: string
          user_id?: string
          week_start?: string
          what_didnt_work?: string | null
          what_to_change?: string | null
          what_worked?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      billing_period: "monthly" | "yearly" | "weekly" | "one_time" | "custom"
      stoa_tag: "thought" | "quote" | "question"
      subscription_status: "active" | "canceled" | "paused"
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
      billing_period: ["monthly", "yearly", "weekly", "one_time", "custom"],
      stoa_tag: ["thought", "quote", "question"],
      subscription_status: ["active", "canceled", "paused"],
    },
  },
} as const
