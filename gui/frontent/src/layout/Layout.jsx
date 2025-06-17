import { Outlet } from 'react-router-dom';
import Navbar from '../components/navbar/Navbar.jsx';
import Sidebar from '../components/sidebar/Sidebar.jsx';
import './Layout.css';

const Layout = () => (
  <div>
    <Sidebar />
    <div>
      <Navbar />
      <div className='layout_main_content'>
        <Outlet />
      </div>
    </div>
  </div>
);

export default Layout;