import { SignoutButton } from "../buttons/Button.jsx";
import './Sidebar.css'
import { useNavigate, useLocation } from "react-router-dom";
import {sidebar_data} from '../../utils/initialData.jsx';
import { LogoutApi } from "../../services/inspectionService.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Sidebar() {

  const {user} = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleActivePage = (page) => {
    navigate(`/${page}`);
  }

  const handleLogout = async() => {
    try{
      const res = await LogoutApi();
      console.log("logout response",res);
    }catch(e){
      console.log("error logging out",e)
    }finally{
      localStorage.removeItem('token');
      navigate('/login');
    }
  }

    return (
    <div className="sidebar_main">
      <div className="sidebar_main_top">
        {sidebar_data?.map((data, index) => {
          const isActive = location.pathname === `/${data.path}`; 
          return (
            <div
              key={index}
              className={`sidebar_main_top_item${isActive ? ' sidebar_main_top_item_active' : ''}`}
              onClick={() => handleActivePage(data.path)}
            >
              {data.svg}
              <p>{data.name}</p>
            </div>
          );
        })}
      </div>
      <SignoutButton handleFunc={handleLogout} title="Signout" />
    </div>
    );
}
