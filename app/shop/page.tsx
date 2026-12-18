import ShopCatalog from "@/components/ShopCatalog";
import { getAllProducts } from "@/lib/catalog-store";

export const dynamic = "force-dynamic";

export default async function Shop() {
  const products = await getAllProducts(false);
  return <ShopCatalog initialProducts={products} />;
}
