import type { Store } from "@/lib/types";

export type StoreContact = Pick<Store, "contact_phone" | "contact_email" | "contact_link">;

/** "Contact the store directly" options. */
export function ContactLinks({ contact, compact = false }: { contact: StoreContact; compact?: boolean }) {
  const phone = contact.contact_phone.replace(/[^\d+]/g, "");
  const items = [
    phone && { href: `tel:${phone}`, label: `Call ${contact.contact_phone}` },
    phone && { href: `sms:${phone}`, label: "Send a text" },
    contact.contact_link && { href: contact.contact_link, label: "Message on Facebook/Messenger" },
    contact.contact_email && { href: `mailto:${contact.contact_email}`, label: `Email ${contact.contact_email}` },
  ].filter(Boolean) as { href: string; label: string }[];

  if (!items.length) return <p className="text-sm text-stone-500">This store hasn&apos;t added contact details.</p>;
  return (
    <ul className={compact ? "space-y-1" : "flex flex-wrap gap-2"}>
      {items.map((i) => (
        <li key={i.href} className="max-w-full">
          <a
            href={i.href}
            className={compact ? "block rounded-lg px-3 py-2 text-sm wrap-anywhere hover:bg-brand-50" : "btn-secondary max-w-full wrap-anywhere"}
            target={i.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
          >
            {i.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
