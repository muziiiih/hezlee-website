import { NextResponse } from "next/server";
import { getUnifiedUser } from "@/lib/auth-server";

export async function GET() {
  const user = await getUnifiedUser();
  return NextResponse.json({ user });
}
