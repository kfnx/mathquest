import { NextResponse } from "next/server";
import { openApiSpec } from "@/lib/openapi";

export const dynamic = "force-dynamic";

// GET /api/openapi.json - Serve OpenAPI specification
export async function GET() {
  return NextResponse.json(openApiSpec);
}
