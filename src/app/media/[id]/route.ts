import { serveImage } from "@/lib/media";

/* Images stored in MongoDB (note images and showcase screenshots). Access rules live in src/lib/media.ts. */
export async function GET(_req: Request, ctx: RouteContext<"/media/[id]">) {
  const { id } = await ctx.params;
  return serveImage(id);
}
