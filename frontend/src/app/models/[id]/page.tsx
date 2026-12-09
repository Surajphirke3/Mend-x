import { notFound } from "next/navigation";
import { getModel } from "@/lib/models";
import ModelDetailClient from "./ModelDetailClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ModelDetailPage({ params }: PageProps) {
  const { id } = await params;
  const model = getModel(id);
  if (!model) notFound();

  return <ModelDetailClient modelId={id} />;
}
