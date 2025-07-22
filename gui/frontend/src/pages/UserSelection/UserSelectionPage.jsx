import './UserSelectionPage.css';
import hypervise_login from '../../assets/images/hypervise_login.png';
import {useNavigate} from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Card from '../../components/cards/Card.jsx';
import { useEffect } from 'react';

export default function UserSelectionPage() {
    const navigate = useNavigate();
    const {fetchUser} = useAuth();
    useEffect(() => {
        if (fetchUser) {
            fetchUser();
        }
    },[])
  return (
    <div className='userselectionpage_main'>
        <div className='userselectionpage_main_left'>
            <img src={hypervise_login} alt='Hypervise' className='userselectionpage_main_left_img'/>
        </div>
        <div className='userselectionpage_main_right'>
            <Card title="Hi There!" value="Please select the required screen to continue" parentClassName="userselectionpage_main_right_title_text" childClassName="userselectionpage_main_right_title" childClassName2="userselectionpage_main_right_text"/>
            <div className='userselectionpage_main_right_btns'>
                <button className='userselectionpage_main_right_btn' onClick={() => navigate(`/inspection/${"Load Recipe"}`)}>Inspection Software</button>
                <div className='userselectionpage_main_right_line'></div>
                <button className='userselectionpage_main_right_btn' onClick={() => navigate('/overview')}>Analytics Dashboard</button>
                <div className='userselectionpage_main_right_line'></div>
                <button className='userselectionpage_main_right_btn' onClick={() => navigate(`/inspection/${"Data Collection Mode"}`)}>Data Collection</button>
            </div>
        </div>
    </div>
  )
}
