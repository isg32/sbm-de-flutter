import { Link } from "react-router-dom";
import { Building2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-[hsl(222,47%,6%)] text-white">
      <header className="border-b border-white/10">
        <div className="max-w-[900px] mx-auto px-8 flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, hsl(38,92%,50%) 0%, hsl(28,92%,45%) 100%)" }}
            >
              <Building2 className="w-4 h-4 text-black" />
            </div>
            <span className="font-bold text-lg tracking-wider text-white/90">SBM-PHI</span>
          </Link>
          <Button asChild variant="ghost" className="text-white/60 hover:text-white">
            <Link to="/"><ArrowLeft className="w-4 h-4 mr-2" /> Back</Link>
          </Button>
        </div>
      </header>

      <main className="max-w-[900px] mx-auto px-8 py-16">
        <h1 className="font-black text-4xl mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Privacy Policy
        </h1>
        <p className="text-white/40 text-sm mb-12">Last updated: April 2025</p>

        <div className="space-y-8 text-white/70 text-sm leading-relaxed">
          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>1. Information We Collect</h2>
            <p>We collect information you provide directly, including your name, email address, phone number, flat details, and payment information when you register and use SBM-Phi. We also automatically collect usage data such as login times, feature usage patterns, and device information.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>2. How We Use Your Information</h2>
            <p>Your information is used to provide society management services including bill generation, complaint tracking, visitor management, and amenity bookings. We use your contact details to send important society notices and billing reminders.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>3. Data Security</h2>
            <p>We implement industry-standard security measures including encrypted data transmission (TLS), secure authentication, and role-based access controls. Payment data is processed through PCI-compliant payment gateways and is never stored on our servers.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>4. Data Sharing</h2>
            <p>We do not sell your personal information. Data is shared only with your society's administrators for management purposes and with payment processors to facilitate transactions. We may disclose information if required by law.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>5. Your Rights</h2>
            <p>You have the right to access, correct, or delete your personal data. You can update your profile information at any time through the Settings page. For data deletion requests, please contact your society administrator or reach out to us directly.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>6. Contact Us</h2>
            <p>For privacy-related inquiries, please email us at <a href="mailto:privacy@sbm-phi.com" className="text-[hsl(38,92%,50%)] hover:underline">privacy@sbm-phi.com</a> or use the contact form on our website.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
