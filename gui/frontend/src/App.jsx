import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { ToastContainer } from 'react-toastify';


const Overview = lazy(() => import('./pages/Overview/Overview.jsx'));
const Analytics = lazy(() => import('./pages/Analytics/Analytics.jsx'));
const Reports = lazy(() => import('./pages/Reports/Reports.jsx'));
const Configure = lazy(() => import('./pages/Configure/Configure.jsx'));
const Inspection = lazy(() => import('./pages/Inspection/Inspection.jsx'));
const InspectionPage = lazy(() => import('./pages/InspectionPage/InspectionPage.jsx'));
const InspectionsData = lazy(() => import('./pages/InspectionsData/InspectionsData.jsx'));


import Layout from './layout/Layout.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import DataCollectionPage from './pages/DataCollectionPage.jsx';
import DataCollectionCameraDetails from './pages/DataCollectionCameraDetails.jsx';
const UserSelectionPage = lazy(() => import('./pages/UserSelection/UserSelectionPage.jsx'));
const Login = lazy(() => import('./pages/Authentication/Login/Login.jsx'));

export default function App() {
  return (
    <>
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
            <Route path="/inspection/:type" element={<Inspection />} />
            <Route path="/" element={<UserSelectionPage />} />
            <Route path='/inspectionpagesoftware/:data' element={<InspectionPage />} />      
            <Route path='/inspectionpagesoftware/data/:title/:paramsData' element={<InspectionsData />} />
            <Route path="/data-collection-page" element={<DataCollectionPage/>}/> 
            <Route path="/data-collection-camera-details/:id" element={<DataCollectionCameraDetails/>}/>  
          </Routes>
        </Suspense>
      </AuthProvider>
    </Router>
    <ToastContainer position="bottom-right" newestOnTop={true}/>
</>
  );
}
