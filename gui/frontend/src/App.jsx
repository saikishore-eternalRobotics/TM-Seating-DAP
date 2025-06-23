import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';

const Overview = lazy(() => import('./pages/Overview/Overview.jsx'));
const Analytics = lazy(() => import('./pages/Analytics/Analytics.jsx'));
const Reports = lazy(() => import('./pages/Reports/Reports.jsx'));
const Configure = lazy(() => import('./pages/Configure/Configure.jsx'));
const Inspection = lazy(() => import('./pages/Inspection/Inspection.jsx'));
const InspectionPage = lazy(() => import('./pages/InspectionPage/InspectionPage.jsx'));
const InspectionDataPage = lazy(() => import('./pages/InspectionData/InspectionDataPage.jsx'));


import Layout from './layout/Layout.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
const UserSelectionPage = lazy(() => import('./pages/UserSelection/UserSelectionPage.jsx'));
const Login = lazy(() => import('./pages/Authentication/Login/Login.jsx'));

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Suspense fallback={<div>Loading...</div>}>
          <Routes>
            <Route path="/login" element={ <Login /> } />
            <Route element={<Layout />}>
              <Route path="/overview" element={<Overview />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/configure" element={<Configure />} />
              <Route path="/inspectionpage/:data" element={<InspectionPage />} />
            </Route>
            <Route path="/inspection" element={<Inspection />} />
            <Route path="/" element={<UserSelectionPage />} />
            <Route path='/inspectionpagesoftware/:data' element={<InspectionPage />} />      
                        <Route path='/inspectionpagesoftware/data/:title' element={<InspectionDataPage />} />    

          </Routes>
        </Suspense>
      </AuthProvider>
    </Router>
  );
}
