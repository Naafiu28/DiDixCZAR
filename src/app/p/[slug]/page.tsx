import type { Metadata } from "next";
import { ProductView } from "@/components/product-view";
import { shot } from "@/lib/asset";
import { SEED } from "@/lib/seed";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => SEED.products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = SEED.products.find((p) => p.slug === slug)!;
  return { title: product.name, description: product.description, openGraph: { title: product.name, description: product.description, images: [shot(product.id, "front")] } };
}

export default async function Page({ params }: Props) {
  return <ProductView slug={(await params).slug} />;
}
