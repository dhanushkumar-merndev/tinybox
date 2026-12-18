"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { BAG_KEY, MAX_QUANTITY, priceItem, putLine, restoreBag, subtotal, type BagLine } from "@/lib/bag";
import { policy } from "@/lib/site";
import { BagIcon, GiftChoices, OrderLink } from "./gift-choices";
import "@/styles/bag.css";

const empty: BagLine[] = [];

// The server renders an empty badge. Hydration reads the session, and blocked
// storage still leaves the user with a working in-memory bag for this page.
function createSessionBag() {
  let lines = empty;
  try {
    if (typeof window !== "undefined") lines = restoreBag(window.sessionStorage.getItem(BAG_KEY));
  } catch {
    // Private browsing can restrict access to storage.
  }
  const listeners = new Set<() => void>();
  return {
    read: () => lines,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    write(next: BagLine[]) {
      lines = next;
      try {
        if (next.length) window.sessionStorage.setItem(BAG_KEY, JSON.stringify(next.map((line) => line.item)));
        else window.sessionStorage.removeItem(BAG_KEY);
      } catch {
        // Continue using memory if storage is unavailable or full.
      }
      listeners.forEach((listener) => listener());
    },
  };
}

const BagContext = createContext<{
  count: number;
  open: () => void;
  add: (line: BagLine) => boolean;
} | null>(null);

export function useBag() {
  const bag = useContext(BagContext);
  if (!bag) throw new Error("BagProvider is missing from the storefront layout.");
  return bag;
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createSessionBag);
  const lines = useSyncExternalStore(store.subscribe, store.read, () => empty);
  const [visible, show] = useState(false);
  const count = lines.reduce((sum, line) => sum + line.item.quantity, 0);

  function update(line: BagLine, replacingKey?: string) {
    const next = putLine(store.read(), line, replacingKey);
    if (!next) return false;
    store.write(next);
    show(true);
    return true;
  }

  return (
    <BagContext.Provider value={{ count, open: () => show(true), add: update }}>
      {children}
      {visible && (
        <BagDrawer
          lines={lines}
          update={update}
          remove={(key) => store.write(lines.filter((line) => line.key !== key))}
          onClose={() => show(false)}
        />
      )}
    </BagContext.Provider>
  );
}

export function BagButton() {
  const { count, open } = useBag();
  return (
    <button
      type="button"
      className="gift-bag-button"
      onClick={open}
      aria-haspopup="dialog"
      aria-label={`Open gift bag, ${count} ${count === 1 ? "item" : "items"}`}
    >
      <BagIcon />
      {count > 0 && <span aria-hidden="true">{count > 99 ? "99+" : count}</span>}
    </button>
  );
}

type DrawerProps = {
  lines: BagLine[];
  update: (line: BagLine, replacingKey: string) => boolean;
  remove: (key: string) => void;
  onClose: () => void;
};

function BagDrawer({ lines, update, remove, onClose }: DrawerProps) {
  const drawer = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [editing, setEditing] = useState<string>();
  const [message, setMessage] = useState("");
  const close = () => drawer.current?.close();

  // Native modal handles Escape, tab containment and restoring focus to
  // the invoking button. It also keeps the rest of the storefront inert.
  useEffect(() => {
    const panel = drawer.current;
    panel?.showModal();
    const onHistory = () => panel?.close();
    window.addEventListener("popstate", onHistory);
    return () => window.removeEventListener("popstate", onHistory);
  }, []);

  function finishEdit() {
    setEditing(undefined);
    closeButton.current?.focus();
  }

  return (
    <dialog
      className="gift-drawer"
      ref={drawer}
      onClose={onClose}
      aria-labelledby="gift-bag-title"
      onClick={(e) => { if (e.currentTarget === e.target) close(); }}
    >
      <div className="gift-drawer-body">
        <header>
          <h2 id="gift-bag-title">Your gift bag</h2>
          <button type="button" ref={closeButton} className="gift-icon" aria-label="Close gift bag" onClick={close}>
            <CloseIcon />
          </button>
        </header>
        <p className="sr-only" role="status">{message}</p>
        {!lines.length ? (
          <div className="gift-empty">
            <BagIcon size={40} />
            <h3>Your bag is empty</h3>
            <p>Choose a gift and pick your favourite format.</p>
            <Link className="gift-action" href="/shop" onClick={close}>Explore gifts</Link>
          </div>
        ) : (
          <>
            <ul aria-label="Gifts" className="gift-lines">
              {lines.map((line) => {
                const { product, variant, addOn, item, key } = line;
                function change(delta: number) {
                  const next = priceItem({ ...item, quantity: item.quantity + delta });
                  if (next) update(next, key);
                }

                return (
                  <li key={key}>
                    <div className="gift-row">
                      <div className="gift-thumb">
                        <Image src={product.image.src} alt="" fill sizes="96px" />
                        {product.image.mockup && <span>Mockup</span>}
                      </div>
                      <div>
                        <div className="gift-row-title">
                          <h3>
                            <Link href={`/shop/${product.slug}?variant=${variant.id}`} onClick={close}>{product.name}</Link>
                          </h3>
                          <strong>{subtotal([line])}</strong>
                        </div>
                        <p>{variant.label}{addOn && ` + ${addOn.label}`}{item.occasion && ` · ${item.occasion}`}</p>
                        {editing !== key && (
                          <div className="gift-row-controls">
                            <div className="gift-counter">
                              <button type="button" aria-label={`Decrease ${product.name} quantity`} disabled={item.quantity <= 1} onClick={() => change(-1)}>−</button>
                              <span>{item.quantity}</span>
                              <button type="button" aria-label={`Increase ${product.name} quantity`} disabled={item.quantity >= MAX_QUANTITY} onClick={() => change(1)}>+</button>
                            </div>
                            <button
                              className="link-underline"
                              type="button"
                              disabled={Boolean(editing)}
                              onClick={() => setEditing(key)}
                              aria-label={`Edit ${product.name}`}
                            >Edit</button>
                            <button
                              className="link-underline"
                              type="button"
                              onClick={() => {
                                remove(key);
                                setMessage(`${product.name} removed from bag.`);
                                closeButton.current?.focus();
                              }}
                              aria-label={`Remove ${product.name}`}
                            >Remove</button>
                          </div>
                        )}
                      </div>
                    </div>
                    {editing === key && (
                      <GiftChoices
                        product={product}
                        initialVariant={variant.id}
                        initialOccasion={item.occasion}
                        editing={line}
                        cancel={finishEdit}
                        save={(choice) => {
                          if (!update(choice, key)) return false;
                          finishEdit();
                          setMessage(`${product.name} updated.`);
                          return true;
                        }}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
            {!editing && (
              <div className="gift-summary">
                <div className="gift-total">
                  <span>Estimated subtotal</span>
                  <output aria-live="polite">{subtotal(lines)}</output>
                </div>
                <p>Delivery is {policy.shipping[1].detail}. Free delivery on orders above ₹499.</p>
                <OrderLink lines={lines} />
                <p>You’ll review the message before sending. We’ll confirm your final quote on WhatsApp.</p>
                <button type="button" className="link-underline" onClick={close}>Continue shopping</button>
              </div>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}

export function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l12 12M16 4 4 16" />
    </svg>
  );
}
