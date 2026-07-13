import { Toaster } from "react-hot-toast";
import { MotionConfig } from "framer-motion";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ScaleSection from "@/components/ScaleSection";
import About from "@/components/About";
import Products from "@/components/Products";
import Partners from "@/components/Partners";
import Services from "@/components/Services";
import Stores from "@/components/Stores";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { defaultTransition } from "@/lib/animations";

function Home() {
  return (
    <MotionConfig reducedMotion="user" transition={defaultTransition}>
      <div className="min-h-screen bg-[#0a0a0a]">
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#141414",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.1)",
            },
          }}
        />
        <Navbar />
        <main>
          <Hero />
          <ScaleSection />
          <About />
          <Products />
          <Partners />
          <Services />
          <Stores />
          <Contact />
        </main>
        <Footer />
        <WhatsAppButton />
      </div>
    </MotionConfig>
  );
}

export default Home;
