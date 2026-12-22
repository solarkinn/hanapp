import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy notice" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 px-4 py-10 text-stone-700 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink">
      <h1 className="text-2xl font-bold text-ink">Privacy notice</h1>
      <p>
        Hanapp follows the Data Privacy Act of 2012 (Republic Act No. 10173). We collect only what we need to run
        the service.
      </p>
      <h2>What we collect</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>Account details: your name, email address, and role (customer or business owner).</li>
        <li>For business owners: store profile, products, stock levels, recorded sales, and generated reports.</li>
        <li>
          Orders you place: your name, mobile number, items, and, if you pay by wallet, the payment reference number you enter.
        </li>
        <li>
          Chat messages you send to a store&apos;s assistant are processed to answer you and are not stored in your
          account. Messages are sent to our AI provider (Groq) only to generate the reply. If you ask about an order, its
          code, items and status are sent too.
        </li>
      </ul>
      <h2>How we use it</h2>
      <p>
        To let you sign in, answer stock questions from a store&apos;s live inventory, and produce daily sales reports
        for store owners. We do not sell your data.
      </p>
      <h2>Who can see it</h2>
      <p>
        Store profiles and product availability are public so customers can find them. This includes a
        store&apos;s photo and, if the owner accepts wallet payments, the account name, number and QR code they add. The store
        sees the name, number and payment reference on orders placed with it. Favorite stores are saved only on your device.
        Sales and reports are visible
        only to the store&apos;s owner.
      </p>
      <h2>Your rights</h2>
      <p>
        You can view and correct your details, and delete your account at any time from the Account page. Deleting
        an owner account also deletes the store and all of its data.
      </p>
      <h2>Contact</h2>
      <p>For privacy concerns, contact the Hanapp project team.</p>
    </article>
  );
}
