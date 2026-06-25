import { NextResponse } from "next/server";
import crypto from "crypto";
import { requireRole } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
const BUCKET = "padel4um-product-images";
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXT = ["jpg", "jpeg", "png", "webp"];

/** Recebe uma imagem (multipart) e associa-a a um produto. */
export async function POST(request: Request) {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const rawRef = form?.get("reference");
  const reference = String(rawRef || "").trim();

  if (!(file instanceof File) || !reference) {
    return NextResponse.json({ error: "payload", msg: "Ficheiro ou referência em falta." }, { status: 400 });
  }

  // Validar formato da referência (path traversal prevention)
  if (!/^[A-Za-z0-9_-]+$/i.test(reference)) {
    return NextResponse.json({ error: "Referência inválida." }, { status: 400 });
  }

  // Validar tamanho
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Ficheiro demasiado grande. Máximo 5 MB." }, { status: 400 });
  }

  // Validar MIME type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Formato não permitido. Usa JPEG, PNG ou WEBP." }, { status: 400 });
  }

  // Validar extensão
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!ALLOWED_EXT.includes(ext)) {
    return NextResponse.json({ error: "Extensão não permitida." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());

  // Validar magic bytes (independente do Content-Type ou extensão declarados pelo cliente)
  const MAGIC: Record<string, number[][]> = {
    "image/jpeg": [[0xFF, 0xD8, 0xFF]],
    "image/png":  [[0x89, 0x50, 0x4E, 0x47]],
    "image/webp": [[0x52, 0x49, 0x46, 0x46]], // RIFF....WEBP
  };
  const sig = MAGIC[file.type];
  const validMagic = sig?.some((magic) => magic.every((b, i) => bytes[i] === b));
  if (!validMagic) {
    return NextResponse.json({ error: "Conteúdo do ficheiro não corresponde ao formato declarado." }, { status: 400 });
  }

  // Para WEBP confirmar sub-tipo "WEBP" nos bytes 8-11
  if (file.type === "image/webp" && bytes.slice(8, 12).toString("ascii") !== "WEBP") {
    return NextResponse.json({ error: "Ficheiro WEBP inválido." }, { status: 400 });
  }

  const path = `${reference}/${crypto.randomUUID()}.${ext}`;

  const sb = supabaseAdmin();
  const up = await sb.storage.from(BUCKET).upload(path, bytes, { contentType: file.type, upsert: false });
  if (up.error) return NextResponse.json({ error: "storage_error" }, { status: 502 });

  const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(path);
  const url = pub.publicUrl;

  // posição = nº de imagens já existentes
  const { count } = await sb.from("product_image").select("*", { count: "exact", head: true }).eq("vendus_reference", reference);
  const ins = await sb.from("product_image").insert({ vendus_reference: reference, url, position: count ?? 0 });
  if (ins.error) return NextResponse.json({ error: "db_error" }, { status: 502 });

  return NextResponse.json({ ok: true, url });
}

/** Remove uma imagem pela URL. */
export async function DELETE(request: Request) {
  if (!(await requireRole("admin", "vendedor"))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { url } = (await request.json().catch(() => ({}))) as { url?: string };
  if (!url || typeof url !== "string") return NextResponse.json({ error: "payload" }, { status: 400 });

  // Validar que a URL é HTTPS do nosso bucket
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return NextResponse.json({ error: "URL inválida." }, { status: 400 });
  }

  const sb = supabaseAdmin();
  const marker = `/${BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx >= 0) {
    const path = url.slice(idx + marker.length);
    // Validar path não tem subida de diretório
    if (path.includes("..")) {
      return NextResponse.json({ error: "invalid path" }, { status: 400 });
    }
    await sb.storage.from(BUCKET).remove([path]);
  }
  await sb.from("product_image").delete().eq("url", url);
  return NextResponse.json({ ok: true });
}
