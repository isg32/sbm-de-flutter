import { Link } from "react-router-dom";
import { Building2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Terms() {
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
          Terms of Service
        </h1>
        <p className="text-white/40 text-sm mb-12">Last updated: April 2025</p>

        <div className="space-y-8 text-white/70 text-sm leading-relaxed">
          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>1. Acceptance of Terms</h2>
            <p>By accessing or using SBM-Phi, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our platform. These terms apply to all residents, administrators, and visitors of the platform.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>2. Account Responsibilities</h2>
            <p>You are responsible for maintaining the security of your account credentials. You must provide accurate information during registration. Each flat unit is assigned one primary account. Sharing account credentials is prohibited.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>3. Payment Terms</h2>
            <p>Maintenance bills are generated monthly and must be paid by the due date specified. Late payments may incur additional charges as determined by your society's management committee. All payments are processed securely through our integrated payment gateway.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>4. Amenity Bookings</h2>
            <p>Amenity bookings are subject to availability and society rules. Cancellation policies vary by amenity type. Misuse of booked amenities may result in booking privileges being revoked by the society administrator.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>5. Acceptable Use</h2>
            <p>You agree not to use the platform for any unlawful purpose, submit false complaints, harass other residents through the platform, or attempt to gain unauthorised access to administrative features.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>6. Limitation of Liability</h2>
            <p>SBM-Phi is provided "as is" without warranties. We are not liable for any indirect, incidental, or consequential damages arising from your use of the platform. Our total liability shall not exceed the amount paid by you in the preceding 12 months.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-lg mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>7. Changes to Terms</h2>
            <p>We reserve the right to modify these terms at any time. Changes will be communicated through the platform's notice board. Continued use after changes constitutes acceptance of the updated terms.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
