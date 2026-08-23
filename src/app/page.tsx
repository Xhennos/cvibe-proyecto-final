import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";
import { getOfertaBySlug } from "@/lib/data";
import { formatOferta } from "@/lib/ofertas";
import { orgJsonLd, websiteJsonLd, faqJsonLd, siteFaqItems } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
  },
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ oferta?: string; purchased?: string; product?: string; canceled?: string }>;
}) {
  const { oferta, purchased, product, canceled } = await searchParams;
  const ofertaData = oferta ? getOfertaBySlug(oferta) : undefined;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(siteFaqItems)) }}
      />
      <HomeClient
        initialJobText={ofertaData ? formatOferta(ofertaData) : ""}
        purchased={purchased === "1"}
        product={product || "basic"}
        canceled={canceled === "1"}
      />
    </>
  );
}
