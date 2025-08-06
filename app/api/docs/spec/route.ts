import { NextResponse } from 'next/server';
import { openApiSpec } from '@/lib/openapi';

export const dynamic = 'force-dynamic';

// GET /api/docs/spec - Serve OpenAPI specification as JSON for frontend
export async function GET() {
  return NextResponse.json(openApiSpec);
} 