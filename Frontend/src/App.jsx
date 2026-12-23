import { Routes, Route } from "react-router-dom";
import "./App.css";
import Navbar from "./components/Navbar/Navbar";
import ErrorBoundary from "./components/ErrorBoundary";
import NotFound from "./components/NotFound";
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
import WebAPIs from "./reference/Web_API's/WebAPIs";
import { ThemeProvider } from './context/ThemeContext';
import Home from "./components/HeroSection/Home";

// --- JavaScript Section Imports ---
import JSLayout from "./reference/JS/JSLayout";
import JSOverview from "./reference/JS/JSOverview";
import DocPage from "./reference/JS/DocPage";

// --- HTTP Section Imports ---
import HTTPLayout from "./reference/HTTP/HTTPLayout";
import HTTPOverview from "./reference/HTTP/HTTPOverview";
import HTTPDocPage from "./reference/HTTP/HTTPDocPage";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Navbar />

      <Routes>
        {/* Main Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={<Profile />} />

        {/* HTML Reference */}
        <Route path="/reference/html" element={<HtmlReference />} />

        {/* CSS Reference Routes */}
        <Route path="/reference/css" element={<CSSPage />} />
        <Route path="/reference/css/basics" element={<CSSBasics />} />
        <Route path="/reference/css/flexbox" element={<CSSFlexbox />} />
        <Route path="/reference/css/grid" element={<CSSGrid />} />
        <Route path="/reference/css/animations" element={<CSSAnimations />} />
        <Route path="/reference/css/responsive" element={<CSSResponsiveDesign />} />

        {/* --- JAVASCRIPT SECTION --- */}
        <Route path="/javascript" element={<JSLayout />}>
          {/* Main Grid Menu */}
          <Route index element={<JSOverview />} />
          {/* Dynamic Content Pages */}
          <Route path=":slug" element={<DocPage />} />
        </Route> {/* ⚠️ Crucial: This tag closes the JS section */}

        {/* --- HTTP SECTION --- */}
        <Route path="/http" element={<HTTPLayout />}>
           {/* Main Grid Menu */}
           <Route index element={<HTTPOverview />} />
           {/* Dynamic Content Pages */}
           <Route path=":slug" element={<HTTPDocPage />} />
        </Route>

        <Route path="/reference/apis" element={<WebAPIs />} />
        <Route path="*" element={<NotFound />} />

      </Routes>
    </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;