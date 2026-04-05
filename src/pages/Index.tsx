import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Building2, ArrowRight, Shield, Receipt, Calendar, MessageSquareWarning, Users, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import heroBg from "@/assets/hero-building.jpg";

const stats = [
  { label: "Society", value: "SBM-Phi" },
  { label: "Residents", value: "350+ Units" },
  { label: "Location", value: "Premium Complex" },
  { label: "Features", value: "12+ Modules" },
  { label: "Year", value: "2025" },
  { label: "Category", value: "Smart Living" },
];

const features = [
  { icon: Receipt, title: "Bill Management", desc: "Pay maintenance bills seamlessly with full transaction history" },
  { icon: Calendar, title: "Amenity Booking", desc: "Reserve clubhouse, pool and common areas with ease" },
  { icon: MessageSquareWarning, title: "Complaint Tracking", desc: "Raise and track complaints with real-time admin response" },
  { icon: Users, title: "Visitor Management", desc: "Pre-approve and log all guest entries digitally" },
  { icon: Shield, title: "Security Controls", desc: "Emergency contacts and security notifications at your fingertips" },
  { icon: Building2, title: "Flat Management", desc: "Documents, parking, and your complete flat profile in one place" },
];

export default function Index() {
  const [scrollY, setScrollY] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[hsl(222,47%,6%)] text-white overflow-x-hidden">
      {/* ── NAV ── */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{
          backgroundColor: scrollY > 40 ? "hsla(222,47%,6%,0.95)" : "transparent",
          backdropFilter: scrollY > 40 ? "blur(12px)" : "none",
          transition: "background-color 0.4s ease, backdrop-filter 0.4s ease",
        }}
      >
        <div className="max-w-[1400px] mx-auto px-8 flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, hsl(38,92%,50%) 0%, hsl(28,92%,45%) 100%)" }}
            >
              <Building2 className="w-4 h-4 text-black" />
            </div>
            <span className="font-bold text-lg tracking-wider text-white/90">SBM-PHI</span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {["Home", "Features", "About", "Contact"].map((item) => (
              <a
                key={item}
                href="#"
                className="text-sm text-white/60 hover:text-white tracking-wide uppercase"
                style={{ transition: "color 0.2s ease" }}
              >
                {item}
              </a>
            ))}
          </nav>

          <Button
            asChild
            className="rounded-full px-6 font-semibold text-sm border border-[hsl(38,92%,50%)] text-black"
            style={{ background: "linear-gradient(135deg, hsl(38,92%,50%) 0%, hsl(28,92%,45%) 100%)" }}
          >
            <Link to="/auth">
              Sign In <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        </div>
      </header>

      {/* ── HERO ── */}
      <section ref={heroRef} className="relative min-h-screen flex items-end overflow-hidden">
        {/* Background video with parallax */}
        <div
          className="absolute inset-0"
          style={{ transform: `translateY(${scrollY * 0.3}px)` }}
        >
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
            style={{ filter: "brightness(0.45)" }}
          >
            <source src="/sbm-phi-intro.mp4" type="video/mp4" />
          </video>
        </div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(222,47%,6%)]/70 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(222,47%,6%)] via-[hsl(222,47%,6%)]/20 to-transparent" />

        {/* Animated scan line */}
        <div
          className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-[hsl(38,92%,50%)]/40 to-transparent"
          style={{
            animation: "scanLine 6s ease-in-out infinite",
            top: "40%",
          }}
        />

        {/* Main hero content */}
        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-8 pb-20 pt-32 flex items-end justify-between gap-8">
          {/* LEFT — massive display type */}
          <div className="flex-1 max-w-[700px]">
            {/* Year tag */}
            <div
              className="flex items-center gap-3 mb-6"
              style={{
                opacity: loaded ? 1 : 0,
                transform: loaded ? "translateY(0)" : "translateY(16px)",
                transition: "opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s",
              }}
            >
              <div className="w-6 h-px bg-[hsl(38,92%,50%)]" />
              <span className="text-[hsl(38,92%,50%)] text-xs tracking-[0.3em] uppercase font-medium">2025 · Smart Society Management</span>
            </div>

            {/* Giant title */}
            <h1
              className="font-black leading-none tracking-tight mb-4"
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: "clamp(4.5rem, 12vw, 9rem)",
                lineHeight: 0.9,
                opacity: loaded ? 1 : 0,
                transform: loaded ? "translateY(0)" : "translateY(40px)",
                transition: "opacity 0.8s ease 0.2s, transform 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.2s",
              }}
            >
              <span className="text-white block">SMART</span>
              <span className="text-white block">SOCIETY</span>
            </h1>

            {/* Italic accent word */}
            <div
              style={{
                opacity: loaded ? 1 : 0,
                transform: loaded ? "translateY(0)" : "translateY(24px)",
                transition: "opacity 0.8s ease 0.45s, transform 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.45s",
              }}
            >
              <span
                className="font-semibold italic"
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: "clamp(2.5rem, 7vw, 5.5rem)",
                  color: "hsl(38,92%,50%)",
                  lineHeight: 1,
                }}
              >
                management
              </span>
            </div>

            {/* Tagline */}
            <div
              style={{
                opacity: loaded ? 1 : 0,
                transform: loaded ? "translateY(0)" : "translateY(16px)",
                transition: "opacity 0.7s ease 0.65s, transform 0.7s ease 0.65s",
              }}
            >
              <p className="text-white/70 text-lg font-medium mt-5 mb-2">Where Living Meets Intelligence</p>
              <p className="text-white/40 text-sm tracking-[0.2em] uppercase">Efficiency · Security · Community</p>
            </div>

            {/* CTAs */}
            <div
              className="flex gap-4 mt-8"
              style={{
                opacity: loaded ? 1 : 0,
                transform: loaded ? "translateY(0)" : "translateY(16px)",
                transition: "opacity 0.7s ease 0.8s, transform 0.7s ease 0.8s",
              }}
            >
              <Button
                asChild
                className="rounded-full px-8 py-6 font-semibold text-sm text-black border-0"
                style={{ background: "linear-gradient(135deg, hsl(38,92%,50%) 0%, hsl(28,92%,45%) 100%)" }}
              >
                <Link to="/auth">Resident Portal <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-full px-8 py-6 font-semibold text-sm text-white border-white/30 bg-white/5 hover:bg-white/10"
              >
                <Link to="/auth">Admin Access</Link>
              </Button>
            </div>
          </div>

          {/* RIGHT — stats panel */}
          <div
            className="hidden lg:flex flex-col gap-0 min-w-[260px]"
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? "translateX(0)" : "translateX(30px)",
              transition: "opacity 0.9s ease 0.9s, transform 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.9s",
            }}
          >
            <div className="text-white/35 text-xs tracking-[0.3em] uppercase mb-3">Society Overview</div>
            {stats.map((s, i) => (
              <div
                key={i}
                className="flex justify-between items-baseline py-2.5 border-b border-white/10"
                style={{
                  opacity: loaded ? 1 : 0,
                  transform: loaded ? "translateX(0)" : "translateX(12px)",
                  transition: `opacity 0.5s ease ${0.95 + i * 0.08}s, transform 0.5s ease ${0.95 + i * 0.08}s`,
                }}
              >
                <span className="text-white/45 text-xs tracking-wide">— {s.label}</span>
                <span className="text-white text-sm font-semibold">{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll hint */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{
            opacity: loaded ? 0.5 : 0,
            transition: "opacity 0.7s ease 1.4s",
            animation: loaded ? "bounce 2s ease-in-out infinite 2s" : "none",
          }}
        >
          <ChevronDown className="w-5 h-5 text-white/50" />
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div
        className="relative z-10 overflow-hidden border-y"
        style={{ borderColor: "hsl(38,92%,50%)/20", backgroundColor: "hsl(222,47%,8%)" }}
      >
        <div className="flex whitespace-nowrap" style={{ animation: "marquee 18s linear infinite" }}>
          {[...Array(2)].map((_, rep) => (
            <div key={rep} className="flex items-center">
              {["Bill Payments", "Amenity Bookings", "Complaint Management", "Visitor Logs", "Parking Requests", "Society Notices", "Emergency Contacts", "Document Storage"].map((item, i) => (
                <span key={i} className="inline-flex items-center gap-4 px-8 py-4 text-sm tracking-widest uppercase text-white/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-[hsl(38,92%,50%)]" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── FEATURES SECTION ── */}
      <section className="relative z-10 max-w-[1400px] mx-auto px-8 py-28">
        {/* Section header */}
        <div className="mb-20 feature-reveal">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-px bg-[hsl(38,92%,50%)]" />
            <span className="text-[hsl(38,92%,50%)] text-xs tracking-[0.3em] uppercase">What We Offer</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h2
              className="font-black"
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: "clamp(2.5rem, 5vw, 4rem)",
                lineHeight: 1,
                color: "white",
              }}
            >
              Everything your<br />
              <span style={{ color: "hsl(38,92%,50%)" }}>society needs</span>
            </h2>
            <p className="text-white/50 max-w-sm text-sm leading-relaxed">
              A fully integrated platform connecting residents, administrators, and facilities management into one intelligent ecosystem.
            </p>
          </div>
        </div>

        {/* Feature grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 rounded-2xl overflow-hidden border border-white/10">
          {features.map((f, i) => (
            <div
              key={i}
              className="feature-card group relative p-8 bg-[hsl(222,47%,7%)] hover:bg-[hsl(222,47%,10%)]"
              style={{ transition: "background-color 0.3s ease" }}
            >
              {/* Number */}
              <div
                className="absolute top-6 right-8 font-black text-5xl leading-none select-none"
                style={{ color: "rgba(255,255,255,0.12)", fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {String(i + 1).padStart(2, "0")}
              </div>

              {/* Icon */}
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                style={{ background: "hsl(38,92%,50%,0.1)", border: "1px solid hsl(38,92%,50%,0.2)" }}
              >
                <f.icon className="w-5 h-5" style={{ color: "hsl(38,92%,50%)" }} />
              </div>

              <h3 className="text-white font-semibold text-lg mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                {f.title}
              </h3>
              <p className="text-white/45 text-sm leading-relaxed">{f.desc}</p>

              {/* Hover arrow */}
              <div
                className="mt-6 flex items-center gap-2 text-[hsl(38,92%,50%)] text-xs tracking-wider uppercase font-medium"
                style={{
                  opacity: 0,
                  transform: "translateX(-8px)",
                  transition: "opacity 0.2s ease, transform 0.2s ease",
                }}
              >
                Explore <ArrowRight className="w-3 h-3" />
              </div>

              {/* Bottom accent line */}
              <div
                className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-[hsl(38,92%,50%)] to-transparent"
                style={{
                  width: "0%",
                  transition: "width 0.4s ease",
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA STRIP ── */}
      <section
        className="relative z-10 mx-8 mb-16 rounded-2xl overflow-hidden"
        style={{
          background: "linear-gradient(135deg, hsl(38,92%,50%) 0%, hsl(28,92%,38%) 100%)",
        }}
      >
        <div className="relative max-w-[1400px] mx-auto px-12 py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Decorative circles */}
          <div className="absolute right-0 top-0 w-64 h-64 rounded-full bg-black/10 -translate-y-1/2 translate-x-1/4" />
          <div className="absolute left-1/3 bottom-0 w-32 h-32 rounded-full bg-white/10 translate-y-1/2" />

          <div className="relative">
            <p className="text-black/60 text-xs tracking-[0.3em] uppercase mb-2 font-medium">Get Started Today</p>
            <h2
              className="font-black text-black"
              style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", lineHeight: 1.1 }}
            >
              Ready to transform<br />your community?
            </h2>
          </div>

          <div className="relative flex gap-4">
            <Button
              asChild
              className="rounded-full px-8 py-6 font-bold text-sm bg-black text-[hsl(38,92%,50%)] hover:bg-black/80 border-0"
            >
              <Link to="/auth">Join as Resident <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full px-8 py-6 font-semibold text-sm text-black border-black/30 bg-white/20 hover:bg-white/30"
            >
              <Link to="/auth">Admin Login</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 border-t border-white/10 py-8 max-w-[1400px] mx-auto px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-6 h-6 rounded flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, hsl(38,92%,50%) 0%, hsl(28,92%,45%) 100%)" }}
          >
            <Building2 className="w-3 h-3 text-black" />
          </div>
          <span className="text-white/40 text-sm">© 2025 SBM-Phi. All rights reserved.</span>
        </div>
        <div className="flex items-center gap-6">
          {["Privacy", "Terms", "Contact"].map((item) => (
            <a key={item} href="#" className="text-white/30 text-xs hover:text-white/60 tracking-wide" style={{ transition: "color 0.2s ease" }}>
              {item}
            </a>
          ))}
        </div>
      </footer>

      {/* ── ANIMATIONS CSS ── */}
      <style>{`
        @keyframes scanLine {
          0%   { top: 15%; opacity: 0; }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { top: 85%; opacity: 0; }
        }

        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        @keyframes bounce {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50%       { transform: translateX(-50%) translateY(6px); }
        }

        /* Feature reveal on scroll */
        .feature-reveal {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.7s ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .feature-reveal.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Feature card hover effects */
        .feature-card:hover > div:last-child {
          width: 60% !important;
        }
        .feature-card:hover .explore-arrow {
          opacity: 1 !important;
          transform: translateX(0) !important;
        }
      `}</style>

      {/* ── INTERSECTION OBSERVER ── */}
      <ScrollReveal />
    </div>
  );
}

function ScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.15 }
    );

    document.querySelectorAll(".feature-reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}
