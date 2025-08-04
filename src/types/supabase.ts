/*
  Replace with generated types from your Supabase project.
  You can run `npx supabase gen types typescript --project-id "<id>" > src/types/supabase.ts`
*/
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          full_name: string | null;
          avatar_url: string | null;
          description: string | null;
          services: string | null;
          whatsapp: string | null;
          telegram: string | null;
          email: string | null;
          instagram: string | null;
          linkedin: string | null;
          twitter: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      products: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          image_url: string | null;
          redirect_url: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["products"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["products"]["Row"]>;
      };
      payments: {
        Row: {
          id: string;
          user_id: string;
          plan: "monthly" | "yearly";
          status: "pending" | "success" | "failed";
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["payments"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["payments"]["Row"]>;
      };
    };
  };
};