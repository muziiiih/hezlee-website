import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  getSitePhotos,
  updateAllSitePhotos,
  updateSitePhoto,
} from "@/lib/catalog-store";
import {
  DEFAULT_SITE_PHOTOS,
  type SitePhotoKey,
  type SitePhotosMap,
} from "@/lib/site-photos";

export const dynamic = "force-dynamic";

export async function GET() {
  const sitePhotos = await getSitePhotos();
  return NextResponse.json({ sitePhotos });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) {
    return NextResponse.json(
      { error },
      { status: error === "Unauthenticated" ? 401 : 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      key?: SitePhotoKey;
      url?: string;
      sitePhotos?: Partial<SitePhotosMap>;
    };

    if (body.sitePhotos) {
      const updated = await updateAllSitePhotos(body.sitePhotos);
      return NextResponse.json({ sitePhotos: updated });
    }

    if (body.key && body.key in DEFAULT_SITE_PHOTOS) {
      const updated = await updateSitePhoto(
        body.key,
        body.url || DEFAULT_SITE_PHOTOS[body.key]
      );
      return NextResponse.json({ sitePhotos: updated });
    }

    return NextResponse.json({ error: "Invalid photo key" }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Could not update website photo." },
      { status: 500 }
    );
  }
}
