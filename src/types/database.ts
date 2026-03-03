export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          phone: string | null;
          role: "customer" | "admin";
          preferred_locale: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          role?: "customer" | "admin";
          preferred_locale?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          role?: "customer" | "admin";
          preferred_locale?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name_en: string;
          name_ar: string;
          slug: string;
          description_en: string | null;
          description_ar: string | null;
          image_url: string | null;
          parent_id: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name_en: string;
          name_ar: string;
          slug: string;
          description_en?: string | null;
          description_ar?: string | null;
          image_url?: string | null;
          parent_id?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name_en?: string;
          name_ar?: string;
          slug?: string;
          description_en?: string | null;
          description_ar?: string | null;
          image_url?: string | null;
          parent_id?: string | null;
          sort_order?: number;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          name_en: string;
          name_ar: string;
          slug: string;
          description_en: string | null;
          description_ar: string | null;
          short_desc_en: string | null;
          short_desc_ar: string | null;
          category_id: string | null;
          base_price: number;
          compare_at_price: number | null;
          cost_per_item: number | null;
          sku: string | null;
          barcode: string | null;
          track_inventory: boolean;
          weight: number | null;
          is_active: boolean;
          is_featured: boolean;
          meta_title_en: string | null;
          meta_title_ar: string | null;
          meta_desc_en: string | null;
          meta_desc_ar: string | null;
          tags: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name_en: string;
          name_ar: string;
          slug: string;
          description_en?: string | null;
          description_ar?: string | null;
          short_desc_en?: string | null;
          short_desc_ar?: string | null;
          category_id?: string | null;
          base_price: number;
          compare_at_price?: number | null;
          cost_per_item?: number | null;
          sku?: string | null;
          barcode?: string | null;
          track_inventory?: boolean;
          weight?: number | null;
          is_active?: boolean;
          is_featured?: boolean;
          meta_title_en?: string | null;
          meta_title_ar?: string | null;
          meta_desc_en?: string | null;
          meta_desc_ar?: string | null;
          tags?: string[] | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name_en?: string;
          name_ar?: string;
          slug?: string;
          description_en?: string | null;
          description_ar?: string | null;
          short_desc_en?: string | null;
          short_desc_ar?: string | null;
          category_id?: string | null;
          base_price?: number;
          compare_at_price?: number | null;
          cost_per_item?: number | null;
          sku?: string | null;
          barcode?: string | null;
          track_inventory?: boolean;
          weight?: number | null;
          is_active?: boolean;
          is_featured?: boolean;
          meta_title_en?: string | null;
          meta_title_ar?: string | null;
          meta_desc_en?: string | null;
          meta_desc_ar?: string | null;
          tags?: string[] | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          url: string;
          alt_en: string | null;
          alt_ar: string | null;
          sort_order: number;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          url: string;
          alt_en?: string | null;
          alt_ar?: string | null;
          sort_order?: number;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          url?: string;
          alt_en?: string | null;
          alt_ar?: string | null;
          sort_order?: number;
          is_primary?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          title: string;
          option1_name: string | null;
          option1_value: string | null;
          option2_name: string | null;
          option2_value: string | null;
          option3_name: string | null;
          option3_value: string | null;
          sku: string | null;
          price: number | null;
          compare_at_price: number | null;
          inventory_qty: number;
          image_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          title: string;
          option1_name?: string | null;
          option1_value?: string | null;
          option2_name?: string | null;
          option2_value?: string | null;
          option3_name?: string | null;
          option3_value?: string | null;
          sku?: string | null;
          price?: number | null;
          compare_at_price?: number | null;
          inventory_qty?: number;
          image_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          option1_name?: string | null;
          option1_value?: string | null;
          option2_name?: string | null;
          option2_value?: string | null;
          option3_name?: string | null;
          option3_value?: string | null;
          sku?: string | null;
          price?: number | null;
          compare_at_price?: number | null;
          inventory_qty?: number;
          image_url?: string | null;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          phone: string | null;
          line1: string;
          line2: string | null;
          city: string;
          state: string | null;
          postal_code: string | null;
          country: string;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name: string;
          phone?: string | null;
          line1: string;
          line2?: string | null;
          city: string;
          state?: string | null;
          postal_code?: string | null;
          country?: string;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          phone?: string | null;
          line1?: string;
          line2?: string | null;
          city?: string;
          state?: string | null;
          postal_code?: string | null;
          country?: string;
          is_default?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          description_en: string | null;
          description_ar: string | null;
          discount_type: "percentage" | "fixed_amount" | "free_shipping";
          discount_value: number;
          minimum_amount: number | null;
          maximum_uses: number | null;
          used_count: number;
          expires_at: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          description_en?: string | null;
          description_ar?: string | null;
          discount_type: "percentage" | "fixed_amount" | "free_shipping";
          discount_value: number;
          minimum_amount?: number | null;
          maximum_uses?: number | null;
          used_count?: number;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          code?: string;
          description_en?: string | null;
          description_ar?: string | null;
          discount_type?: "percentage" | "fixed_amount" | "free_shipping";
          discount_value?: number;
          minimum_amount?: number | null;
          maximum_uses?: number | null;
          used_count?: number;
          expires_at?: string | null;
          is_active?: boolean;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          guest_email: string | null;
          status:
            | "pending"
            | "confirmed"
            | "processing"
            | "shipped"
            | "delivered"
            | "cancelled"
            | "refunded";
          payment_status:
            | "unpaid"
            | "paid"
            | "partially_refunded"
            | "fully_refunded";
          stripe_payment_intent_id: string | null;
          stripe_session_id: string | null;
          subtotal: number;
          discount_amount: number;
          shipping_amount: number;
          tax_amount: number;
          total_amount: number;
          currency: string;
          coupon_id: string | null;
          coupon_code: string | null;
          shipping_name: string;
          shipping_phone: string | null;
          shipping_line1: string;
          shipping_line2: string | null;
          shipping_city: string;
          shipping_state: string | null;
          shipping_postal: string | null;
          shipping_country: string;
          tracking_number: string | null;
          shipped_at: string | null;
          delivered_at: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number?: string;
          user_id?: string | null;
          guest_email?: string | null;
          status?:
            | "pending"
            | "confirmed"
            | "processing"
            | "shipped"
            | "delivered"
            | "cancelled"
            | "refunded";
          payment_status?:
            | "unpaid"
            | "paid"
            | "partially_refunded"
            | "fully_refunded";
          stripe_payment_intent_id?: string | null;
          stripe_session_id?: string | null;
          subtotal: number;
          discount_amount?: number;
          shipping_amount?: number;
          tax_amount?: number;
          total_amount: number;
          currency?: string;
          coupon_id?: string | null;
          coupon_code?: string | null;
          shipping_name: string;
          shipping_phone?: string | null;
          shipping_line1: string;
          shipping_line2?: string | null;
          shipping_city: string;
          shipping_state?: string | null;
          shipping_postal?: string | null;
          shipping_country: string;
          tracking_number?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?:
            | "pending"
            | "confirmed"
            | "processing"
            | "shipped"
            | "delivered"
            | "cancelled"
            | "refunded";
          payment_status?:
            | "unpaid"
            | "paid"
            | "partially_refunded"
            | "fully_refunded";
          tracking_number?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          notes?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_coupon_id_fkey";
            columns: ["coupon_id"];
            isOneToOne: false;
            referencedRelation: "coupons";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          variant_id: string | null;
          product_name_en: string;
          product_name_ar: string;
          variant_title: string | null;
          sku: string | null;
          image_url: string | null;
          unit_price: number;
          quantity: number;
          total_price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          variant_id?: string | null;
          product_name_en: string;
          product_name_ar: string;
          variant_title?: string | null;
          sku?: string | null;
          image_url?: string | null;
          unit_price: number;
          quantity: number;
          total_price: number;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          product_id: string;
          user_id: string;
          order_id: string | null;
          rating: number;
          title: string | null;
          body: string | null;
          is_approved: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id: string;
          order_id?: string | null;
          rating: number;
          title?: string | null;
          body?: string | null;
          is_approved?: boolean;
          created_at?: string;
        };
        Update: {
          is_approved?: boolean;
          rating?: number;
          title?: string | null;
          body?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      wishlist_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [
          {
            foreignKeyName: "wishlist_items_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "wishlist_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      site_settings: {
        Row: {
          key: string;
          value: Json;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: Json;
          updated_at?: string;
        };
        Update: {
          value?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_status_history: {
        Row: {
          id: string;
          order_id: string;
          from_status: string | null;
          to_status: string;
          note: string | null;
          changed_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          from_status?: string | null;
          to_status: string;
          note?: string | null;
          changed_by?: string | null;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_status_history_changed_by_fkey";
            columns: ["changed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      search_products: {
        Args: {
          search_query: string;
          p_locale?: string;
          p_limit?: number;
          p_offset?: number;
        };
        Returns: {
          id: string;
          name_en: string;
          name_ar: string;
          slug: string;
          base_price: number;
          compare_at_price: number | null;
          is_active: boolean;
          is_featured: boolean;
          rank: number;
        }[];
      };
      increment_coupon_usage: {
        Args: { p_coupon_id: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
