import { serveImage } from "@/lib/media";

/* Showcase screenshots (the original address; /media/[id] serves the same images). Rules in src/lib/media.ts. */
export async function GET(_req: Request, ctx: RouteContext<"/showcase/media/[id]">) {
  const { id } = await ctx.params;
  return serveImage(id);
}
