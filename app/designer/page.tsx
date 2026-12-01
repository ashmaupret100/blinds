import type { Metadata } from "next";
import { Suspense } from "react";
import { DesignStudio, StudioSkeleton } from "@/components/customization/DesignStudio";

export const metadata: Metadata = {
  title: "Design Studio",
  description: "Upload your picture and design custom printed zebra blinds with a live preview.",
};

export default function DesignerPage() {
  return (
    <Suspense fallback={<StudioSkeleton />}>
      <DesignStudio />
    </Suspense>
  );
}
