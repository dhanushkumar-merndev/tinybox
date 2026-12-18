import type { ComponentProps } from "react";
import { buttonClasses } from "@/components/ui/button";
import { whatsappHref, type WhatsAppContext } from "@/lib/whatsapp";

export function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" className={className}>
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"
      />
    </svg>
  );
}

/**
 * Opens a WhatsApp chat with prefilled order context. The visitor reviews
 * and sends the message themselves; nothing is sent automatically.
 */
export function WhatsAppLink({
  context,
  variant = "primary",
  className = "",
  children = "Order on WhatsApp",
  ...props
}: Omit<ComponentProps<"a">, "href"> & {
  context?: WhatsAppContext;
  variant?: Parameters<typeof buttonClasses>[0];
}) {
  return (
    <a
      href={whatsappHref(context)}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClasses(variant, className)}
      {...props}
    >
      <WhatsAppIcon />
      {children}
      <span className="sr-only">(opens WhatsApp)</span>
    </a>
  );
}
