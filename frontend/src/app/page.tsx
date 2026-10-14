import BankPartners from "@/components/BankPartners";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import LoanDetails from "@/components/LoanDetails";
import LoanProvision from "@/components/LoanProvision";
import LoanTypes from "@/components/LoanTypes";
import Stats from "@/components/Stats";
import Testimonials from "@/components/Testimonials";
import WhyChoose from "@/components/WhyChoose";
import GallerySection from "@/components/GallerySection";


export default function Home() {

  return (
    <main className="min-h-screen">
      <Header />
      <Hero />
      <Stats />
      <LoanTypes />
      <LoanDetails />
      <LoanProvision />
      {/* <BankPartners  /> */}
      <WhyChoose />
      <Testimonials />
      <GallerySection />
      <Footer />
    </main>
  );
}