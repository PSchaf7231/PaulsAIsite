import { readBody, identity, routeError, RequestError } from "@/server/pax/security";
import { withSession } from "@/server/pax/store";
import { publicPaxState } from "@/lib/pax";

export const runtime = "nodejs";

// Starts a fresh conversation on this phone. What Madison has learned (likes and the
// places she recommended) stays, so "where was that place?" still works afterwards.
export async function POST(req: Request) {
  try {
    await readBody(req);
    const id = await identity();
    if (!id) throw new RequestError("There is no conversation to clear yet.");
    const { state } = await withSession(id, (state) => {
      state.messages = [];
      state.actions = state.actions.filter((a) => a.status !== "pending");
    });
    return Response.json({ session: publicPaxState(state) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return routeError(error);
  }
}
