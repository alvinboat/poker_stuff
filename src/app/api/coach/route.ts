import Anthropic from "@anthropic-ai/sdk";
import { COACH_RULES, describeFacts, parseCoachRequest } from "@/coach/prompt";

export const dynamic = "force-dynamic";

const hasKey = () => Boolean(process.env.ANTHROPIC_API_KEY);

let model: Promise<string> | null = null;
/** COACH_MODEL if set, otherwise the newest Opus-class model this key can use. */
function chooseModel(client: Anthropic): Promise<string> {
  if (process.env.COACH_MODEL) return Promise.resolve(process.env.COACH_MODEL);
  model ??= (async () => {
    const found: Anthropic.ModelInfo[] = [];
    for await (const m of client.models.list()) if (m.id.includes("opus")) found.push(m);
    found.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    if (!found.length) throw new Error("No suitable model is available to this API key. Set COACH_MODEL.");
    return found[0].id;
  })();
  // Try again next time if the lookup failed.
  model.catch(() => (model = null));
  return model;
}

/** Tells the app whether to show the coach at all. */
export function GET() {
  return Response.json({ enabled: hasKey() });
}

export async function POST(request: Request) {
  if (!hasKey()) return new Response("The coach isn't set up.", { status: 404 });
  // Only this app's own pages may spend the key.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new Response("Not allowed.", { status: 403 });
  const text = await request.text();
  if (text.length > 100_000) return new Response("That conversation is too long. Start a new one.", { status: 413 });
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    raw = null;
  }
  const body = parseCoachRequest(raw);
  if (!body) return new Response("The coach couldn't read that request.", { status: 400 });

  const client = new Anthropic();
  try {
    const stream = client.beta.messages.stream({
      model: await chooseModel(client),
      max_tokens: 16000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: COACH_RULES }, { type: "text", text: `Calculated facts:\n\n${describeFacts(body)}` }],
      messages: body.messages,
    }, { signal: request.signal });
    const events = stream[Symbol.asyncIterator]();
    // Wait for the first event so a bad key or a busy service gives a proper error status.
    let step = await events.next();
    const encoder = new TextEncoder();
    return new Response(new ReadableStream<Uint8Array>({
      async pull(controller) {
        try {
          while (!step.done) {
            const event = step.value;
            step = await events.next();
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              controller.enqueue(encoder.encode(event.delta.text));
              return;
            }
            if (event.type === "message_delta" && event.delta.stop_reason === "refusal") {
              controller.enqueue(encoder.encode("I can't help with that one. Try asking about the hand another way."));
              return;
            }
          }
          controller.close();
        } catch (e) {
          controller.error(e);
        }
      },
      cancel: () => stream.abort(),
    }), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return new Response("The API key was rejected. Check ANTHROPIC_API_KEY in .env.local.", { status: 502 });
    if (e instanceof Anthropic.RateLimitError) return new Response("The coach is busy. Try again in a minute.", { status: 503 });
    if (e instanceof Anthropic.APIConnectionError) return new Response("The coach can't be reached. Check your internet connection.", { status: 502 });
    console.error("Coach request failed", e);
    return new Response("The coach had a problem answering. Try again.", { status: 502 });
  }
}
