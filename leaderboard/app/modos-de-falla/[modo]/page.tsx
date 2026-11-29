import { notFound } from "next/navigation";
import { modeMetadata, ModePage, modeStaticParams } from "../../_content/pages";
import { modeBySlug } from "../../_content/modes";

export const dynamicParams = false;

export function generateStaticParams() {
  return modeStaticParams("es");
}

export async function generateMetadata({ params }: { params: Promise<{ modo: string }> }) {
  const { modo } = await params;
  return modeMetadata("es", modo);
}

export default async function Page({ params }: { params: Promise<{ modo: string }> }) {
  const { modo } = await params;
  if (!modeBySlug("es", modo)) notFound();
  return <ModePage lang="es" slug={modo} />;
}
