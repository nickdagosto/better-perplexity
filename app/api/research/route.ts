import { NextResponse } from "next/server";
import { runResearchSession } from "@/lib/agents";
import type { ResearchRequest } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ResearchRequest>;
    const query = typeof body.query === "string" ? body.query.trim() : "";

    if (!query) {
      return NextResponse.json(
        { error: "A research query is required." },
        { status: 400 },
      );
    }

    const session = await runResearchSession(query);

    return NextResponse.json(session);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected research pipeline error.";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 },
    );
  }
}
