import { createContext, useContext, useEffect, useState } from 'react';
import { AuthorizeApi } from '../services/inspectionService.jsx';
import useRefreshToken from '../hooks/useRefreshtoken.js'; 
import { useNavigate, useLocation } from 'react-router-dom';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const refreshToken = useRefreshToken();
    const navigate = useNavigate();
    const location = useLocation()

    const fetchUser = async () => {
        try{
            const token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
            if(token) {
                const res= await AuthorizeApi(token)
                console.log("authcontext",res);
                
                if(res?.data === "Token Expired"){
                    const { accessToken } = await refreshToken();
                    if (accessToken) {
                        await fetchUser(); 
                    } else {
                        navigate('/login');
                    }
                }
                else if (res?.data === 'no token present' || res?.data === 'User logged out') {
                    navigate('/login');
                } else {
                    if(location.pathname.includes('/') || location.pathname.includes('/inspection')){
                        setUser(res?.data[0]);
                    }
                    else{                        
                        if(res?.data[0]?.access === "Super Admin"){
                            setUser(res?.data[0]);
                        }
                        else{
                            navigate('/login');
                        }
                    }
                }
            }
            else{
                navigate('/login');
            }
        }catch (err) { 
            console.log('Auth error:', err);
            navigate('/login');
        }
    }

  return (
    <AuthContext.Provider value={{ user,fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
