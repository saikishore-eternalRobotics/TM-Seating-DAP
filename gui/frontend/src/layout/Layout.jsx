import { Outlet } from 'react-router-dom';
import Navbar from '../components/navbar/Navbar.jsx';
import Sidebar from '../components/sidebar/Sidebar.jsx';
import './Layout.css';
import useROS from "../hooks/useRos.js";


const Layout = () => {
  const { publishShutdown, isConnected } = useROS();
  const handleShutDownPublish = () => {
    if (isConnected) {
      publishShutdown(true);
    }
  }
  return (
  <div>
    <Sidebar />
    <div>
      <Navbar handleShutDown={handleShutDownPublish} />
      <div className='layout_main_content'>
        <Outlet />
      </div>
    </div>
  </div>
  )
};

export default Layout;