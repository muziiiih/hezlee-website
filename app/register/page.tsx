import HezleeAuthPage from "@/components/HezleeAuthPage";
import { getSitePhotos } from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const photos = await getSitePhotos();
  return <HezleeAuthPage defaultMode="register" portraitUrl={photos.loginPortrait} />;
}
