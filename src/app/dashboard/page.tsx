"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Dashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace("/auth");
        return;
      }
      supabase
        .from("profiles")
        .select("username")
        .eq("id", data.user.id)
        .single()
        .then(({ data: profile }) => {
          setUsername(profile?.username ?? null);
          setLoading(false);
        });
    });
  }, [router]);

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h2 className="mb-4 text-2xl font-bold">Dashboard</h2>
      {username && (
        <p className="mb-4">
          Your page: <a href={`/${username}`} className="underline">quickpage.com/{username}</a>
        </p>
      )}
      <Button onClick={() => router.push("/onboarding")}>Edit Details</Button>
    </div>
  );
}