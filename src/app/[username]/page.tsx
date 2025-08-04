import { createClient } from "@supabase/supabase-js";
import Image from "next/image";
import QRCode from "qrcode.react";
import { Metadata } from "next";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function generateMetadata({ params }: { params: { username: string } }): Promise<Metadata> {
  const { data } = await supabase
    .from("profiles")
    .select("full_name, description")
    .eq("username", params.username)
    .single();
  return {
    title: data?.full_name ?? "Profile | QuickPage",
    description: data?.description ?? "Personal business profile"
  };
}

export default async function UserPage({ params }: { params: { username: string } }) {
  const { username } = params;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();
  if (!profile) return <div className="p-4">Profile not found.</div>;

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("user_id", profile.id);

  const pageUrl = `${process.env.NEXT_PUBLIC_BASE_URL ?? "https://yourdomain.com"}/${username}`;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-4">
      {profile.avatar_url && (
        <Image src={profile.avatar_url} alt={profile.full_name} width={120} height={120} className="rounded-full" />
      )}
      <h1 className="text-3xl font-bold">{profile.full_name}</h1>
      <p className="text-center text-muted-foreground">{profile.description}</p>
      <div className="flex gap-4">
        {profile.whatsapp && (
          <a href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noreferrer" className="text-xl">
            WA
          </a>
        )}
        {profile.telegram && (
          <a href={`https://t.me/${profile.telegram}`} target="_blank" rel="noreferrer" className="text-xl">
            TG
          </a>
        )}
        {profile.email && <a href={`mailto:${profile.email}`} className="text-xl">Email</a>}
      </div>
      <div className="flex gap-4">
        {profile.instagram && (
          <a href={`https://instagram.com/${profile.instagram}`} target="_blank" rel="noreferrer">
            IG
          </a>
        )}
        {profile.linkedin && (
          <a href={`https://linkedin.com/in/${profile.linkedin}`} target="_blank" rel="noreferrer">
            IN
          </a>
        )}
        {profile.twitter && (
          <a href={`https://twitter.com/${profile.twitter}`} target="_blank" rel="noreferrer">
            X
          </a>
        )}
      </div>
      <div className="grid w-full gap-4">
        {products?.map((product) => (
          <a
            key={product.id}
            href={product.redirect_url}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border p-4 shadow-sm"
          >
            {product.image_url && (
              <Image src={product.image_url} alt={product.name} width={400} height={200} className="w-full rounded-md object-cover" />
            )}
            <h3 className="mt-2 text-lg font-semibold">{product.name}</h3>
          </a>
        ))}
      </div>
      <div className="mt-6 flex flex-col items-center gap-2">
        <QRCode value={pageUrl} size={160} />
        <a href={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(pageUrl)}`} className="text-sm underline">
          Download QR
        </a>
      </div>
    </div>
  );
}