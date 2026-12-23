import HeroSection from "./HeroSection";
import PdfUploadSection from "./PdfUploadSection";
import TopicsSection from "./TopicsSection";
import FeaturesSection from "./FeaturesSection";
import Footer from "./Footer";
import Chatbot from "../Chatbot/Chatbot";
import "../../styling/Home.css"

const Home = () => {
  return (
    <>
      <HeroSection />
      <PdfUploadSection />
      <TopicsSection />
      <FeaturesSection />
      <Footer />
      {/* RAG Chatbot — floats above all content */}
      <Chatbot />
    </>
  );
};

export default Home;