"use client";

import { Copy, Pencil, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DesignThumbnail } from "@/components/blind-visualizer/DesignPreview";
import { MAX_DESIGNS } from "@/lib/config/product-config";
import { collectImage } from "@/lib/storage/image-gc";
import { cn } from "@/lib/utils";
import { useDesignStore } from "@/stores/design-store";
import type { DesignConfig } from "@/types/design";
import { useToast } from "@/components/common/Toast";

export function DesignSwitcher({ designs, activeId }: { designs: DesignConfig[]; activeId: string }) {
  const { setActive, createDesign, duplicateDesign, deleteDesign, rename } = useDesignStore.getState();
  const toast = useToast();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const active = designs.find((d) => d.id === activeId);
  const atLimit = designs.length >= MAX_DESIGNS;

  const handleDelete = async (id: string) => {
    const imgId = designs.find((d) => d.id === id)?.image?.id;
    deleteDesign(id);
    setConfirmId(null);
    if (useDesignStore.getState().designs.length === 0) createDesign();
    await collectImage(imgId);
    toast("Design deleted", "info");
  };

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <div
          role="tablist"
          aria-label="Your designs"
          className="no-scrollbar -mx-1 flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-1"
        >
          {designs.map((d) => {
            const isActive = d.id === activeId;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(d.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-2xl border py-1.5 pl-1.5 pr-3.5 text-left transition",
                  isActive ? "border-ink bg-white shadow-soft" : "border-line bg-white/50 hover:border-ink-muted/50 hover:bg-white",
                )}
              >
                <DesignThumbnail design={d} className="h-11 w-10 shrink-0 rounded-xl" />
                <span className="min-w-0">
                  <span className="flex max-w-36 items-center gap-1 truncate text-sm font-medium text-ink">
                    {d.cartItemId && <ShoppingBag className="h-3 w-3 shrink-0 text-brass" aria-label="In cart" />}
                    <span className="truncate">{d.name}</span>
                  </span>
                  <span className="block text-xs tabular-nums text-ink-muted">
                    {d.dimensions.widthIn}&quot; × {d.dimensions.heightIn}&quot;
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            if (!createDesign()) toast(`You can have up to ${MAX_DESIGNS} designs at once.`, "error");
          }}
          disabled={atLimit}
          className="flex h-14 shrink-0 items-center gap-1.5 rounded-2xl border border-dashed border-ink-muted/40 px-3.5 text-sm font-medium text-ink-soft transition hover:border-ink hover:text-ink disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">New design</span>
          <span className="sr-only sm:hidden">New design</span>
        </button>
      </div>

      {active && (
        <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-2">
          {renaming === active.id ? (
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const v = new FormData(e.currentTarget).get("name")?.toString().trim();
                if (v) rename(active.id, v);
                setRenaming(null);
              }}
            >
              <label htmlFor="rename" className="sr-only">
                Design name
              </label>
              <input
                id="rename"
                name="name"
                autoFocus
                defaultValue={active.name}
                maxLength={40}
                onBlur={(e) => e.currentTarget.form?.requestSubmit()}
                onKeyDown={(e) => e.key === "Escape" && setRenaming(null)}
                className="h-9 rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-ink-muted"
              />
            </form>
          ) : (
            <ToolbarButton onClick={() => setRenaming(active.id)} icon={<Pencil className="h-3.5 w-3.5" />}>
              Rename
            </ToolbarButton>
          )}
          <ToolbarButton
            disabled={atLimit}
            onClick={() => {
              if (duplicateDesign(active.id)) toast(`Duplicated “${active.name}”`, "info");
            }}
            icon={<Copy className="h-3.5 w-3.5" />}
          >
            Duplicate
          </ToolbarButton>
          <ToolbarButton onClick={() => setConfirmId(active.id)} icon={<Trash2 className="h-3.5 w-3.5" />} danger>
            Delete
          </ToolbarButton>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmId}
        title="Delete this design?"
        description={
          designs.find((d) => d.id === confirmId)?.cartItemId
            ? "The design will be removed from the studio. The copy already in your cart is kept."
            : "This design and its settings will be permanently removed."
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmId(null)}
        onConfirm={() => confirmId && handleDelete(confirmId)}
      />
    </div>
  );
}

function ToolbarButton({
  children,
  icon,
  onClick,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition disabled:opacity-40",
        danger ? "text-danger hover:bg-danger/5" : "text-ink-soft hover:bg-linen hover:text-ink",
      )}
    >
      <span aria-hidden>{icon}</span>
      {children}
    </button>
  );
}
