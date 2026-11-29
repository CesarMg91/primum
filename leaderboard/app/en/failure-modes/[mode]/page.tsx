import { notFound } from "next/navigation";
import { modeMetadata, ModePage, modeStaticParams } from "../../../_content/pages";
import { modeBySlug } from "../../../_content/modes";

export const dynamicParams = false;

export function generateStaticParams() {
  return modeStaticParams("en");
}

export async function generateMetadata({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  return modeMetadata("en", mode);
}

export default async function Page({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  if (!modeBySlug("en", mode)) notFound();
  return <ModePage lang="en" slug={mode} />;
}
