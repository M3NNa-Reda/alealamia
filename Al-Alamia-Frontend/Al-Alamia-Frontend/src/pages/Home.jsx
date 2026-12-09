
import Navbar from "../components/landing/Navbar";
import Hero from "../sections/Hero";
import Services from "../sections/Services";
import HowItWorks from "../sections/HowItWorks";
import CallToAction from "../sections/CallToAtion";
import Footer from "../components/landing/Footer";

function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Services />
        <HowItWorks />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}

export default Home;
