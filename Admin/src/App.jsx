import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import NotFound from './components/NotFound';
import { ToastProvider } from './context/ToastContext';

import Home from './components/HeroSection/Home';
import JsTopicsAdmin from './pages/JsTopicsAdmin';
import HttpTopicsAdmin from './pages/HttpTopicsAdmin';
import HtmlTagsAdmin from './pages/HtmlTagsAdmin';
import CssBasicsAdmin from './pages/CssBasicsAdmin';
import CssFlexboxAdmin from './pages/CssFlexboxAdmin';
import WebApisAdmin from './pages/WebApisAdmin';
import PdfUploadAdmin from './pages/PdfUploadAdmin';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route path="/js-topics"  element={<JsTopicsAdmin />} />
          <Route path="/http-topics" element={<HttpTopicsAdmin />} />
          <Route path="/html-tags"  element={<HtmlTagsAdmin />} />
          <Route path="/css-basics" element={<CssBasicsAdmin />} />
          <Route path="/css-flexbox" element={<CssFlexboxAdmin />} />
          <Route path="/webapis"   element={<WebApisAdmin />} />
          <Route path="/pdf-upload" element={<PdfUploadAdmin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toast />
      </ToastProvider>
    </ErrorBoundary>
  );
}
