import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../../chatgpt-auth";
import { handleCommunity } from "../../../../lib/community/handler.mjs";

export const dynamic = "force-dynamic";

async function handle(request: Request) {
  return handleCommunity(request, {
    db: env.DB,
    user: await getChatGPTUser(),
    ownerEmail: env.OURVOICE_OWNER_EMAIL ?? "",
  });
}

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
