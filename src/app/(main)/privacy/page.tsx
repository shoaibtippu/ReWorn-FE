import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <h1 className="font-display text-4xl font-semibold text-charcoal mb-2">Privacy Policy</h1>
      <p className="text-charcoal/50 text-sm mb-10">Last updated: January 2025</p>

      <div className="prose prose-sm max-w-none text-charcoal/80 space-y-8">
        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">1. Information We Collect</h2>
          <p>When you create an account we collect your name, email address, and optionally your profile picture (from Google Sign-In if used). When you list an item we collect the item details and uploaded images. We also collect usage data and device information to operate and improve RE:WORN.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">2. How We Use Your Information</h2>
          <p>We use your information to:</p>
          <ul className="list-disc ml-5 mt-2 space-y-1 text-charcoal/70">
            <li>Operate and improve the RE:WORN marketplace</li>
            <li>Display your listings and profile to other users</li>
            <li>Send notifications about offers, messages, and account activity</li>
            <li>Detect and prevent fraud or abuse</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">3. Information Sharing</h2>
          <p>We do not sell your personal information. Your name and profile picture are visible to other RE:WORN users when you list items or make offers. We share data with third-party services only as necessary to operate the platform (such as cloud storage for images).</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">4. Data Storage</h2>
          <p>Your data is stored securely on servers in accordance with industry standards. Product images are stored in cloud blob storage. We retain your data while your account is active and for a reasonable period afterward.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">5. Your Rights</h2>
          <p>You may update or delete your account information at any time from your profile settings. If you wish to request deletion of all your data, please contact us.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">6. Cookies</h2>
          <p>We use cookies and local storage to keep you signed in and remember your preferences. No third-party advertising cookies are used.</p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-3">7. Contact</h2>
          <p>For privacy-related questions, please reach out through the RE:WORN platform.</p>
        </section>
      </div>
    </div>
  );
}
