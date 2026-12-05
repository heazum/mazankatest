export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      embroidery_types: {
        Row: {
          code: string
          description: string | null
          id: string
          is_active: boolean
          meta: NonNullable<Json>
          name: string
          photo: string | null
          sort: number
        }
        ComputedFields: never
        Insert: {
          code: string
          description?: string | null
          id?: string
          is_active?: boolean
          meta?: NonNullable<Json>
          name: string
          photo?: string | null
          sort?: number
        }
        Update: {
          code?: string
          description?: string | null
          id?: string
          is_active?: boolean
          meta?: NonNullable<Json>
          name?: string
          photo?: string | null
          sort?: number
        }
        Relationships: []
      }
      extension_categories: {
        Row: {
          code: string
          description: string | null
          id: string
          images: string[]
          is_active: boolean
          name: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          code: string
          description?: string | null
          id?: string
          images?: string[]
          is_active?: boolean
          name: string
          sort?: number
        }
        Update: {
          code?: string
          description?: string | null
          id?: string
          images?: string[]
          is_active?: boolean
          name?: string
          sort?: number
        }
        Relationships: []
      }
      extension_values: {
        Row: {
          category_id: string
          id: string
          meta: NonNullable<Json>
          sort: number
          value: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          id?: string
          meta?: NonNullable<Json>
          sort?: number
          value: string
        }
        Update: {
          category_id?: string
          id?: string
          meta?: NonNullable<Json>
          sort?: number
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "extension_values_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "extension_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          category: Database["public"]["Enums"]["category_kind"]
          created_at: string
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          slug: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          category?: Database["public"]["Enums"]["category_kind"]
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          slug: string
          sort?: number
        }
        Update: {
          category?: Database["public"]["Enums"]["category_kind"]
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          slug?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "groups_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          city: string | null
          comment: string | null
          delivery_details: string | null
          delivery_method: string | null
          id: string
          id_user: string | null
          ord_date: string
          ord_number: number
          status: string
          total: number
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          comment?: string | null
          delivery_details?: string | null
          delivery_method?: string | null
          id?: string
          id_user?: string | null
          ord_date?: string
          ord_number?: number
          status?: string
          total?: number
        }
        Update: {
          city?: string | null
          comment?: string | null
          delivery_details?: string | null
          delivery_method?: string | null
          id?: string
          id_user?: string | null
          ord_date?: string
          ord_number?: number
          status?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_id_user_fkey"
            columns: ["id_user"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      orders_items: {
        Row: {
          id: string
          id_orders: string
          id_price: string | null
          id_products: string
          meta: NonNullable<Json>
          quantity: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          id_orders: string
          id_price?: string | null
          id_products: string
          meta?: NonNullable<Json>
          quantity?: number
        }
        Update: {
          id?: string
          id_orders?: string
          id_price?: string | null
          id_products?: string
          meta?: NonNullable<Json>
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_items_id_orders_fkey"
            columns: ["id_orders"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_items_id_price_fkey"
            columns: ["id_price"]
            isOneToOne: false
            referencedRelation: "pricelist"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_items_id_products_fkey"
            columns: ["id_products"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          id_orders: string
          purpose: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          id_orders: string
          purpose?: string
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          id_orders?: string
          purpose?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_id_orders_fkey"
            columns: ["id_orders"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      pricelist: {
        Row: {
          currency: string
          id: string
          id_products: string
          price: number
          valid_from: string
          valid_to: string | null
        }
        ComputedFields: never
        Insert: {
          currency?: string
          id?: string
          id_products: string
          price: number
          valid_from?: string
          valid_to?: string | null
        }
        Update: {
          currency?: string
          id?: string
          id_products?: string
          price?: number
          valid_from?: string
          valid_to?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pricelist_id_products_fkey"
            columns: ["id_products"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_embroidery: {
        Row: {
          id: string
          id_embroidery_types: string
          id_products: string
          is_active: boolean
        }
        ComputedFields: never
        Insert: {
          id?: string
          id_embroidery_types: string
          id_products: string
          is_active?: boolean
        }
        Update: {
          id?: string
          id_embroidery_types?: string
          id_products?: string
          is_active?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "product_embroidery_id_embroidery_types_fkey"
            columns: ["id_embroidery_types"]
            isOneToOne: false
            referencedRelation: "embroidery_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_embroidery_id_products_fkey"
            columns: ["id_products"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_extension: {
        Row: {
          id: string
          id_extension_values: string
          id_products: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          id_extension_values: string
          id_products: string
        }
        Update: {
          id?: string
          id_extension_values?: string
          id_products?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_extension_id_extension_values_fkey"
            columns: ["id_extension_values"]
            isOneToOne: false
            referencedRelation: "extension_values"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_extension_id_products_fkey"
            columns: ["id_products"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          artikul: string | null
          created_at: string
          description: string | null
          group_id: string
          id: string
          images: string[]
          is_active: boolean
          name: string
          slug: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          artikul?: string | null
          created_at?: string
          description?: string | null
          group_id: string
          id?: string
          images?: string[]
          is_active?: boolean
          name: string
          slug: string
          sort?: number
        }
        Update: {
          artikul?: string | null
          created_at?: string
          description?: string | null
          group_id?: string
          id?: string
          images?: string[]
          is_active?: boolean
          name?: string
          slug?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          default_city: string | null
          default_delivery_details: string | null
          default_delivery_method: string | null
          email: string
          id: string
          is_registered: boolean
          name: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_city?: string | null
          default_delivery_details?: string | null
          default_delivery_method?: string | null
          email: string
          id?: string
          is_registered?: boolean
          name: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          default_city?: string | null
          default_delivery_details?: string | null
          default_delivery_method?: string | null
          email?: string
          id?: string
          is_registered?: boolean
          name?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      warehouse: {
        Row: {
          id: string
          id_products: string
          quantity: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          id_products: string
          quantity?: number
          updated_at?: string
        }
        Update: {
          id?: string
          id_products?: string
          quantity?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "warehouse_id_products_fkey"
            columns: ["id_products"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_checkout_order: {
        Args: {
          p_city: string
          p_comment?: string
          p_delivery_details: string
          p_delivery_method: string
          p_email: string
          p_first_name: string
          p_is_registered: boolean
          p_items?: Json
          p_last_name: string
          p_phone: string
        }
        Returns: Json
      }
      get_customer_orders: { Args: { p_email: string }; Returns: Json }
      upsert_customer_profile: {
        Args: {
          p_city?: string
          p_delivery_details?: string
          p_delivery_method?: string
          p_email: string
          p_first_name: string
          p_is_registered?: boolean
          p_last_name: string
          p_phone?: string
        }
        Returns: string
      }
    }
    Enums: {
      category_kind: "clothing" | "textile" | "other"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      category_kind: ["clothing", "textile", "other"],
    },
  },
} as const
