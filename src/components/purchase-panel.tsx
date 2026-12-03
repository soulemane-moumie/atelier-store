"use client";

import Link from "next/link";
import { useState } from "react";
import { LOW_STOCK_THRESHOLD, type Size } from "@/lib/catalog";

/**
 * Size selection and purchase actions for the product page.
 * There is no bag or wishlist backend yet: actions confirm in place only.
 */
export function PurchasePanel({ name, sizes }: { name: string; sizes: Size[] }) {
  const oneSize = sizes.length === 1;
  const soldOut = sizes.every((s) => s.stock === 0);

  const [selected, setSelected] = useState<string | null>(
    oneSize && !soldOut ? sizes[0].label : null,
  );
  const [missingSize, setMissingSize] = useState(false);
  const [status, setStatus] = useState("");
  const [saved, setSaved] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);

  const selectedSize = sizes.find((s) => s.label === selected);

  function addToBag() {
    if (!selected) {
      setMissingSize(true);
      setStatus("");
      return;
    }
    setStatus(`Added to bag: ${name}${oneSize ? "" : `, size ${selected}`}.`);
  }

  return (
    <div className="stack gap-6">
      {!oneSize && (
        <fieldset aria-describedby="size-hint">
          <div className="flex items-baseline justify-between">
            <legend className="eyebrow">
              Size{selected && <span className="ml-2 font-normal text-muted">{selected}</span>}
            </legend>
            <Link href="/size-guide" className="btn-ghost text-caption uppercase tracking-label">
              Size guide
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(3.5rem,1fr))] gap-1">
            {sizes.map((size) => {
              const unavailable = size.stock === 0;
              return (
                <label key={size.label} className="relative">
                  <input
                    type="radio"
                    name="size"
                    value={size.label}
                    disabled={unavailable}
                    checked={selected === size.label}
                    onChange={() => {
                      setSelected(size.label);
                      setMissingSize(false);
                      setStatus("");
                    }}
                    className="peer sr-only"
                  />
                  <span
                    className={`flex h-control-sm cursor-pointer items-center justify-center border text-body-sm transition-colors duration-200 ease-luxe peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-disabled:cursor-not-allowed peer-disabled:text-disabled peer-disabled:line-through ${
                      missingSize ? "border-critical" : "border-line hover:border-ink"
                    }`}
                  >
                    {size.label}
                    {unavailable && <span className="sr-only"> (sold out)</span>}
                  </span>
                </label>
              );
            })}
          </div>
          <p id="size-hint" className="mt-2 min-h-[1.4em] text-caption">
            {missingSize ? (
              <span className="text-critical">Please select a size.</span>
            ) : selectedSize && selectedSize.stock <= LOW_STOCK_THRESHOLD ? (
              <span>
                Only {selectedSize.stock} left in size {selectedSize.label}.
              </span>
            ) : (
              <span className="text-muted">Crossed-out sizes are sold out.</span>
            )}
          </p>
        </fieldset>
      )}

      <div className="stack gap-2">
        {soldOut ? (
          <>
            <button type="button" className="btn btn-primary w-full" disabled>
              Sold out
            </button>
            {notifyOpen ? (
              <NotifyForm onDone={setStatus} />
            ) : (
              <button
                type="button"
                className="btn btn-secondary w-full"
                onClick={() => setNotifyOpen(true)}
              >
                Notify me when available
              </button>
            )}
          </>
        ) : (
          <button type="button" className="btn btn-primary w-full" onClick={addToBag}>
            Add to bag
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary w-full"
          aria-pressed={saved}
          onClick={() => setSaved((value) => !value)}
        >
          <span aria-hidden>{saved ? "♥" : "♡"}</span>
          {saved ? "Saved to wishlist" : "Save to wishlist"}
        </button>
        <p role="status" className="min-h-[1.5em] text-body-sm text-success">
          {status}
        </p>
      </div>
    </div>
  );
}

function NotifyForm({ onDone }: { onDone: (message: string) => void }) {
  const [sent, setSent] = useState(false);
  if (sent) return null;
  return (
    <form
      className="flex gap-1"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
        onDone("We’ll email you as soon as it’s back in stock.");
      }}
    >
      <label htmlFor="notify-email" className="sr-only">
        Email address
      </label>
      <input
        id="notify-email"
        type="email"
        required
        autoComplete="email"
        placeholder="Email address"
        className="field flex-1"
      />
      <button type="submit" className="btn btn-secondary">
        Notify me
      </button>
    </form>
  );
}
