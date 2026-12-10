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
      admin_settings: {
        Row: {
          created_at: string | null
          id: string
          key: string
          updated_at: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          key: string
          updated_at?: string | null
          value: NonNullable<Json>
        }
        Update: {
          created_at?: string | null
          id?: string
          key?: string
          updated_at?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      agent_availability: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          is_available: boolean
          last_seen_at: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          is_available?: boolean
          last_seen_at?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          is_available?: boolean
          last_seen_at?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_availability_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: true
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_clients: {
        Row: {
          agent_id: string
          created_at: string | null
          email: string
          id: string
          name: string
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string | null
          email: string
          id?: string
          name: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          agent_id?: string
          created_at?: string | null
          email?: string
          id?: string
          name?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_clients_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_commissions: {
        Row: {
          agent_id: string
          base_fare: number
          booking_id: string
          commission_amount: number
          commission_rate: number
          created_at: string | null
          currency: string | null
          id: string
          paid_at: string | null
          payout_status: string | null
          stripe_transfer_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          base_fare: number
          booking_id: string
          commission_amount: number
          commission_rate: number
          created_at?: string | null
          currency?: string | null
          id?: string
          paid_at?: string | null
          payout_status?: string | null
          stripe_transfer_id?: string | null
        }
        Update: {
          agent_id?: string
          base_fare?: number
          booking_id?: string
          commission_amount?: number
          commission_rate?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          paid_at?: string | null
          payout_status?: string | null
          stripe_transfer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_commissions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_commissions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_feedback: {
        Row: {
          agent_id: string
          created_at: string | null
          id: string
          message: string
          status: string | null
          subject: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string | null
          id?: string
          message: string
          status?: string | null
          subject: string
          updated_at?: string | null
        }
        Update: {
          agent_id?: string
          created_at?: string | null
          id?: string
          message?: string
          status?: string | null
          subject?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_feedback_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_profiles: {
        Row: {
          agent_code: string
          commission_rate: number | null
          company_name: string | null
          contact_person: string | null
          created_at: string | null
          gst_number: string | null
          id: string
          is_verified: boolean | null
          phone: string | null
          status: string | null
          stripe_connect_account_id: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_code: string
          commission_rate?: number | null
          company_name?: string | null
          contact_person?: string | null
          created_at?: string | null
          gst_number?: string | null
          id?: string
          is_verified?: boolean | null
          phone?: string | null
          status?: string | null
          stripe_connect_account_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          agent_code?: string
          commission_rate?: number | null
          company_name?: string | null
          contact_person?: string | null
          created_at?: string | null
          gst_number?: string | null
          id?: string
          is_verified?: boolean | null
          phone?: string | null
          status?: string | null
          stripe_connect_account_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      agent_wallet: {
        Row: {
          agent_id: string
          balance: number | null
          created_at: string | null
          currency: string | null
          id: string
          last_topup_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          last_topup_at?: string | null
          updated_at?: string | null
        }
        Update: {
          agent_id?: string
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          last_topup_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_wallet_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: true
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          agent_id: string | null
          amadeus_order_id: string | null
          amadeus_pnr: string | null
          amount: number
          booking_details: NonNullable<Json>
          booking_type: Database["public"]["Enums"]["booking_type"]
          confirmed_at: string | null
          contact_email: string
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          currency: string
          duffel_attempt_id: string | null
          duffel_booking_reference: string | null
          duffel_offer_id: string | null
          duffel_order_id: string | null
          fare_validated_at: string | null
          hold_expiry: string | null
          id: string
          live_mode: boolean | null
          payment_method: string | null
          payment_provider: string | null
          payment_reference: string | null
          payment_status: string | null
          refund_amount: number | null
          refund_reason: string | null
          refund_status: string | null
          status: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          ticket_issued_at: string | null
          transaction_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          amadeus_order_id?: string | null
          amadeus_pnr?: string | null
          amount: number
          booking_details: NonNullable<Json>
          booking_type: Database["public"]["Enums"]["booking_type"]
          confirmed_at?: string | null
          contact_email: string
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          currency?: string
          duffel_attempt_id?: string | null
          duffel_booking_reference?: string | null
          duffel_offer_id?: string | null
          duffel_order_id?: string | null
          fare_validated_at?: string | null
          hold_expiry?: string | null
          id?: string
          live_mode?: boolean | null
          payment_method?: string | null
          payment_provider?: string | null
          payment_reference?: string | null
          payment_status?: string | null
          refund_amount?: number | null
          refund_reason?: string | null
          refund_status?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          ticket_issued_at?: string | null
          transaction_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          agent_id?: string | null
          amadeus_order_id?: string | null
          amadeus_pnr?: string | null
          amount?: number
          booking_details?: NonNullable<Json>
          booking_type?: Database["public"]["Enums"]["booking_type"]
          confirmed_at?: string | null
          contact_email?: string
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          currency?: string
          duffel_attempt_id?: string | null
          duffel_booking_reference?: string | null
          duffel_offer_id?: string | null
          duffel_order_id?: string | null
          fare_validated_at?: string | null
          hold_expiry?: string | null
          id?: string
          live_mode?: boolean | null
          payment_method?: string | null
          payment_provider?: string | null
          payment_reference?: string | null
          payment_status?: string | null
          refund_amount?: number | null
          refund_reason?: string | null
          refund_status?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          ticket_issued_at?: string | null
          transaction_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_conversations: {
        Row: {
          agent_id: string | null
          closed_at: string | null
          created_at: string
          id: string
          last_message_at: string | null
          status: string
          subject: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          closed_at?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          agent_id?: string | null
          closed_at?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_conversations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean
          message: string
          sender_id: string
          sender_type: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          sender_id: string
          sender_type?: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          sender_id?: string
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      deals: {
        Row: {
          airline: string
          airline_code: string | null
          bookings_count: number | null
          class: string
          clicks_count: number | null
          created_at: string | null
          currency: string | null
          date_from: string
          date_to: string
          description: string | null
          dest_city: string
          dest_code: string
          featured: boolean | null
          id: string
          images: Json | null
          notes: string | null
          origin_city: string
          origin_code: string
          original_price_usd: number
          price_usd: number
          published: boolean | null
          short_description: string | null
          slug: string
          source: string | null
          tags: Json | null
          title: string
          updated_at: string | null
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          airline: string
          airline_code?: string | null
          bookings_count?: number | null
          class?: string
          clicks_count?: number | null
          created_at?: string | null
          currency?: string | null
          date_from: string
          date_to: string
          description?: string | null
          dest_city: string
          dest_code: string
          featured?: boolean | null
          id?: string
          images?: Json | null
          notes?: string | null
          origin_city: string
          origin_code: string
          original_price_usd: number
          price_usd: number
          published?: boolean | null
          short_description?: string | null
          slug: string
          source?: string | null
          tags?: Json | null
          title: string
          updated_at?: string | null
          views_count?: number | null
        }
        Update: {
          airline?: string
          airline_code?: string | null
          bookings_count?: number | null
          class?: string
          clicks_count?: number | null
          created_at?: string | null
          currency?: string | null
          date_from?: string
          date_to?: string
          description?: string | null
          dest_city?: string
          dest_code?: string
          featured?: boolean | null
          id?: string
          images?: Json | null
          notes?: string | null
          origin_city?: string
          origin_code?: string
          original_price_usd?: number
          price_usd?: number
          published?: boolean | null
          short_description?: string | null
          slug?: string
          source?: string | null
          tags?: Json | null
          title?: string
          updated_at?: string | null
          views_count?: number | null
        }
        Relationships: []
      }
      duffel_deals_snapshot: {
        Row: {
          deals: NonNullable<Json>
          fetched_at: string
          id: string
          routes_with_offers: number
        }
        ComputedFields: never
        Insert: {
          deals: NonNullable<Json>
          fetched_at?: string
          id: string
          routes_with_offers?: number
        }
        Update: {
          deals?: NonNullable<Json>
          fetched_at?: string
          id?: string
          routes_with_offers?: number
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      fx_rates_cache: {
        Row: {
          currency: string
          rate: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          currency: string
          rate: number
          updated_at?: string
        }
        Update: {
          currency?: string
          rate?: number
          updated_at?: string
        }
        Relationships: []
      }
      fx_smart_save_logs: {
        Row: {
          booking_id: string | null
          created_at: string
          id: string
          original_amount: number
          original_currency: string
          product_type: string
          recommended_amount: number
          recommended_currency: string
          savings_usd: number
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          id?: string
          original_amount: number
          original_currency: string
          product_type: string
          recommended_amount: number
          recommended_currency: string
          savings_usd?: number
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          id?: string
          original_amount?: number
          original_currency?: string
          product_type?: string
          recommended_amount?: number
          recommended_currency?: string
          savings_usd?: number
        }
        Relationships: [
          {
            foreignKeyName: "fx_smart_save_logs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_codes: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          email: string
          expires_at: string
          id: string
          purpose: string
          user_id: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          purpose: string
          user_id?: string | null
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          purpose?: string
          user_id?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          country_code: string | null
          created_at: string | null
          email: string | null
          id: string
          is_email_verified: boolean
          is_phone_verified: boolean
          last_login: string | null
          last_otp_sent_at: string | null
          login_method: string | null
          marketing_sms_opt_in: boolean
          marketing_sms_opt_in_at: string | null
          name: string | null
          phone_number: string | null
          profile_image: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string | null
          email?: string | null
          id: string
          is_email_verified?: boolean
          is_phone_verified?: boolean
          last_login?: string | null
          last_otp_sent_at?: string | null
          login_method?: string | null
          marketing_sms_opt_in?: boolean
          marketing_sms_opt_in_at?: string | null
          name?: string | null
          phone_number?: string | null
          profile_image?: string | null
          updated_at?: string | null
        }
        Update: {
          country_code?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_email_verified?: boolean
          is_phone_verified?: boolean
          last_login?: string | null
          last_otp_sent_at?: string | null
          login_method?: string | null
          marketing_sms_opt_in?: boolean
          marketing_sms_opt_in_at?: string | null
          name?: string | null
          phone_number?: string | null
          profile_image?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          booking_id: string
          comment: string | null
          created_at: string
          id: string
          rating: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
          updated_at?: string
          user_id: string
        }
        Update: {
          booking_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_trips: {
        Row: {
          country: string | null
          created_at: string
          days: number
          destination: string
          estimated_budget_usd: number | null
          id: string
          itinerary: NonNullable<Json>
          map_locations: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          days: number
          destination: string
          estimated_budget_usd?: number | null
          id?: string
          itinerary: NonNullable<Json>
          map_locations?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          country?: string | null
          created_at?: string
          days?: number
          destination?: string
          estimated_budget_usd?: number | null
          id?: string
          itinerary?: NonNullable<Json>
          map_locations?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      site_review_helpful: {
        Row: {
          created_at: string
          id: string
          review_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          review_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          review_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_review_helpful_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "site_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      site_reviews: {
        Row: {
          body: string
          booking_reference: string | null
          booking_type: string | null
          category: string
          country: string | null
          created_at: string
          demo: boolean
          display_name: string
          helpful_count: number
          id: string
          is_deleted: boolean
          is_featured: boolean
          moderated_at: string | null
          moderated_by: string | null
          moderation_status: string
          rating: number
          reviewer_name: string | null
          source: string
          title: string | null
          travel_route: string | null
          updated_at: string
          user_id: string | null
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          body: string
          booking_reference?: string | null
          booking_type?: string | null
          category?: string
          country?: string | null
          created_at?: string
          demo?: boolean
          display_name: string
          helpful_count?: number
          id?: string
          is_deleted?: boolean
          is_featured?: boolean
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_status?: string
          rating: number
          reviewer_name?: string | null
          source?: string
          title?: string | null
          travel_route?: string | null
          updated_at?: string
          user_id?: string | null
          verification_status?: string
        }
        Update: {
          body?: string
          booking_reference?: string | null
          booking_type?: string | null
          category?: string
          country?: string | null
          created_at?: string
          demo?: boolean
          display_name?: string
          helpful_count?: number
          id?: string
          is_deleted?: boolean
          is_featured?: boolean
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_status?: string
          rating?: number
          reviewer_name?: string | null
          source?: string
          title?: string | null
          travel_route?: string | null
          updated_at?: string
          user_id?: string | null
          verification_status?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          agent_id: string
          amount: number
          balance_after: number | null
          booking_id: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          id: string
          stripe_payment_intent_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          amount: number
          balance_after?: number | null
          booking_id?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          stripe_payment_intent_id?: string | null
          type: string
        }
        Update: {
          agent_id?: string
          amount?: number
          balance_after?: number | null
          booking_id?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          stripe_payment_intent_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_events: {
        Row: {
          created_at: string | null
          event_id: string
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed: boolean | null
          processed_at: string | null
          provider: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_id: string
          event_type: string
          id?: string
          payload: NonNullable<Json>
          processed?: boolean | null
          processed_at?: string | null
          provider: string
        }
        Update: {
          created_at?: string | null
          event_id?: string
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed?: boolean | null
          processed_at?: string | null
          provider?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user" | "agent"
      booking_status: "pending_payment" | "confirmed" | "cancelled" | "refunded"
      booking_type: "flight" | "hotel" | "car"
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
  public: {
    Enums: {
      app_role: ["admin", "user", "agent"],
      booking_status: ["pending_payment", "confirmed", "cancelled", "refunded"],
      booking_type: ["flight", "hotel", "car"],
    },
  },
} as const
