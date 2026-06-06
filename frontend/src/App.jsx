import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import LandingPage from './pages/LandingPage.jsx';
import DomainSelectionPage from './pages/DomainSelectionPage.jsx';
import ProjectGeneratorPage from './pages/ProjectGeneratorPage.jsx';
import BlueprintPage from './pages/BlueprintPage.jsx';
import SavedProjectsPage from './pages/SavedProjectsPage.jsx';
import Dashboard from './pages/Dashboard.jsx';

export default function App() {
  return (
    <Router>
      <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Background Grids & Blur Orbs */}
        <div className="pulsing-grid"></div>
        <div className="blur-orb blur-orb-cyan"></div>
        <div className="blur-orb blur-orb-purple"></div>

        {/* Global Navigation */}
        <Navbar />

        {/* Page Views Container */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/select-domains" element={<DomainSelectionPage />} />
            <Route path="/projects" element={<ProjectGeneratorPage />} />
            <Route path="/blueprint/:id" element={<BlueprintPage />} />
            <Route path="/saved-projects" element={<SavedProjectsPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
