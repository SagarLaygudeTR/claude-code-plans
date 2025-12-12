import { NextRequest, NextResponse } from "next/server";
import { readPlan, getPlansDirectory, isValidPlanPath } from "@/lib/plans";
import { join } from "path";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const path = searchParams.get("path");
  const filename = searchParams.get("filename");

  if (!path && !filename) {
    return NextResponse.json(
      { error: "Missing path or filename parameter" },
      { status: 400 }
    );
  }

  try {
    // If filename is provided, construct the path
    const fullPath = path || join(getPlansDirectory(), filename!);

    // Security: Validate path is within allowed directory
    const isValid = await isValidPlanPath(fullPath);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid path: must be a .md file within ~/.claude/" },
        { status: 403 }
      );
    }

    const plan = await readPlan(fullPath);

    if (!plan) {
      return NextResponse.json(
        { error: "Plan not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(plan);
  } catch {
    return NextResponse.json(
      { error: "Failed to read plan" },
      { status: 500 }
    );
  }
}
