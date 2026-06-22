type VendusResult = { status: number; data: unknown };

function config() {
  const base = process.env.VENDUS_BASE || "https://www.vendus.co.ao/ws/v1.1";
  const apiKey = process.env.VENDUS_API_KEY || "";
  const registerId = process.env.VENDUS_REGISTER_ID || null;
  const documentType = process.env.VENDUS_DOCUMENT_TYPE || "FR";
  const allowOrigin = process.env.VENDUS_ALLOW_ORIGIN || "https://www.padel4um.ao";
  return { base, apiKey, registerId, documentType, allowOrigin };
}

export function vendusConfigured() {
  return Boolean(config().apiKey);
}

export async function vendusRequest(method: "GET" | "POST", endpoint: string, body?: unknown): Promise<VendusResult> {
  const cfg = config();
  const url = `${cfg.base.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;
  const auth = Buffer.from(`${cfg.apiKey}:`).toString("base64");

  try {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(25000),
    });
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  } catch (err) {
    return { status: 502, data: { error: "fetch_failed", detail: err instanceof Error ? err.message : String(err) } };
  }
}

export function vendusCfg() {
  return config();
}
