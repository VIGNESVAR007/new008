"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-4 text-center">
      <h1 className="text-4xl font-bold md:text-6xl">
        Build your business page in <span className="text-primary">5 minutes</span>
      </h1>
      <p className="max-w-xl text-lg text-muted-foreground">
        QuickPage helps Indian freelancers, influencers, and small businesses create a
        beautiful one-page profile with affiliate links, contact info, and a QR
        code. No coding required.
      </p>
      <Link href="/auth">
        <Button size="lg">Create My Page</Button>
      </Link>
    </main>
  );
}