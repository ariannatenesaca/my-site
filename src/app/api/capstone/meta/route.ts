import { NextResponse } from "next/server";

/**
 * Challenge 5 handshake. Declares the live capstone service and the
 * decision domain this site owns (inventory, from my-problem.json).
 */
export async function GET() {
  return NextResponse.json({
    service: "capstone",
    specVersion: "2",
    studentToken: process.env.SITE_TOKEN ?? "SITE_TOKEN-env-var-not-set",
    domain: "inventory",
  });
}
