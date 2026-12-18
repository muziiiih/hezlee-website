import { notFound } from "next/navigation";
import { getAllProducts, getProductBySlug } from "@/lib/catalog-store";
import ProductDetailView from "@/components/ProductDetailView";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const all = await getAllProducts(false);
  const related = all.filter((p) => p.slug !== product.slug).slice(0, 3);

  return <ProductDetailView product={product} related={related} />;
}
