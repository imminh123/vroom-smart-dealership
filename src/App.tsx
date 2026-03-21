import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import './App.css'
import { applyAppTheme, aurixHighlightColors, aurixSecondaryColors } from './lib/theme'
import { QuoteProvider } from './contexts/QuoteContext'
import { ChatProvider } from './contexts/ChatContext'
import { ConfigurationProvider } from './contexts/ConfigurationContext'
import { TextEditProvider } from './contexts/TextEditContext'
import { Dashboard } from './pages/Dashboard'
import { Quote } from './pages/Quote'
import { Specifications } from './pages/Specifications'
import { ModelSelector } from './pages/ModelSelector'
import { LegacyModelSelector } from './pages/LegacyModelSelector'
import { trackPageView } from './lib/analytics'

function AppRoutes() {
  const location = useLocation();

  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname, location.search]);

  return (
    <Routes>
      <Route path="/" element={<ModelSelector />} />
      <Route path="/models" element={<Navigate to="/" replace />} />
      <Route path="/showroom" element={<LegacyModelSelector />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/quote" element={<Quote />} />
      <Route path="/specifications" element={<Specifications />} />
    </Routes>
  );
}

function App() {
  useEffect(() => {
    applyAppTheme(aurixHighlightColors, aurixSecondaryColors)
  }, [])

  return (
    <BrowserRouter>
      <QuoteProvider>
        <ConfigurationProvider>
          <TextEditProvider>
            <ChatProvider>
              <AppRoutes />
            </ChatProvider>
          </TextEditProvider>
        </ConfigurationProvider>
      </QuoteProvider>
    </BrowserRouter>
  )
}

export default App
