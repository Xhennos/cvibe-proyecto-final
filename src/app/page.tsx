import HomeClient from "@/components/HomeClient";
import { getOfertaBySlug } from "@/lib/data";
import { formatOferta } from "@/lib/ofertas";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ oferta?: string; purchased?: string; canceled?: string }>;
}) {
  const { oferta, purchased, canceled } = await searchParams;
  const ofertaData = oferta ? getOfertaBySlug(oferta) : undefined;
  return (
    <HomeClient
      initialJobText={ofertaData ? formatOferta(ofertaData) : ""}
      purchased={purchased === "1"}
      canceled={canceled === "1"}
    />
  );
}