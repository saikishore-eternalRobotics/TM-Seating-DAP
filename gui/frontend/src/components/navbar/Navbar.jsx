import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './Navbar.css';
import vguard_logo from '../../assets/images/vguard_logo.webp'
import hypervise_logo from '../../assets/images/hypervise-blue-logo.png'
import {getFormattedDateTime} from '../../utils/utilsFunctions.jsx';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [dateTime, setDateTime] = useState(getFormattedDateTime());
  useEffect(() => {
    const interval = setInterval(() => {
      setDateTime(getFormattedDateTime());
    }, 1000); 

    return () => clearInterval(interval); 
  }, []);

  const navigate = useNavigate();
  const {fetchUser} = useAuth();
  useEffect(() => {
      fetchUser();
  },[navigate])
  return (
    <div className='navbar_main'>
        <img src={hypervise_logo} alt='Hypervise'/>
        <p>V-GUARD BATTERY INSPECTION SYSTEM</p>
        <div className="navbar_main_img_dt">
          <p>{dateTime}</p>
          <img src={vguard_logo} alt='V-Guard'/>
        </div>
    </div>
  )
}
