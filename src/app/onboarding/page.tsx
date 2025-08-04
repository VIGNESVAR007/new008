"use client";
import { useForm, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { createClient } from "@supabase/supabase-js";
import { toast } from "react-toastify";
import { v4 as uuid } from "uuid";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Product = { name: string; image_url?: string; redirect_url: string };

type FormValues = {
  username: string;
  full_name: string;
  description: string;
  services: string;
  whatsapp?: string;
  telegram?: string;
  email: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  products: Product[];
};

export default function OnboardingPage() {
  const {
    register,
    handleSubmit,
    control,
    formState: { isSubmitting }
  } = useForm<FormValues>({
    defaultValues: {
      products: []
    }
  });

  const { fields, append, remove } = useFieldArray({ name: "products", control });

  const onSubmit = async (data: FormValues) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) {
      toast.error("You must be logged in.");
      return;
    }
    try {
      // upsert profile
      await supabase.from("profiles").upsert({
        id: user.id,
        username: data.username,
        full_name: data.full_name,
        description: data.description,
        services: data.services,
        whatsapp: data.whatsapp,
        telegram: data.telegram,
        email: data.email,
        instagram: data.instagram,
        linkedin: data.linkedin,
        twitter: data.twitter
      });
      // insert products
      for (const p of data.products) {
        await supabase.from("products").insert({
          id: uuid(),
          user_id: user.id,
          name: p.name,
          image_url: p.image_url,
          redirect_url: p.redirect_url
        });
      }
      toast.success("Profile created 🎉");
      window.location.href = `/${data.username}`;
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h2 className="mb-4 text-2xl font-bold">Onboarding</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <input placeholder="Custom username" {...register("username", { required: true })} className="input" />
          <input placeholder="Full / Brand name" {...register("full_name", { required: true })} className="input" />
          <input placeholder="Short description" {...register("description", { required: true })} className="input col-span-full" />
          <input placeholder="What do you do?" {...register("services", { required: true })} className="input col-span-full" />
        </div>
        <h3 className="text-lg font-semibold">Contact Details</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input placeholder="WhatsApp" {...register("whatsapp")} className="input" />
          <input placeholder="Telegram" {...register("telegram")} className="input" />
          <input placeholder="Email" type="email" {...register("email", { required: true })} className="input" />
        </div>
        <h3 className="text-lg font-semibold">Social Links</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input placeholder="Instagram" {...register("instagram")} className="input" />
          <input placeholder="LinkedIn" {...register("linkedin")} className="input" />
          <input placeholder="Twitter" {...register("twitter")} className="input" />
        </div>
        <h3 className="text-lg font-semibold">Affiliate Products</h3>
        {fields.map((field, index) => (
          <div key={field.id} className="flex gap-2">
            <input placeholder="Product name" className="input flex-1" {...register(`products.${index}.name` as const, { required: true })} />
            <input placeholder="Image URL" className="input flex-1" {...register(`products.${index}.image_url` as const)} />
            <input placeholder="Redirect URL" className="input flex-1" {...register(`products.${index}.redirect_url` as const, { required: true })} />
            <button type="button" onClick={() => remove(index)} className="text-red-500">Remove</button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => append({ name: "", redirect_url: "" })}>
          Add Product
        </Button>

        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Generating..." : "Generate My Site"}
        </Button>
      </form>
    </div>
  );
}