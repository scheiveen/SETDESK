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
    PostgrestVersion: "17.1"
  }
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
      billing_plans: {
        Row: {
          active: boolean
          id: string
          name: string
          position: number
          price_month_cents: number | null
          price_year_cents: number | null
          seats: number
        }
        Insert: {
          active?: boolean
          id: string
          name: string
          position?: number
          price_month_cents?: number | null
          price_year_cents?: number | null
          seats: number
        }
        Update: {
          active?: boolean
          id?: string
          name?: string
          position?: number
          price_month_cents?: number | null
          price_year_cents?: number | null
          seats?: number
        }
        Relationships: []
      }
      billing_reminders: {
        Row: {
          attempts: number
          channel: string
          created_at: string
          error: string | null
          id: string
          org_id: string
          sent_at: string | null
          sent_to: string | null
          stage: string
          status: string
          transaction_id: string
        }
        Insert: {
          attempts?: number
          channel?: string
          created_at?: string
          error?: string | null
          id?: string
          org_id: string
          sent_at?: string | null
          sent_to?: string | null
          stage: string
          status?: string
          transaction_id: string
        }
        Update: {
          attempts?: number
          channel?: string
          created_at?: string
          error?: string | null
          id?: string
          org_id?: string
          sent_at?: string | null
          sent_to?: string | null
          stage?: string
          status?: string
          transaction_id?: string
        }
        Relationships: []
      }
      briefings: {
        Row: {
          answers: Json
          created_at: string
          id: string
          org_id: string
          project_id: string
          public_token: string
          submitted_at: string | null
        }
        Insert: {
          answers?: Json
          created_at?: string
          id?: string
          org_id: string
          project_id: string
          public_token?: string
          submitted_at?: string | null
        }
        Update: {
          answers?: Json
          created_at?: string
          id?: string
          org_id?: string
          project_id?: string
          public_token?: string
          submitted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "briefings_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "briefings_project_id_org_id_fkey"
            columns: ["project_id", "org_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      catalog_items: {
        Row: {
          created_at: string
          id: string
          name: string
          org_id: string
          price_cents: number
          unit: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_id: string
          price_cents: number
          unit?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          price_cents?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_items_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          address: string | null
          asaas_customer_id: string | null
          company: string | null
          created_at: string
          document: string | null
          email: string | null
          id: string
          legal_rep: string | null
          name: string
          notes: string | null
          org_id: string
          phone: string | null
        }
        Insert: {
          address?: string | null
          asaas_customer_id?: string | null
          company?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          legal_rep?: string | null
          name: string
          notes?: string | null
          org_id: string
          phone?: string | null
        }
        Update: {
          address?: string | null
          asaas_customer_id?: string | null
          company?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          legal_rep?: string | null
          name?: string
          notes?: string | null
          org_id?: string
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          body: string
          created_at: string
          id: string
          org_id: string
          project_id: string
          public_token: string
          sent_at: string | null
          signed_at: string | null
          signed_body_hash: string | null
          signed_by_document: string | null
          signed_by_name: string | null
          title: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          org_id: string
          project_id: string
          public_token?: string
          sent_at?: string | null
          signed_at?: string | null
          signed_body_hash?: string | null
          signed_by_document?: string | null
          signed_by_name?: string | null
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          org_id?: string
          project_id?: string
          public_token?: string
          sent_at?: string | null
          signed_at?: string | null
          signed_body_hash?: string | null
          signed_by_document?: string | null
          signed_by_name?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "contracts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_project_id_org_id_fkey"
            columns: ["project_id", "org_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      deliverable_versions: {
        Row: {
          created_at: string
          deliverable_id: string
          id: string
          notes: string | null
          number: number
          org_id: string
          video_url: string
        }
        Insert: {
          created_at?: string
          deliverable_id: string
          id?: string
          notes?: string | null
          number: number
          org_id: string
          video_url: string
        }
        Update: {
          created_at?: string
          deliverable_id?: string
          id?: string
          notes?: string | null
          number?: number
          org_id?: string
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliverable_versions_deliverable_id_org_id_fkey"
            columns: ["deliverable_id", "org_id"]
            isOneToOne: false
            referencedRelation: "deliverables"
            referencedColumns: ["id", "org_id"]
          },
          {
            foreignKeyName: "deliverable_versions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      deliverables: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          id: string
          org_id: string
          project_id: string
          review_token: string
          title: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          org_id: string
          project_id: string
          review_token?: string
          title: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          org_id?: string
          project_id?: string
          review_token?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliverables_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliverables_project_id_org_id_fkey"
            columns: ["project_id", "org_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      deliveries: {
        Row: {
          expiry_warned_at: string | null
          created_at: string
          expires_at: string | null
          id: string
          message: string | null
          org_id: string
          project_id: string
          public_token: string
          require_payment: boolean
          title: string
        }
        Insert: {
          expiry_warned_at?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          message?: string | null
          org_id: string
          project_id: string
          public_token?: string
          require_payment?: boolean
          title: string
        }
        Update: {
          expiry_warned_at?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          message?: string | null
          org_id?: string
          project_id?: string
          public_token?: string
          require_payment?: boolean
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_project_id_org_id_fkey"
            columns: ["project_id", "org_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      delivery_files: {
        Row: {
          delivery_id: string
          id: string
          label: string
          org_id: string
          position: number
          url: string
        }
        Insert: {
          delivery_id: string
          id?: string
          label: string
          org_id: string
          position?: number
          url: string
        }
        Update: {
          delivery_id?: string
          id?: string
          label?: string
          org_id?: string
          position?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_files_delivery_id_org_id_fkey"
            columns: ["delivery_id", "org_id"]
            isOneToOne: false
            referencedRelation: "deliveries"
            referencedColumns: ["id", "org_id"]
          },
          {
            foreignKeyName: "delivery_files_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment: {
        Row: {
          category: string | null
          created_at: string
          daily_cost_cents: number
          id: string
          name: string
          notes: string | null
          org_id: string
          owned: boolean
          rate_tier: string | null
          replacement_cents: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string
          daily_cost_cents?: number
          id?: string
          name: string
          notes?: string | null
          org_id: string
          owned?: boolean
          rate_tier?: string | null
          replacement_cents?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string
          daily_cost_cents?: number
          id?: string
          name?: string
          notes?: string | null
          org_id?: string
          owned?: boolean
          rate_tier?: string | null
          replacement_cents?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "equipment_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      google_connections: {
        Row: {
          created_at: string
          email: string | null
          refresh_token: string
          synced_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          refresh_token: string
          synced_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          refresh_token?: string
          synced_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          created_at: string
          email: string | null
          handled: boolean
          id: string
          message: string | null
          name: string
          org_id: string
          phone: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          handled?: boolean
          id?: string
          message?: string | null
          name: string
          org_id: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          handled?: boolean
          id?: string
          message?: string | null
          name?: string
          org_id?: string
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string
          org_id: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          org_id: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          org_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_integrations: {
        Row: {
          asaas_api_key: string | null
          asaas_env: string
          asaas_webhook_token: string
          org_id: string
          zernio_api_key: string | null
        }
        Insert: {
          asaas_api_key?: string | null
          asaas_env?: string
          asaas_webhook_token?: string
          org_id: string
          zernio_api_key?: string | null
        }
        Update: {
          asaas_api_key?: string | null
          asaas_env?: string
          asaas_webhook_token?: string
          org_id?: string
          zernio_api_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "org_integrations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_invites: {
        Row: {
          created_at: string
          created_by: string | null
          expires_at: string
          org_id: string
          role: Database["public"]["Enums"]["member_role"]
          token: string
          used_at: string | null
          used_by: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_at?: string
          org_id: string
          role?: Database["public"]["Enums"]["member_role"]
          token?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_at?: string
          org_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          token?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          p256dh: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          p256dh: string
          user_id?: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: []
      }
      organizations: {
        Row: {
          address: string | null
          bank_info: string | null
          billing_reminders: boolean
          bio: string | null
          brand_color: string | null
          brand_theme: string
          calendar_token: string
          city: string | null
          created_at: string
          doc_logo_url: string | null
          document: string | null
          id: string
          instagram: string | null
          legal_name: string | null
          legal_rep: string | null
          legal_rep_document: string | null
          logo_url: string | null
          name: string
          pix_key: string | null
          public_email: string | null
          public_page: Json
          slug: string | null
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          bank_info?: string | null
          billing_reminders?: boolean
          bio?: string | null
          brand_color?: string | null
          brand_theme?: string
          calendar_token?: string
          city?: string | null
          created_at?: string
          doc_logo_url?: string | null
          document?: string | null
          id?: string
          instagram?: string | null
          legal_name?: string | null
          legal_rep?: string | null
          legal_rep_document?: string | null
          logo_url?: string | null
          name: string
          pix_key?: string | null
          public_email?: string | null
          public_page?: Json
          slug?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          bank_info?: string | null
          billing_reminders?: boolean
          bio?: string | null
          brand_color?: string | null
          brand_theme?: string
          calendar_token?: string
          city?: string | null
          created_at?: string
          doc_logo_url?: string | null
          document?: string | null
          id?: string
          instagram?: string | null
          legal_name?: string | null
          legal_rep?: string | null
          legal_rep_document?: string | null
          logo_url?: string | null
          name?: string
          pix_key?: string | null
          public_email?: string | null
          public_page?: Json
          slug?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      payment_plans: {
        Row: {
          created_at: string
          id: string
          name: string
          org_id: string
          parts: Json
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_id: string
          parts: Json
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          parts?: Json
        }
        Relationships: [
          {
            foreignKeyName: "payment_plans_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      people: {
        Row: {
          created_at: string
          day_rate_cents: number
          email: string | null
          id: string
          is_core: boolean
          name: string
          notes: string | null
          org_id: string
          phone: string | null
          role: string | null
        }
        Insert: {
          created_at?: string
          day_rate_cents?: number
          email?: string | null
          id?: string
          is_core?: boolean
          name: string
          notes?: string | null
          org_id: string
          phone?: string | null
          role?: string | null
        }
        Update: {
          created_at?: string
          day_rate_cents?: number
          email?: string | null
          id?: string
          is_core?: boolean
          name?: string
          notes?: string | null
          org_id?: string
          phone?: string | null
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "people_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          email: string
        }
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      platform_secrets: {
        Row: {
          name: string
          value: string
        }
        Insert: {
          name: string
          value: string
        }
        Update: {
          name?: string
          value?: string
        }
        Relationships: []
      }
      portfolio_items: {
        Row: {
          client: string | null
          created_at: string
          id: string
          org_id: string
          position: number
          published: boolean
          title: string
          video_url: string
          year: number | null
        }
        Insert: {
          client?: string | null
          created_at?: string
          id?: string
          org_id: string
          position?: number
          published?: boolean
          title: string
          video_url: string
          year?: number | null
        }
        Update: {
          client?: string | null
          created_at?: string
          id?: string
          org_id?: string
          position?: number
          published?: boolean
          title?: string
          video_url?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_items_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          client_id: string | null
          created_at: string
          due_date: string | null
          extra_round_price_cents: number
          id: string
          kind: Database["public"]["Enums"]["project_kind"]
          notes: string | null
          org_id: string
          review_rounds_included: number
          stage: Database["public"]["Enums"]["project_stage"]
          title: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          due_date?: string | null
          extra_round_price_cents?: number
          id?: string
          kind?: Database["public"]["Enums"]["project_kind"]
          notes?: string | null
          org_id: string
          review_rounds_included?: number
          stage?: Database["public"]["Enums"]["project_stage"]
          title: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          due_date?: string | null
          extra_round_price_cents?: number
          id?: string
          kind?: Database["public"]["Enums"]["project_kind"]
          notes?: string | null
          org_id?: string
          review_rounds_included?: number
          stage?: Database["public"]["Enums"]["project_stage"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_items: {
        Row: {
          description: string
          id: string
          org_id: string
          position: number
          quantity: number
          quote_id: string
          unit_price_cents: number
        }
        Insert: {
          description: string
          id?: string
          org_id: string
          position?: number
          quantity?: number
          quote_id: string
          unit_price_cents: number
        }
        Update: {
          description?: string
          id?: string
          org_id?: string
          position?: number
          quantity?: number
          quote_id?: string
          unit_price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_items_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_items_quote_fk"
            columns: ["quote_id", "org_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      quotes: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          custom_plan: Json | null
          discount_cents: number
          id: string
          notes: string | null
          org_id: string
          payment_plan: Database["public"]["Enums"]["payment_plan"]
          project_id: string
          public_token: string
          sent_at: string | null
          status: Database["public"]["Enums"]["quote_status"]
          valid_until: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          custom_plan?: Json | null
          discount_cents?: number
          id?: string
          notes?: string | null
          org_id: string
          payment_plan?: Database["public"]["Enums"]["payment_plan"]
          project_id: string
          public_token?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          valid_until?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          custom_plan?: Json | null
          discount_cents?: number
          id?: string
          notes?: string | null
          org_id?: string
          payment_plan?: Database["public"]["Enums"]["payment_plan"]
          project_id?: string
          public_token?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotes_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_project_fk"
            columns: ["project_id", "org_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      review_comments: {
        Row: {
          author_name: string
          body: string
          created_at: string
          from_client: boolean
          id: string
          org_id: string
          resolved: boolean
          timecode_seconds: number | null
          version_id: string
        }
        Insert: {
          author_name: string
          body: string
          created_at?: string
          from_client?: boolean
          id?: string
          org_id: string
          resolved?: boolean
          timecode_seconds?: number | null
          version_id: string
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          from_client?: boolean
          id?: string
          org_id?: string
          resolved?: boolean
          timecode_seconds?: number | null
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_comments_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_comments_version_id_org_id_fkey"
            columns: ["version_id", "org_id"]
            isOneToOne: false
            referencedRelation: "deliverable_versions"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      shoot_crew: {
        Row: {
          paid_at: string | null
          confirmed: boolean
          id: string
          org_id: string
          person_id: string
          rate_cents: number
          role: string | null
          shoot_day_id: string
        }
        Insert: {
          paid_at?: string | null
          confirmed?: boolean
          id?: string
          org_id: string
          person_id: string
          rate_cents?: number
          role?: string | null
          shoot_day_id: string
        }
        Update: {
          paid_at?: string | null
          confirmed?: boolean
          id?: string
          org_id?: string
          person_id?: string
          rate_cents?: number
          role?: string | null
          shoot_day_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shoot_crew_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shoot_crew_person_id_org_id_fkey"
            columns: ["person_id", "org_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id", "org_id"]
          },
          {
            foreignKeyName: "shoot_crew_shoot_day_id_org_id_fkey"
            columns: ["shoot_day_id", "org_id"]
            isOneToOne: false
            referencedRelation: "shoot_days"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      shoot_days: {
        Row: {
          call_time: string | null
          date: string
          id: string
          location: string | null
          notes: string | null
          org_id: string
          project_id: string
          title: string | null
          wrap_time: string | null
        }
        Insert: {
          call_time?: string | null
          date: string
          id?: string
          location?: string | null
          notes?: string | null
          org_id: string
          project_id: string
          title?: string | null
          wrap_time?: string | null
        }
        Update: {
          call_time?: string | null
          date?: string
          id?: string
          location?: string | null
          notes?: string | null
          org_id?: string
          project_id?: string
          title?: string | null
          wrap_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shoot_days_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shoot_days_project_fk"
            columns: ["project_id", "org_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      shoot_equipment: {
        Row: {
          cost_cents: number
          equipment_id: string
          id: string
          org_id: string
          shoot_day_id: string
        }
        Insert: {
          cost_cents?: number
          equipment_id: string
          id?: string
          org_id: string
          shoot_day_id: string
        }
        Update: {
          cost_cents?: number
          equipment_id?: string
          id?: string
          org_id?: string
          shoot_day_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shoot_equipment_equipment_id_org_id_fkey"
            columns: ["equipment_id", "org_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id", "org_id"]
          },
          {
            foreignKeyName: "shoot_equipment_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shoot_equipment_shoot_day_id_org_id_fkey"
            columns: ["shoot_day_id", "org_id"]
            isOneToOne: false
            referencedRelation: "shoot_days"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      shoot_schedule: {
        Row: {
          details: string | null
          id: string
          org_id: string
          shoot_day_id: string
          time: string
          title: string
        }
        Insert: {
          details?: string | null
          id?: string
          org_id: string
          shoot_day_id: string
          time: string
          title: string
        }
        Update: {
          details?: string | null
          id?: string
          org_id?: string
          shoot_day_id?: string
          time?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "shoot_schedule_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shoot_schedule_shoot_day_id_org_id_fkey"
            columns: ["shoot_day_id", "org_id"]
            isOneToOne: false
            referencedRelation: "shoot_days"
            referencedColumns: ["id", "org_id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          asaas_customer_id: string | null
          asaas_subscription_id: string | null
          current_period_end: string | null
          cycle: Database["public"]["Enums"]["billing_cycle"]
          org_id: string
          pay_url: string | null
          plan_id: string
          status: Database["public"]["Enums"]["subscription_status"]
          trial_ends_at: string
          updated_at: string
        }
        Insert: {
          asaas_customer_id?: string | null
          asaas_subscription_id?: string | null
          current_period_end?: string | null
          cycle?: Database["public"]["Enums"]["billing_cycle"]
          org_id: string
          pay_url?: string | null
          plan_id?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          trial_ends_at?: string
          updated_at?: string
        }
        Update: {
          asaas_customer_id?: string | null
          asaas_subscription_id?: string | null
          current_period_end?: string | null
          cycle?: Database["public"]["Enums"]["billing_cycle"]
          org_id?: string
          pay_url?: string | null
          plan_id?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          trial_ends_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "billing_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount_cents: number
          category: Database["public"]["Enums"]["cost_category"] | null
          created_at: string
          description: string
          due_date: string | null
          external_id: string | null
          external_provider: string | null
          id: string
          invoice_url: string | null
          kind: Database["public"]["Enums"]["transaction_kind"]
          org_id: string
          paid_at: string | null
          project_id: string | null
          quote_id: string | null
          status: Database["public"]["Enums"]["transaction_status"]
        }
        Insert: {
          amount_cents: number
          category?: Database["public"]["Enums"]["cost_category"] | null
          created_at?: string
          description: string
          due_date?: string | null
          external_id?: string | null
          external_provider?: string | null
          id?: string
          invoice_url?: string | null
          kind: Database["public"]["Enums"]["transaction_kind"]
          org_id: string
          paid_at?: string | null
          project_id?: string | null
          quote_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
        }
        Update: {
          amount_cents?: number
          category?: Database["public"]["Enums"]["cost_category"] | null
          created_at?: string
          description?: string
          due_date?: string | null
          external_id?: string | null
          external_provider?: string | null
          id?: string
          invoice_url?: string | null
          kind?: Database["public"]["Enums"]["transaction_kind"]
          org_id?: string
          paid_at?: string | null
          project_id?: string | null
          quote_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
        }
        Relationships: [
          {
            foreignKeyName: "transactions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          company: string | null
          created_at: string
          email: string
          id: string
          name: string
        }
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invite: { Args: { p_token: string }; Returns: string }
      public_brand: {
        Args: { p_kind: string; p_key: string }
        Returns: Json
      }
      create_invite: {
        Args: { p_org: string; p_role: Database["public"]["Enums"]["member_role"] }
        Returns: string
      }
      delivery_expiry_candidates: {
        Args: { p_from: string; p_secret: string; p_to: string }
        Returns: Json
      }
      delivery_expiry_claim: {
        Args: { p_claim: boolean; p_delivery: string; p_secret: string }
        Returns: boolean
      }
      get_invite: { Args: { p_token: string }; Returns: Json }
      org_members: {
        Args: { p_org: string }
        Returns: {
          created_at: string
          email: string
          name: string | null
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }[]
      }
      org_seats: { Args: { p_org: string }; Returns: number }
      push_forget: { Args: { p_endpoint: string; p_secret: string }; Returns: undefined }
      push_targets: {
        Args: { p_key: string; p_kind: string; p_secret: string }
        Returns: Json
      }
      remove_member: { Args: { p_org: string; p_user: string }; Returns: undefined }
      revoke_invite: { Args: { p_token: string }; Returns: undefined }
      add_review_comment: {
        Args: {
          p_author: string
          p_body: string
          p_timecode: number
          p_token: string
          p_version_id: string
        }
        Returns: undefined
      }
      admin_orgs: {
        Args: never
        Returns: {
          created_at: string
          current_period_end: string
          cycle: Database["public"]["Enums"]["billing_cycle"]
          id: string
          name: string
          owner_email: string
          people: number
          plan: string
          projects: number
          status: Database["public"]["Enums"]["subscription_status"]
          trial_ends_at: string
        }[]
      }
      admin_reset_subscription: { Args: { p_org: string }; Returns: undefined }
      admin_users: {
        Args: never
        Returns: {
          created_at: string
          email: string
          id: string
          last_sign_in_at: string
          orgs: string
          provider: string
        }[]
      }
      approve_deliverable: {
        Args: { p_name: string; p_token: string }
        Returns: undefined
      }
      approve_quote: {
        Args: { p_name: string; p_token: string }
        Returns: undefined
      }
      asaas_webhook: {
        Args: {
          p_event: string
          p_org: string
          p_payment_id: string
          p_token: string
        }
        Returns: undefined
      }
      billing_reminder_candidates: {
        Args: { p_from: string; p_secret: string; p_to: string }
        Returns: Json
      }
      billing_reminder_claim: {
        Args: { p_secret: string; p_stage: string; p_to: string; p_transaction: string }
        Returns: boolean
      }
      billing_reminder_done: {
        Args: { p_error?: string; p_secret: string; p_stage: string; p_transaction: string }
        Returns: undefined
      }
      choose_plan: {
        Args: {
          p_cycle: Database["public"]["Enums"]["billing_cycle"]
          p_plan: string
          p_secret: string
        }
        Returns: undefined
      }
      create_organization: { Args: { org_name: string }; Returns: string }
      get_briefing: { Args: { p_token: string }; Returns: Json }
      get_calendar: { Args: { p_token: string }; Returns: Json }
      get_contract: { Args: { p_token: string }; Returns: Json }
      get_delivery: { Args: { p_token: string }; Returns: Json }
      get_portfolio: { Args: { p_slug: string }; Returns: Json }
      get_quote: { Args: { p_token: string }; Returns: Json }
      get_review: { Args: { p_token: string }; Returns: Json }
      is_admin: { Args: { org: string }; Returns: boolean }
      is_member: { Args: { org: string }; Returns: boolean }
      is_platform_admin: { Args: never; Returns: boolean }
      join_waitlist: {
        Args: { p_company: string; p_email: string; p_name: string }
        Returns: undefined
      }
      link_asaas_subscription: {
        Args: { p_customer: string; p_pay_url: string; p_secret: string; p_subscription: string }
        Returns: undefined
      }
      list_waitlist: {
        Args: never
        Returns: {
          company: string | null
          created_at: string
          email: string
          id: string
          name: string
        }[]
        SetofOptions: {
          from: "*"
          to: "waitlist"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      org_is_founder: { Args: { p_org: string }; Returns: boolean }
      platform_asaas_token: { Args: never; Returns: string }
      platform_asaas_webhook: {
        Args: {
          p_due: string
          p_event: string
          p_org: string
          p_pay_url: string
          p_subscription: string
          p_token: string
        }
        Returns: undefined
      }
      public_plans: {
        Args: never
        Returns: {
          id: string
          name: string
          price_month_cents: number
          price_year_cents: number
          seats: number
        }[]
      }
      quote_total: { Args: { p_quote: string }; Returns: number }
      sign_contract: {
        Args: { p_document: string; p_name: string; p_token: string }
        Returns: undefined
      }
      submit_briefing: {
        Args: { p_answers: Json; p_token: string }
        Returns: undefined
      }
      submit_lead: {
        Args: {
          p_email: string
          p_message: string
          p_name: string
          p_phone: string
          p_slug: string
        }
        Returns: undefined
      }
    }
    Enums: {
      billing_cycle: "mensal" | "anual"
      cost_category:
        | "equipe"
        | "equipamento"
        | "deslocamento"
        | "trilha"
        | "locacao"
        | "outro"
      member_role: "owner" | "admin" | "member"
      payment_plan: "avista" | "50_50" | "30_70" | "3x"
      project_kind: "video" | "foto" | "video_foto"
      project_stage:
        | "orcamento"
        | "pre_producao"
        | "captacao"
        | "edicao"
        | "revisao"
        | "entrega"
        | "pago"
        | "cancelado"
      quote_status: "rascunho" | "enviado" | "aprovado" | "recusado"
      subscription_status: "teste" | "ativa" | "atrasada" | "cancelada"
      transaction_kind: "receita" | "despesa"
      transaction_status: "pendente" | "pago" | "atrasado" | "cancelado"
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
      billing_cycle: ["mensal", "anual"],
      cost_category: [
        "equipe",
        "equipamento",
        "deslocamento",
        "trilha",
        "locacao",
        "outro",
      ],
      member_role: ["owner", "admin", "member"],
      payment_plan: ["avista", "50_50", "30_70", "3x"],
      project_kind: ["video", "foto", "video_foto"],
      project_stage: [
        "orcamento",
        "pre_producao",
        "captacao",
        "edicao",
        "revisao",
        "entrega",
        "pago",
        "cancelado",
      ],
      quote_status: ["rascunho", "enviado", "aprovado", "recusado"],
      subscription_status: ["teste", "ativa", "atrasada", "cancelada"],
      transaction_kind: ["receita", "despesa"],
      transaction_status: ["pendente", "pago", "atrasado", "cancelado"],
    },
  },
} as const
