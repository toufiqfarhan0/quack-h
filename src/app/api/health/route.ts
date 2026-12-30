import { getCacheStats } from "@/lib/cache";
import { GROQ_MODELS } from "@/lib/groq";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const produckConfigured = Boolean(process.env.PRODUCK_API_KEY?.trim());
  const groqConfigured = Boolean(process.env.GROQ_API_KEY?.trim());
  const cache = getCacheStats();

  return Response.json({
    ok: produckConfigured && groqConfigured,
    service: "veritascut",
    mcpEndpoint: "https://agentic.tryproduck.com/mcp",
    produckConfigured,
    groqConfigured,
    groqModels: GROQ_MODELS,
    cache,
    timestamp: new Date().toISOString(),
  });
}
