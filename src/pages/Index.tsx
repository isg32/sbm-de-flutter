import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Building2, ArrowRight, Shield, Receipt, Calendar, MessageSquareWarning, Users, ChevronDown, Star, Phone, Mail, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCountUp } from "@/hooks/useCountUp";

const features = [
  { icon: Receipt, title: "Bill Management", desc: "Pay maintenance bills seamlessly with full transaction history" },
  { icon: Calendar, title: "Amenity Booking", desc: "Reserve clubhouse, pool and common areas with ease" },
  { icon: MessageSquareWarning, title: "Complaint Tracking", desc: "Raise and track complaints with real-time admin response" },
  { icon: Users, title: "Visitor Management", desc: "Pre-approve and log all guest entries digitally" },
  { icon: Shield, title: "Security Controls", desc: "Emergency contacts and security notifications at your fingertips" },
  { icon: Building2, title: "Flat Management", desc: "Documents, parking, and your complete flat profile in one place" },
];

const testimonials = [
  { name: "Rajesh Sharma", flat: "A-401", quote: "Paying maintenance bills used to be a hassle. Now it's just two taps and done. The receipt downloads are a lifesaver during tax season.", rating: 5 },
  { name: "Priya Desai", flat: "B-203", quote: "The complaint tracking system actually works! I reported a water leak and got a response within hours. Transparency at its best.", rating: 5 },
  { name: "Amit Patel", flat: "C-102", quote: "Booking the clubhouse for my daughter's birthday was effortless. No more chasing the secretary!", rating: 5 },
  { name: "Sneha Kulkarni", flat: "A-507", quote: "As a working professional, I love the visitor pre-approval feature. My guests never have to wait at the gate anymore.", rating: 4 },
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

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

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
            {[
              { label: "Home", id: "hero" },
              { label: "Features", id: "features" },
              { label: "About", id: "about" },
              { label: "Contact", id: "contact" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className="text-sm text-white/60 hover:text-white tracking-wide uppercase bg-transparent border-0 cursor-pointer"
                style={{ transition: "color 0.2s ease" }}
              >
                {item.label}
              </button>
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
      <section id="hero" ref={heroRef} className="relative min-h-screen flex items-end overflow-hidden">
        <div className="absolute inset-0" style={{ transform: `translateY(${scrollY * 0.3}px)` }}>
          <video autoPlay muted loop playsInline className="w-full h-full object-cover" style={{ filter: "brightness(0.45)" }}>
            <source src="/sbm-phi-intro.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(222,47%,6%)]/70 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(222,47%,6%)] via-[hsl(222,47%,6%)]/20 to-transparent" />

        <div
          className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-[hsl(38,92%,50%)]/40 to-transparent"
          style={{ animation: "scanLine 6s ease-in-out infinite", top: "40%" }}
        />

        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-8 pb-20 pt-32">
          <div className="flex-1 max-w-[700px]">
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

            <h1
              className="font-black leading-none tracking-tight mb-4"
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: "clamp(3.5rem, 10vw, 7rem)",
                lineHeight: 0.9,
                opacity: loaded ? 1 : 0,
                transform: loaded ? "translateY(0)" : "translateY(40px)",
                transition: "opacity 0.8s ease 0.2s, transform 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.2s",
              }}
            >
              <span className="text-white block">SMART SOCIETY</span>
              <span className="font-semibold italic block" style={{ color: "hsl(38,92%,50%)", fontSize: "clamp(2rem, 6vw, 4.5rem)", lineHeight: 1.2 }}>
                management
              </span>
            </h1>

            <div
              style={{
                opacity: loaded ? 1 : 0,
                transform: loaded ? "translateY(0)" : "translateY(16px)",
                transition: "opacity 0.7s ease 0.5s, transform 0.7s ease 0.5s",
              }}
            >
              <p className="text-white/70 text-lg font-medium mt-5 mb-2">Where Living Meets Intelligence</p>
              <p className="text-white/40 text-sm tracking-[0.2em] uppercase">Efficiency · Security · Community</p>
            </div>

            <div
              className="flex gap-4 mt-8"
              style={{
                opacity: loaded ? 1 : 0,
                transform: loaded ? "translateY(0)" : "translateY(16px)",
                transition: "opacity 0.7s ease 0.7s, transform 0.7s ease 0.7s",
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
        </div>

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

      {/* ── ANIMATED STATS COUNTERS ── */}
      <StatsCounters />

      {/* ── MARQUEE ── */}
      <div
        className="relative z-10 overflow-hidden border-y"
        style={{ borderColor: "hsl(38,92%,50%,0.2)", backgroundColor: "hsl(222,47%,8%)" }}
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
      <section id="features" className="relative z-10 max-w-[1400px] mx-auto px-8 py-28">
        <div className="mb-20 section-reveal">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-px bg-[hsl(38,92%,50%)]" />
            <span className="text-[hsl(38,92%,50%)] text-xs tracking-[0.3em] uppercase">What We Offer</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h2
              className="font-black"
              style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(2.5rem, 5vw, 4rem)", lineHeight: 1, color: "white" }}
            >
              Everything your<br />
              <span style={{ color: "hsl(38,92%,50%)" }}>society needs</span>
            </h2>
            <p className="text-white/50 max-w-sm text-sm leading-relaxed">
              A fully integrated platform connecting residents, administrators, and facilities management into one intelligent ecosystem.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 rounded-2xl overflow-hidden border border-white/10">
          {features.map((f, i) => (
            <div
              key={i}
              className="feature-card group relative p-8 bg-[hsl(222,47%,7%)] hover:bg-[hsl(222,47%,10%)] section-reveal"
              style={{ transition: "background-color 0.3s ease", transitionDelay: `${i * 0.08}s` }}
            >
              <div
                className="absolute top-6 right-8 font-black text-5xl leading-none select-none"
                style={{ color: "rgba(255,255,255,0.12)", fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {String(i + 1).padStart(2, "0")}
              </div>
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
              <div
                className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-[hsl(38,92%,50%)] to-transparent"
                style={{ width: "0%", transition: "width 0.4s ease" }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ── ABOUT SECTION ── */}
      <section id="about" className="relative z-10 py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(222,47%,6%)] via-[hsl(222,47%,9%)] to-[hsl(222,47%,6%)]" />
        <div className="relative max-w-[1400px] mx-auto px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="section-reveal">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-px bg-[hsl(38,92%,50%)]" />
                <span className="text-[hsl(38,92%,50%)] text-xs tracking-[0.3em] uppercase">About Us</span>
              </div>
              <h2
                className="font-black mb-6"
                style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(2rem, 4vw, 3.5rem)", lineHeight: 1.1, color: "white" }}
              >
                Redefining how<br />
                <span style={{ color: "hsl(38,92%,50%)" }}>communities thrive</span>
              </h2>
              <p className="text-white/60 text-base leading-relaxed mb-6">
                SBM-Phi was born from a simple idea: society management shouldn't be chaotic. Built by residents, for residents, our platform digitises every aspect of community living — from bill payments to complaint resolution.
              </p>
              <p className="text-white/60 text-base leading-relaxed mb-8">
                We believe technology should bring neighbours closer, not create barriers. That's why every feature is designed with simplicity, transparency, and trust at its core.
              </p>
              <div className="flex gap-6">
                {[
                  { num: "350+", label: "Residents" },
                  { num: "12+", label: "Modules" },
                  { num: "99.9%", label: "Uptime" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="text-2xl font-black text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{s.num}</div>
                    <div className="text-white/40 text-xs tracking-wider uppercase mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="section-reveal relative">
              <div
                className="rounded-2xl overflow-hidden border border-white/10 p-1"
                style={{ background: "linear-gradient(135deg, hsl(38,92%,50%,0.1), hsl(222,47%,10%))" }}
              >
                <div className="rounded-xl bg-[hsl(222,47%,8%)] p-8 space-y-6">
                  {[
                    { title: "Our Mission", text: "To make society management effortless through smart, intuitive technology that puts residents first." },
                    { title: "Our Vision", text: "A world where every housing society operates with the efficiency and transparency of a world-class organisation." },
                    { title: "Our Values", text: "Transparency in every transaction. Security in every interaction. Community in every feature." },
                  ].map((item) => (
                    <div key={item.title} className="border-b border-white/10 pb-5 last:border-0 last:pb-0">
                      <h4 className="text-[hsl(38,92%,50%)] font-semibold text-sm uppercase tracking-wider mb-2">{item.title}</h4>
                      <p className="text-white/50 text-sm leading-relaxed">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
              {/* Decorative glow */}
              <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-[hsl(38,92%,50%)] opacity-5 blur-3xl" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-[hsl(38,92%,50%)] opacity-5 blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="relative z-10 max-w-[1400px] mx-auto px-8 py-28">
        <div className="mb-16 section-reveal">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-px bg-[hsl(38,92%,50%)]" />
            <span className="text-[hsl(38,92%,50%)] text-xs tracking-[0.3em] uppercase">Testimonials</span>
          </div>
          <h2
            className="font-black"
            style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(2rem, 4vw, 3.5rem)", lineHeight: 1, color: "white" }}
          >
            What residents<br />
            <span style={{ color: "hsl(38,92%,50%)" }}>are saying</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="section-reveal relative p-8 rounded-2xl border border-white/10 bg-[hsl(222,47%,8%)] hover:bg-[hsl(222,47%,10%)]"
              style={{ transition: "background-color 0.3s ease, transform 0.3s ease", transitionDelay: `${i * 0.1}s` }}
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-[hsl(38,92%,50%)] text-[hsl(38,92%,50%)]" />
                ))}
                {Array.from({ length: 5 - t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 text-white/20" />
                ))}
              </div>
              <p className="text-white/70 text-sm leading-relaxed mb-6 italic">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-black font-bold text-sm"
                  style={{ background: "linear-gradient(135deg, hsl(38,92%,50%) 0%, hsl(28,92%,45%) 100%)" }}
                >
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="text-white text-sm font-semibold">{t.name}</div>
                  <div className="text-white/40 text-xs">Flat {t.flat}</div>
                </div>
              </div>
              {/* Decorative corner */}
              <div className="absolute top-6 right-8 text-5xl text-white/5 font-serif leading-none select-none">"</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CONTACT SECTION ── */}
      <section id="contact" className="relative z-10 py-28">
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(222,47%,6%)] via-[hsl(222,47%,9%)] to-[hsl(222,47%,6%)]" />
        <div className="relative max-w-[1400px] mx-auto px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            <div className="section-reveal">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-px bg-[hsl(38,92%,50%)]" />
                <span className="text-[hsl(38,92%,50%)] text-xs tracking-[0.3em] uppercase">Get In Touch</span>
              </div>
              <h2
                className="font-black mb-6"
                style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(2rem, 4vw, 3.5rem)", lineHeight: 1.1, color: "white" }}
              >
                Let's build a better<br />
                <span style={{ color: "hsl(38,92%,50%)" }}>community together</span>
              </h2>
              <p className="text-white/60 text-base leading-relaxed mb-10">
                Have questions about SBM-Phi? Want to bring smart management to your society? Reach out and we'll get back to you within 24 hours.
              </p>

              <div className="space-y-6">
                {[
                  { icon: MapPin, label: "Address", value: "SBM-Phi Premium Complex, Mumbai, Maharashtra 400001" },
                  { icon: Phone, label: "Phone", value: "+91 98765 43210" },
                  { icon: Mail, label: "Email", value: "contact@sbm-phi.com" },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-4">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: "hsl(38,92%,50%,0.1)", border: "1px solid hsl(38,92%,50%,0.2)" }}
                    >
                      <item.icon className="w-4 h-4" style={{ color: "hsl(38,92%,50%)" }} />
                    </div>
                    <div>
                      <div className="text-white/40 text-xs uppercase tracking-wider mb-1">{item.label}</div>
                      <div className="text-white/80 text-sm">{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="section-reveal">
              <div className="rounded-2xl border border-white/10 bg-[hsl(222,47%,8%)] p-8">
                <h3 className="text-white font-semibold text-lg mb-6" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Send us a message
                </h3>
                <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Your Name"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[hsl(38,92%,50%)]/50"
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[hsl(38,92%,50%)]/50"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Subject"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[hsl(38,92%,50%)]/50"
                  />
                  <textarea
                    rows={4}
                    placeholder="Your Message"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[hsl(38,92%,50%)]/50 resize-none"
                  />
                  <Button
                    type="submit"
                    className="w-full rounded-full py-6 font-semibold text-sm text-black border-0"
                    style={{ background: "linear-gradient(135deg, hsl(38,92%,50%) 0%, hsl(28,92%,45%) 100%)" }}
                  >
                    Send Message <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA STRIP ── */}
      <section
        className="relative z-10 mx-8 mb-16 rounded-2xl overflow-hidden"
        style={{ background: "linear-gradient(135deg, hsl(38,92%,50%) 0%, hsl(28,92%,38%) 100%)" }}
      >
        <div className="relative max-w-[1400px] mx-auto px-12 py-16 flex flex-col md:flex-row items-center justify-between gap-8">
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
            <Button asChild className="rounded-full px-8 py-6 font-bold text-sm bg-black text-[hsl(38,92%,50%)] hover:bg-black/80 border-0">
              <Link to="/auth">Join as Resident <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-8 py-6 font-semibold text-sm text-black border-black/30 bg-white/20 hover:bg-white/30">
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

        .section-reveal {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 0.8s ease, transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .section-reveal.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .feature-card:hover > div:last-child {
          width: 60% !important;
        }
      `}</style>

      <ScrollReveal />
    </div>
  );
}

/* ── ANIMATED STATS COUNTERS ── */
function StatsCounters() {
  const counters = [
    { end: 350, suffix: "+", label: "Residents", desc: "Happy families" },
    { end: 12, suffix: "+", label: "Modules", desc: "Smart features" },
    { end: 99, suffix: "%", label: "Satisfaction", desc: "Resident approval" },
    { end: 24, suffix: "/7", label: "Support", desc: "Always available" },
  ];

  return (
    <div className="relative z-10 max-w-[1400px] mx-auto px-8 py-16">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {counters.map((c, i) => (
          <CounterCard key={i} end={c.end} suffix={c.suffix} label={c.label} desc={c.desc} delay={i * 200} />
        ))}
      </div>
    </div>
  );
}

function CounterCard({ end, suffix, label, desc, delay }: { end: number; suffix: string; label: string; desc: string; delay: number }) {
  const { count, ref } = useCountUp(end, 2000 + delay);
  return (
    <div
      ref={ref}
      className="section-reveal text-center p-6 rounded-2xl border border-white/10 bg-[hsl(222,47%,8%)]"
    >
      <div
        className="text-4xl md:text-5xl font-black text-white mb-1"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        {count}{suffix}
      </div>
      <div className="text-[hsl(38,92%,50%)] text-xs tracking-[0.2em] uppercase font-medium mb-1">{label}</div>
      <div className="text-white/35 text-xs">{desc}</div>
    </div>
  );
}

/* ── SCROLL REVEAL OBSERVER ── */
function ScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".section-reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return null;
}
