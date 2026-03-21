import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import './App.css'
import { applyAppTheme, aurixHighlightColors, aurixSecondaryColors } from './lib/theme'
import { QuoteProvider } from './contexts/QuoteContext'
import { ChatProvider } from './contexts/ChatContext'
import { ConfigurationProvider } from './contexts/ConfigurationContext'
import { TextEditProvider } from './contexts/TextEditContext'
import { ProfileProvider } from './contexts/ProfileContext'
import { Dashboard } from './pages/Dashboard'
import { Quote } from './pages/Quote'
import { Specifications } from './pages/Specifications'
import { ModelSelector } from './pages/ModelSelector'
import { LegacyModelSelector } from './pages/LegacyModelSelector'
import { Recommendations } from './pages/Recommendations'
import { ConciergePlayground } from './pages/ConciergePlayground'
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
      <Route path="/recommendations" element={<Recommendations />} />
      <Route path="/showroom" element={<Recommendations />} />
      <Route path="/showroom-legacy" element={<LegacyModelSelector />} />
      <Route path="/concierge" element={<ConciergePlayground />} />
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
          <ProfileProvider>
            <TextEditProvider>
              <ChatProvider>
                <AppRoutes />
              </ChatProvider>
            </TextEditProvider>
          </ProfileProvider>
        </ConfigurationProvider>
      </QuoteProvider>
    </BrowserRouter>
  )
}

export default App
