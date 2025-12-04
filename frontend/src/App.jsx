import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import ComplianceMapper from './pages/ComplianceMapper/ComplianceMapper';
import AddFramework from './pages/AddFramework';
import AvailableFrameworks from './pages/AvailableFrameworks';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          {/* Default route redirects to Add Framework */}
          <Route path="/" element={<Navigate to="/add-framework" replace />} />
          
          {/* Framework Routes */}
          <Route path="/add-framework" element={<AddFramework />} />
          <Route path="/add-framework/available-frameworks" element={<AvailableFrameworks />} />
          
          {/* Compliance Mapper Steps */}
          <Route path="/step/:stepId" element={<ComplianceMapper />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;