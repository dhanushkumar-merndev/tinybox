"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

export type DropdownOption<T extends string> = { value: T; label: string };

type DropdownProps<T extends string> = {
  value: T;
  options: readonly DropdownOption<T>[];
  onChange: (value: T) => void;
  /** Accessible name when no visible <label htmlFor={id}> names the control. */
  label?: string;
  id?: string;
  /** "field": boxed form control. "plain": inline text trigger (sorting). */
  variant?: "field" | "plain";
  /** Which trigger edge the menu lines up with. */
  align?: "start" | "end";
  className?: string;
};

/**
 * Branded replacement for <select>: a select-only combobox (WAI-ARIA APG).
 * Focus stays on the trigger; the open list is tracked with
 * aria-activedescendant. The list renders in the top layer (popover), so it
 * is never clipped by scrolling sheets and sits above open dialogs.
 */
export function Dropdown<T extends string>({
  value, options, onChange, label, id, variant = "field", align = "start", className = "",
}: DropdownProps<T>) {
  const autoId = useId();
  const buttonId = id ?? `${autoId}-button`;
  const listId = `${autoId}-list`;
  const optionId = (index: number) => `${autoId}-option-${index}`;
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const [active, setActive] = useState(selectedIndex);
  const current = options[selectedIndex];

  function show(index = selectedIndex) {
    setActive(index);
    setOpen(true);
  }
  function choose(index: number) {
    setOpen(false);
    const option = options[index];
    if (option && option.value !== value) onChange(option.value);
  }

  // Place the list against the trigger; flip upward when space below is short.
  useLayoutEffect(() => {
    const menu = list.current;
    const trigger = button.current;
    if (!menu || !trigger) return;
    if (!open) {
      if (menu.matches(":popover-open")) menu.hidePopover();
      return;
    }
    if (!menu.matches(":popover-open")) menu.showPopover();
    const place = () => {
      const box = trigger.getBoundingClientRect();
      const below = innerHeight - box.bottom - 12;
      const above = box.top - 12;
      const upward = below < Math.min(menu.scrollHeight, 240) && above > below;
      menu.style.minWidth = `${Math.round(box.width)}px`;
      menu.style.maxHeight = `${Math.max(140, Math.min(320, upward ? above : below))}px`;
      const width = menu.offsetWidth;
      const left = align === "end" ? box.right - width : box.left;
      menu.style.left = `${Math.round(Math.min(Math.max(8, left), innerWidth - width - 8))}px`;
      menu.style.top = `${Math.round(upward ? box.top - menu.offsetHeight - 6 : box.bottom + 6)}px`;
      menu.dataset.side = upward ? "top" : "bottom";
    };
    place();
    addEventListener("resize", place);
    addEventListener("scroll", place, true);
    return () => {
      removeEventListener("resize", place);
      removeEventListener("scroll", place, true);
    };
  }, [open, align]);

  // Keep the active option visible while moving through a long list.
  useEffect(() => {
    if (open) document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
  });

  // Close when pressing anywhere else.
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!button.current?.contains(target) && !list.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [open]);

  function typeahead(key: string) {
    const now = Date.now();
    typed.current.text = (now - typed.current.at > 600 ? "" : typed.current.text) + key.toLowerCase();
    typed.current.at = now;
    const start = open ? active : selectedIndex;
    const order = options.map((_, i) => (start + 1 + i) % options.length);
    if (typed.current.text.length > 1) order.unshift(start);
    const match = order.find((i) => options[i].label.toLowerCase().startsWith(typed.current.text));
    if (match !== undefined) show(match);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const last = options.length - 1;
    const move = (index: number) => { event.preventDefault(); setActive(Math.min(last, Math.max(0, index))); };
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) { event.preventDefault(); show(); }
      else if (event.key === "Home") { event.preventDefault(); show(0); }
      else if (event.key === "End") { event.preventDefault(); show(last); }
      else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) typeahead(event.key);
      return;
    }
    switch (event.key) {
      case "ArrowDown": return event.altKey ? undefined : move(active + 1);
      case "ArrowUp":
        if (event.altKey) { event.preventDefault(); return choose(active); }
        return move(active - 1);
      case "Home": return move(0);
      case "End": return move(last);
      case "PageDown": return move(active + 10);
      case "PageUp": return move(active - 10);
      case "Enter":
      case " ":
        event.preventDefault();
        return choose(active);
      case "Escape":
        event.preventDefault();
        event.stopPropagation(); // keep an enclosing dialog open
        return setOpen(false);
      case "Tab": return choose(active);
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) typeahead(event.key);
    }
  }

  return (
    <div className={`dropdown dropdown--${variant} ${className}`.trim()} data-open={open || undefined}>
      <button
        ref={button}
        id={buttonId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label}
        aria-activedescendant={open ? optionId(active) : undefined}
        className="dropdown__trigger"
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        <span className="dropdown__value">{current?.label}</span>
        <svg className="dropdown__caret" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="m4 7 6 6 6-6" />
        </svg>
      </button>
      <ul
        ref={list}
        id={listId}
        role="listbox"
        popover="manual"
        aria-labelledby={buttonId}
        tabIndex={-1}
        className="dropdown__list"
        data-lenis-prevent=""
        // Keep focus on the trigger when choosing with a pointer.
        onPointerDown={(event) => event.preventDefault()}
      >
        {options.map((option, index) => (
          <li
            key={option.value}
            id={optionId(index)}
            role="option"
            aria-selected={index === selectedIndex}
            data-active={open && index === active ? "" : undefined}
            className="dropdown__option"
            onPointerMove={() => setActive(index)}
            onClick={() => choose(index)}
          >
            {option.label}
            <svg className="dropdown__check" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="m4.5 10.5 3.5 3.5 7.5-8" />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}
