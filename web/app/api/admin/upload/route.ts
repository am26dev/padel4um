import { NextResponse } from "next/server";
import crypto from "crypto";
import { isAdmin } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
const BUCKET = "padel4um-product-images";

/** Recebe uma imagem (multipart) e associa-a a um produto. */
export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const reference = String(form?.get("reference") || "");
  if (!(file instanceof File) || !reference) {
    return NextResponse.json({ error: "payload", msg: "Ficheiro ou referência em falta." }, { status: 400 });
  }

  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${reference}/${crypto.randomUUID()}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const sb = supabaseAdmin();
  const up = await sb.storage.from(BUCKET).upload(path, bytes, { contentType: file.type || "image/jpeg", upsert: false });
  if (up.error) return NextResponse.json({ error: "storage", detail: up.error.message }, { status: 502 });

  const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(path);
  const url = pub.publicUrl;

  // posição = nº de imagens já existentes
  const { count } = await sb.from("product_image").select("*", { count: "exact", head: true }).eq("vendus_reference", reference);
  const ins = await sb.from("product_image").insert({ vendus_reference: reference, url, position: count ?? 0 });
  if (ins.error) return NextResponse.json({ error: "supabase", detail: ins.error.message }, { status: 502 });

  return NextResponse.json({ ok: true, url });
}

/** Remove uma imagem pela URL. */
export async function DELETE(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { url } = (await request.json().catch(() => ({}))) as { url?: string };
  if (!url) return NextResponse.json({ error: "payload" }, { status: 400 });

  const sb = supabaseAdmin();
  const marker = `/${BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx >= 0) {
    const path = url.slice(idx + marker.length);
    await sb.storage.from(BUCKET).remove([path]);
  }
  await sb.from("product_image").delete().eq("url", url);
  return NextResponse.json({ ok: true });
}
