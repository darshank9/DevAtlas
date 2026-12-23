import React from "react";
import HeroSection from "../HeroSection/HeroSection";
import TopicsSection from "../HeroSection/TopicsSection";
import FeaturesSection from "../HeroSection/FeaturesSection";
import Footer from "../HeroSection/Footer";
import Chatbot from "../Chatbot/Chatbot";
import "../../styling/Home.css"

const Home = () => {
  return (
    <>
      <HeroSection />
      <TopicsSection />
      <FeaturesSection />
      <Footer />
      {/* RAG Chatbot — floats above all content */}
      <Chatbot />
    </>
  );
};

export default Home;