import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './Navbar.css';
import vguard_logo from '../../assets/images/vguard_logo.webp'
import hypervise_logo from '../../assets/images/hypervise-blue-logo.png'
import {getFormattedDateTime} from '../../utils/utilsFunctions.jsx';
import { useAuth } from '../../context/AuthContext';
import { ShutdownIcon } from "../svgicons/SvgIcons.jsx";

export default function Navbar({handleFunc,title,handleShutDown}) {
  const [dateTime, setDateTime] = useState(getFormattedDateTime());
  const navigate = useNavigate();
  useEffect(() => {
    const interval = setInterval(() => {
      setDateTime(getFormattedDateTime());
    }, 1000); 

    return () => clearInterval(interval); 
  }, []);

  const {fetchUser} = useAuth();
  useEffect(() => {
    if(fetchUser){
      fetchUser();
    }
  },[])
  return (
    <div className='navbar_main'>
        <img src={hypervise_logo} alt='Hypervise' onClick={() => {title === "inspection software" ? handleFunc() : navigate('/');}} style={{cursor:'pointer'}}/>
        <p>V-GUARD BATTERY INSPECTION SYSTEM</p>
        <div className="navbar_main_img_dt">
          <p>{dateTime}</p>
          {title === "inspection software" ? <div style={{margin:'12px 8px 0px -8px',cursor:'pointer'}} onClick={handleShutDown} ><ShutdownIcon /></div> : null}
          <img src={vguard_logo} alt='V-Guard'/>
        </div>
    </div>
  )
}
