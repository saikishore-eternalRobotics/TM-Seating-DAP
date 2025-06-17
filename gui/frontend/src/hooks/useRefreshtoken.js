import { RefreshTokenApi } from '../services/inspectionService.jsx';

const useRefreshToken = () => {

    
    const refreshToken = async () => {
        try {            
        const response = await RefreshTokenApi();        
        
        if(response?.data == 'no token present'){
            console.log(response?.data);
            
            return {accessToken:null}
        }
        else{
            const { accessToken, refreshToken } = response?.data;
            localStorage.setItem('token', accessToken); 
            return {accessToken};
        }
        } catch (error) {
            console.log('Error refreshing token:', error);
            return { accessToken: null };
        }
    };

    return refreshToken;
}

export default useRefreshToken;