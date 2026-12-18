import HezleeAuthPage from "@/components/HezleeAuthPage";
import { getSitePhotos } from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const photos = await getSitePhotos();
  return <HezleeAuthPage defaultMode="signin" portraitUrl={photos.loginPortrait} />;
}
