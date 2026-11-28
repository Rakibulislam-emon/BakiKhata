"use client";

import { Features } from "./Features";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { MegaCTA } from "./MegaCTA";
import { Navbar } from "./Navbar";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <MegaCTA />
      </main>
      <Footer />
    </div>
  );
}
