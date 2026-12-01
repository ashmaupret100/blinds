"use client";

import { Crop, ImageIcon, Palette, Ruler } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/common/Toast";
import { getSample } from "@/lib/config/samples";
import { createId } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { DEFAULT_OPTIONS, useDesignStore } from "@/stores/design-store";
import { useStoresHydrated } from "@/stores/hydration";
import { AdjustPanel } from "./AdjustPanel";
import { DesignSwitcher } from "./DesignSwitcher";
import { PhotoPanel } from "./PhotoPanel";
import { PreviewPanel } from "./PreviewPanel";
import { SizePanel } from "./SizePanel";
import { MobileActionBar, StudioActions } from "./StudioActions";
import { StylePanel } from "./StylePanel";
import { StudioTabs } from "./StudioTabs";
import { useDesignUpload } from "./use-design-upload";

type Tab = "photo" | "size" | "adjust" | "style";

/**
 * Handles deep links once stores are hydrated:
 *  ?sample=<id>  start a new design from bundled sample artwork
 *  ?edit=<cartItemId>  edit an item that is already in the cart
 */
function useStudioBootstrap(uploader: ReturnType<typeof useDesignUpload>) {
  const hydrated = useStoresHydrated();
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const done = useRef(false);

  useEffect(() => {
    if (!hydrated || done.current) return;
    done.current = true;
    const ds = useDesignStore.getState();
    const cart = useCartStore.getState();

    // Drop stale links to cart items that no longer exist.
    for (const d of ds.designs) {
      if (d.cartItemId && !cart.items.some((it) => it.id === d.cartItemId)) ds.linkCartItem(d.id, undefined);
    }

    const editId = params.get("edit");
    const sampleId = params.get("sample");

    if (editId) {
      const item = cart.items.find((it) => it.id === editId);
      if (item) {
        const existing = useDesignStore.getState().designs.find((d) => d.cartItemId === editId);
        if (existing) ds.setActive(existing.id);
        else ds.upsertDesign({ ...JSON.parse(JSON.stringify(item.design)), id: createId("dsn"), cartItemId: item.id });
      } else {
        toast("That cart item could not be found.", "error");
      }
    } else if (sampleId) {
      const sample = getSample(sampleId);
      if (sample) {
        const id = ds.createDesign({
          name: sample.title,
          dimensions: { widthIn: sample.widthIn, heightIn: sample.heightIn },
          options: { ...DEFAULT_OPTIONS, ...sample.options },
        });
        if (id) uploader.uploadSample(id, sample);
        else toast("You've reached the maximum number of designs.", "error");
      }
    }

    if (useDesignStore.getState().designs.length === 0) ds.createDesign();
    const s = useDesignStore.getState();
    if (!s.designs.some((d) => d.id === s.activeId)) s.setActive(s.designs[0].id);
    if (editId || sampleId) router.replace("/designer", { scroll: false });
  }, [hydrated, params, router, toast, uploader]);

  return hydrated;
}

export function DesignStudio() {
  const uploader = useDesignUpload();
  const hydrated = useStudioBootstrap(uploader);
  const designs = useDesignStore((s) => s.designs);
  const activeId = useDesignStore((s) => s.activeId);
  const [tab, setTab] = useState<Tab>("photo");
  const design = designs.find((d) => d.id === activeId) ?? designs[0];

  if (!hydrated || !design) return <StudioSkeleton />;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-16">
      <div className="mb-6 flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">Design Studio</h1>
            <p className="mt-1 text-sm text-ink-soft">Each design keeps its own picture, size, settings and price.</p>
          </div>
        </div>
        <DesignSwitcher designs={designs} activeId={design.id} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <PreviewPanel design={design} uploader={uploader} />
        </div>

        <div className="min-w-0 space-y-6">
          <StudioTabs<Tab>
            value={tab}
            onChange={setTab}
            tabs={[
              {
                id: "photo",
                label: "Photo",
                icon: <ImageIcon className="h-4 w-4" />,
                badge: !design.image ? <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brass sm:static" aria-label="needs picture" /> : null,
              },
              { id: "size", label: "Size", icon: <Ruler className="h-4 w-4" /> },
              { id: "adjust", label: "Adjust", icon: <Crop className="h-4 w-4" /> },
              { id: "style", label: "Style", icon: <Palette className="h-4 w-4" /> },
            ]}
          >
            {tab === "photo" && <PhotoPanel design={design} uploader={uploader} />}
            {tab === "size" && <SizePanel key={design.id} design={design} />}
            {tab === "adjust" && <AdjustPanel design={design} />}
            {tab === "style" && <StylePanel design={design} />}
          </StudioTabs>

          <StudioActions design={design} />
        </div>
      </div>

      <MobileActionBar design={design} />
    </div>
  );
}

export function StudioSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading design studio">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-sand/60" />
      <div className="mt-6 flex gap-2">
        {[0, 1].map((i) => (
          <div key={i} className="h-14 w-44 animate-pulse rounded-2xl bg-sand/50" />
        ))}
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="h-[min(62vh,560px)] animate-pulse rounded-3xl bg-sand/50 lg:h-[calc(100vh-14rem)]" />
        <div className="space-y-4">
          <div className="h-12 animate-pulse rounded-2xl bg-sand/50" />
          <div className="h-64 animate-pulse rounded-2xl bg-sand/40" />
        </div>
      </div>
    </div>
  );
}
