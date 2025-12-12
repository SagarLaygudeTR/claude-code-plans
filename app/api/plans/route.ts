import { NextResponse } from "next/server";
import { listPlans } from "@/lib/plans";

export async function GET() {
  try {
    const plans = await listPlans();
    return NextResponse.json(plans);
  } catch {
    return NextResponse.json(
      { error: "Failed to list plans" },
      { status: 500 }
    );
  }
}
