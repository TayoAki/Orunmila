import { local, generate } from "../inference";
export async function POST(req) {
  if (!local(req)) return new Response(null, { status: 403 });
  try {
    return Response.json({ text: await generate(await req.json()) });
  } catch (e) {
    return Response.json(
      {
        error:
          "Local draft unavailable. Start Ollama with llama3.2:3b and retry.",
      },
      { status: 503 },
    );
  }
}
