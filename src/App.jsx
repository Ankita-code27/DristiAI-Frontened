import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ScreeningFlowProvider } from './context/ScreeningFlowContext';
import { ConnectivityProvider } from './context/ConnectivityContext';
import AppShell from './components/AppShell';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import NewScreening from './pages/NewScreening';
import ScreeningResults from './pages/ScreeningResults';
import XAIExplanation from './pages/XAIExplanation';
import ReviewScreening from './pages/ReviewScreening';
import ReferralForm from './pages/ReferralForm';
import Referrals from './pages/Referrals';
import Patients from './pages/Patients';
import PatientDetail from './pages/PatientDetail';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <ConnectivityProvider>
          <ScreeningFlowProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route element={<AppShell />}>
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="screening/new" element={<NewScreening />} />
                  <Route path="screening/results/:id" element={<ScreeningResults />} />
                  <Route path="screening/results/:id/explanation" element={<XAIExplanation />} />
                  <Route path="screening/results/:id/review" element={<ReviewScreening />} />
                  <Route path="referrals/new" element={<ReferralForm />} />
                  <Route path="referrals" element={<Referrals />} />
                  <Route path="patients" element={<Patients />} />
                  <Route path="patients/:id" element={<PatientDetail />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="reports" element={<Navigate to="/analytics" replace />} />
                  <Route path="settings" element={<Settings />} />
                </Route>
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </BrowserRouter>
          </ScreeningFlowProvider>
        </ConnectivityProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
