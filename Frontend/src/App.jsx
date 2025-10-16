import { Routes, Route } from "react-router-dom";
import "./App.css";
import Navbar from "./components/Navbar/Navbar";
import HeroSection from "./components/HeroSection/HeroSection";
import Login from "./auth/Login";
import Signup from "./auth/SignUp";
import Profile from "./pages/Profile";
import HtmlReference from "./reference/HtmlReference";
import CSSPage from "./reference/CSS/CSSPage";
import CSSBasics from "./reference/CSS/CSSBasics";
import CSSFlexbox from "./reference/CSS/CSSFlexbox";
import CSSGrid from "./reference/CSS/CSSGrid";
import CSSAnimations from "./reference/CSS/CSSAnimations";
import CSSResponsiveDesign from "./reference/CSS/CSSResponsiveDesign";
import { ThemeProvider } from './context/ThemeContext'; // Make sure path is correct

function App() {
  return (
    <ThemeProvider>
      <Navbar />

      <Routes>
        <Route path="/" element={<HeroSection />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/reference/html" element={<HtmlReference />} />
        <Route path="/reference/css" element={<CSSPage />} />
        <Route path="/reference/css/basics" element={<CSSBasics />} />
        <Route path="/reference/css/flexbox" element={<CSSFlexbox />} />
        <Route path="/reference/css/grid" element={<CSSGrid />} />
        <Route path="/reference/css/animations" element={<CSSAnimations />} />
        <Route path="/reference/css/responsive" element={<CSSResponsiveDesign />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
