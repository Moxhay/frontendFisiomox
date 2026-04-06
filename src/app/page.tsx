import {
  Header,
  HeroSection,
  ServicesSection,
  TeamSection,
  TestimonialsSection,
  ContactSection,
  Footer,
} from '@/components/home';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <HeroSection />
      <ServicesSection />
      <TeamSection />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
