import { NextResponse } from "next/server";
import { getAllProducts } from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getAllProducts(false);
  return NextResponse.json({ products });
}
