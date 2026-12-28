import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <h1 className="font-display text-4xl font-semibold text-charcoal mb-2">Terms of Service</h1>
      <p className="text-charcoal/50 text-sm mb-10">Last updated: January 2025</p>

      <div className="prose prose-sm max-w-none text-charcoal/80 space-y-8">
        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">1. Acceptance of Terms</h2>
          <p>By accessing or using RE:WORN, you agree to these Terms. If you disagree, please do not use the platform.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">2. Eligibility</h2>
          <p>You must be at least 18 years old or have parental consent to use RE:WORN. By creating an account, you confirm you meet this requirement.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">3. Listings and Sales</h2>
          <p>Sellers are responsible for the accuracy of their listings. Items must be as described, and sellers must fulfill sales made through the platform. RE:WORN is a marketplace only and is not a party to any transaction between buyer and seller.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">4. Prohibited Items</h2>
          <p>The following are not permitted on RE:WORN: counterfeit goods, stolen items, hazardous materials, or items that violate any Pakistani law. Violations may result in account suspension.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">5. Payments</h2>
          <p>All transactions are conducted directly between buyers and sellers. RE:WORN does not process or hold payments. Exercise caution and use trusted payment methods.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">6. Intellectual Property</h2>
          <p>RE:WORN and its logo are owned by RE:WORN. User-submitted content (photos, descriptions) remains owned by the user, but by posting you grant RE:WORN a licence to display it on the platform.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">7. Limitation of Liability</h2>
          <p>RE:WORN is provided "as is". We are not liable for any damages arising from use of the platform, disputes between users, or the accuracy of listings.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">8. Changes to Terms</h2>
          <p>We may update these Terms at any time. Continued use of the platform constitutes acceptance of the new Terms.</p>
        </section>
      </div>
    </div>
  );
}
