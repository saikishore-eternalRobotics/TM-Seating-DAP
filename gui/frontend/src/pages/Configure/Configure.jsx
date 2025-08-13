import './Configure.css'
import { use, useEffect, useMemo } from 'react';
import {PageHeaders,BoxHeader, Pagination} from '../../components/cards/Card.jsx';
import { CommonButton, SearchButton } from '../../components/buttons/Button.jsx';
import { EditSvg, AddSvg} from '../../components/svgicons/SvgIcons.jsx';
import { shifts_timings,users_headers, users_data, models_headers,models_data, user_fields} from '../../utils/initialData.jsx';
import Table from '../../components/tables/Table.jsx';
import { useState } from 'react';
import Popup from '../../components/popup/Popup.jsx';
import { message } from 'antd';
import { AddBatteryApi, EditBatteryApi, DeleteBatteryApi, GetBatteriesApi, GetShiftsApi, GetUsersApi, AddUsersApi,EditUsersApi,DeleteUsersApi,EditShiftsApi } from '../../services/inspectionService.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import useRefreshToken from '../../hooks/useRefreshtoken.js';

export default function Configure() {

  const user = useAuth();  
  const refreshToken = useRefreshToken();  
  const navigate = useNavigate();
  const [usersPage,setUsersPage] = useState(0)
   const handleUsersPageChange = (direction) =>{
      if (direction === 'prev') {
        setUsersPage(usersPage - 1)
      } else if (direction === 'next') {
        setUsersPage(usersPage + 1)
      }else{
        setUsersPage(direction)
      }
    }
  
    const [usersGoToNumber,setUsersGoToNumber] = useState('')
    const handleUsersGoToNumberChange = (number) => {
      setUsersGoToNumber(number);
    }


   const [modelsPage,setModelsPage] = useState(0)
   const handleModelsPageChange = (direction) =>{
      if (direction === 'prev') {
        setModelsPage(modelsPage - 1)
      } else if (direction === 'next') {
        setModelsPage(modelsPage + 1)
      }else{
        setModelsPage(direction)
      }
    }
  
    const [modelsGoToNumber,setModelsGoToNumber] = useState('')
    const handleModelsGoToNumberChange = (number) => {
      setModelsGoToNumber(number);
    }
  


    const [dataPopUp,setDataPopUp] = useState(false)
    const [popupTitle,setPopupTitle] = useState('')
    
    const [tableUsersData,setTableUsersData] = useState([])
    const [usersData,setUsersData] = useState(user_fields)
    const [deleteUserData,setDeleteUserData] = useState({})

    const [tableBatteriesData,setTableBatteriesData] = useState([])
    const [batteriesData,setBatteriesData] = useState({})

    const [inputErrors, setInputErrors] = useState({});

    const handleUsersPageChangeOnGoToNumberChange = (event) => {
      event.preventDefault();
      const pageValue = usersGoToNumber ? parseInt(usersGoToNumber) > Math.ceil(tableUsersData.length / 5) ? Math.ceil(tableUsersData.length / 5) - 1 : parseInt(usersGoToNumber) < 1 ? 0 : parseInt(usersGoToNumber) - 1 : 0
      setUsersPage(pageValue);
    };

    const handleModelsPageChangeOnGoToNumberChange = (event) => {
      event.preventDefault();
      const pageValue = modelsGoToNumber ? parseInt(modelsGoToNumber) > Math.ceil(tableBatteriesData.length / 5) ? Math.ceil(tableBatteriesData.length / 5) - 1 : parseInt(modelsGoToNumber) < 1 ? 0 : parseInt(modelsGoToNumber) - 1 : 0
      setModelsPage(pageValue);
    };

    const [shiftData,setShiftData] = useState([])
    const [updatedShiftData,setUpdatedShiftData] = useState(shifts_timings)
    const handleShiftTimeChange = (id, field, value) => {
      setUpdatedShiftData((prev) =>
        prev.map((shift) =>
          shift.id === id ? { ...shift, [field]: value } : shift
        )
      );
    };


    const handleChangeDataPopup = (title,item) =>{
      setPopupTitle(title)
      setDataPopUp(true)
      console.log(item);
      if(title === "Edit Shift Timings"){
        const mappedShifts = shifts_timings.map((defaultShift) => {
        const matched = shiftData.find((s) => s.id === defaultShift.id);
          return {
            ...defaultShift,
            fromTime: matched?.from_time || "",
            toTime: matched?.to_time || "",
          };
        });
        setUpdatedShiftData(mappedShifts);
      }
      if (item) {
        if(title === "Edit User"){
          const updatedFields = user_fields.map((field) => {
            if (field.key === "password") {
              return { ...field, value: "" }; 
            }
            return {
              ...field,
              value: item[field.key] || (field?.type === "select" ? null : ""),
            };
          });
          updatedFields.push({
            key: "oldMail",
            value: item.email || "",
          });
          updatedFields.push({
            key: "oldUsername",
            value: item.username || "",
          });
          updatedFields.push({
            key: "oldAccess",
            value: item.access || "",
          });
          setUsersData(updatedFields);
        }
        else if(title === "Delete User"){
            setDeleteUserData(item)
        }else if(title === "Edit Battery"){
          const updatedFields = {...item,"old_customer_name":item?.customer_name,"old_model_number":item?.model_number,"old_model_type":item?.model_type,"old_cam_1":item?.cam_1,"old_cam_2":item?.cam_2,"old_cam_3":item?.cam_3}
          setBatteriesData(updatedFields);
        }
        else if(title === "Delete Battery"){
          setBatteriesData(item)
        } 
      } 
    }
    
    useEffect(() => {
      const fetchConfigureData = async () => {
        try {
          let token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
          if(!token){
            navigate('/login');
            return
          }
          let shiftsdata = await GetShiftsApi(token);
          if(shiftsdata?.data === "Token Expired"){
            const { accessToken } = await refreshToken();
            if (accessToken) {
              shiftsdata = await GetShiftsApi(accessToken);
              if (shiftsdata?.data === 'no token present' || shiftsdata?.data === "Access Denied") {
                navigate('/login');
                return
              }
            } else {
                navigate('/login');
                return
            }
          }else if (shiftsdata?.data === 'no token present' || shiftsdata?.data === "Access Denied") {
            navigate('/login');
            return
          }
          setShiftData(shiftsdata?.data);
          token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
          if(!token){
            navigate('/login');
            return
          }
          let usersdata = await GetUsersApi(token);
          if(usersdata?.data === "Token Expired"){
            const { accessToken } = await refreshToken();
            if (accessToken) {
              usersdata = await GetUsersApi(accessToken);
              if (usersdata?.data === 'no token present' || usersdata?.data === "Access Denied") {
                navigate('/login');
                return
              }
            } else {
                navigate('/login');
                return
            }
          }else if (usersdata?.data === 'no token present' || usersdata?.data === "Access Denied") {
            navigate('/login');
            return
          }
          setTableUsersData(usersdata?.data);
          token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
          if(!token){
            navigate('/login');
            return
          }
          let batteriesdata = await GetBatteriesApi(token);
          if(batteriesdata?.data === "Token Expired"){
            const { accessToken } = await refreshToken();
            if (accessToken) {
              batteriesdata = await GetBatteriesApi(accessToken);
              if (batteriesdata?.data === 'no token present' || batteriesdata?.data === "Access Denied") {
                navigate('/login');
                return
              }
            } else {
                navigate('/login');
                return
            }
          }else if (batteriesdata?.data === 'no token present' || batteriesdata?.data === "Access Denied") {
            navigate('/login');
            return
          }
          setTableBatteriesData(batteriesdata?.data);
          console.log(shiftsdata?.data,usersdata?.data,batteriesdata?.data);
        } catch (error) {
          console.error('Error fetching configure data:', error);
        }
      }
      fetchConfigureData()
    }, []);

    const handleShiftSubmit = async() => {
      const hasValidTime = updatedShiftData.some(
        (shift) => shift.fromTime.trim() !== "" || shift.toTime.trim() !== ""
      );
      if (!hasValidTime) {
        message.error("Please enter at least one valid time.");
        return;
      }
      console.log(updatedShiftData);
      
       try{
          const token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
          if(!token){
            navigate('/login');
            return
          }
          const result = await EditShiftsApi(updatedShiftData,token);
          if(result?.data === "Token Expired"){
            const { accessToken } = await refreshToken();
            if (accessToken) {
                await handleShiftSubmit(); 
                return
            } else {
                navigate('/login');
                return
            }
          }
          else if (result?.data === 'no token present' || result?.data === "Access Denied") {
            navigate('/login');
            return
          }
          else if(result?.data === "Updating Shifts successful"){
            message.success("Shifts updated successfully");
            const cleanedShiftData = updatedShiftData.map(({ id, shift, fromTime, toTime }) => ({
              id,
              shift,
              from_time: fromTime,
              to_time: toTime,
            }));
            setShiftData(cleanedShiftData);            
            setDataPopUp(false);
          }else{
            message.error(result?.data);
          }
          console.log(result?.data);
        }catch(error){
          console.log(error);
        } 
    };

    
    const handleShiftCancel = () => {
      setDataPopUp(false)
      setUpdatedShiftData(shifts_timings)
    }

    const handleUserInputChange = (key, value) => {
      setUsersData((prev) =>
        prev.map((field) =>
          field.key === key ? { ...field, value } : field
        )
      );

      setInputErrors((prev) => ({
        ...prev,
        [key]: "",
      }));
    };

    const handleUserCancel = () => {
      setDataPopUp(false)
      setUsersData(user_fields)
      setInputErrors({})
    }

    const handleUserSubmit = async() => {      
      const token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
      if(!token){
        navigate('/login');
        return
      }
      const errors = {};
      usersData.forEach((field) => {
        if (!field?.value || field?.value?.trim() === "") {
          errors[field.key] = `${field.name} is required`;
        }
      });
      setInputErrors(errors);
      if(Object.keys(errors).length === 0){
        let userPayload = usersData.reduce((acc, field) => {
          acc[field.key] = field.value;
          return acc;
        }, {});

        if (userPayload.password) {
          userPayload.password = btoa(userPayload.password);
        }

        userPayload = {
          ...userPayload,
          user: user?.user?.username
        };
        console.log(userPayload);
        try{
          const result = await AddUsersApi(userPayload,token);
          if(result?.data === "Token Expired"){
            const { accessToken } = await refreshToken();
            if (accessToken) {
                await handleUserSubmit(); 
                return
            } else {
                navigate('/login');
                return
            }
          }
          else if (result?.data === 'no token present' || result?.data === 'User logged out' || result?.data === "Access Denied") {
            navigate('/login');
            return
          }
          else if(result.data === "User already exists"){
            message.error("User that you want to create already exists");
          }else if(result.data === "User Registered"){
            message.success("User created successfully");
            const usersdata = [...tableUsersData,userPayload]
            setTableUsersData(usersdata)
            setUsersData(user_fields)
            setInputErrors({})
          }else{
            message.error(result?.data);
          }
          console.log(result?.data);
        }catch(error){
          console.log(error);
        } 
      }
      else{
        return
      }
    }
    
    const handleUserEditSubmit = async() => {
      const token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
      if(!token){
        navigate('/login');
        return
      }
      const errors = {};
      usersData.forEach((field) => {
        if (field.key !== "password" && (!field?.value || field?.value?.trim() === "")) {
          errors[field.key] = `${field.name} is required`;
        }
      });
      setInputErrors(errors);
      if(Object.keys(errors).length === 0){
        let userPayload = usersData.reduce((acc, field) => {
          acc[field.key] = field.value;
          return acc;
        }, {});

        if (userPayload.password) {
          userPayload.password = btoa(userPayload.password);
        }

        userPayload = {
          ...userPayload,
          user: user?.user?.username
        };
        console.log(userPayload);
        if(userPayload?.oldMail === userPayload?.email && userPayload?.oldUsername === userPayload?.username && userPayload?.oldAccess === userPayload?.access && userPayload?.password === ''){
          setDataPopUp(false)
          setUsersData(user_fields)
          return;
        }
        try{
          let result = await EditUsersApi(userPayload,token);
          if(result?.data === "Token Expired"){
            const { accessToken } = await refreshToken();
            if (accessToken) {
                await handleUserEditSubmit(); 
                return
            } else {
                navigate('/login');
                return
            }
          }
          else if (result?.data === 'no token present' || result?.data === "Access Denied") {
            navigate('/login');
            return
          }
          else if(result.data === "User already exists"){
            message.error("User that you edited already exists");
          }else if(result.data === "User not found"){
            message.error("User not found");
          }else if(result.data === "User Details have been changed successfully"){
            message.success(result?.data);
            let userdata = await GetUsersApi(token);
            if(userdata?.data === "Token Expired"){
              const { accessToken } = await refreshToken();
              if (accessToken) {
                  userdata = await GetUsersApi(accessToken);
              } else {
                  navigate('/login');
                  return
              }
            }
            else if (userdata?.data === 'no token present' || userdata?.data === "Access Denied") {
              navigate('/login');
              return
            }
            setTableUsersData(userdata?.data)
            setDataPopUp(false)
            setUsersData(user_fields)
            setInputErrors({})
          }else{
            message.error(result?.data);
          }
          console.log(result?.data);
        }catch(error){
          console.log(error);
        } 
      }
    }

    const handleDeleteUser = async() => {
      const token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
      console.log(token);
      
      if(!token){
        navigate('/login');
        return
      }
      console.log(deleteUserData.email,user?.user?.email);
      
      if(deleteUserData.email === user?.user?.email){
        message.error("You cannot delete your own account");
        return
      }
      try{

        const result = await DeleteUsersApi({email:deleteUserData.email},token);
        if(result?.data === "Token Expired"){
          const { accessToken } = await refreshToken();
          if (accessToken) {
              await handleDeleteUser(); 
              return
          } else {
              navigate('/login');
              return
          }
        }
        else if (result?.data === 'no token present' || result?.data === "Access Denied") {
          navigate('/login');
          return
        }
        else if (result?.data === "User not found"){
          message.error("User not found");
        }
        else if(result?.data === "User Deleted"){
          message.success("User deleted successfully");
          let userdata = await GetUsersApi(token);
          if(userdata?.data === "Token Expired"){
            const { accessToken } = await refreshToken();
            if (accessToken) {
                userdata = await GetUsersApi(accessToken);
            } else {
                navigate('/login');
                return
            }
          }
          else if (userdata?.data === 'no token present' || userdata?.data === "Access Denied") {
            navigate('/login');
            return
          }
          setTableUsersData(userdata?.data)
          setUsersData(user_fields)
          setInputErrors({})
          setDataPopUp(false)
        }else{
          message.error(result?.data);
        }
        console.log(result?.data);
        
      }catch(error){
        console.log(error);
      }
    }

    const [usersSearchValue,setUsersSearchValue] = useState('')
    const handleUsersSearchChange = (value) => {
      setUsersSearchValue(value)
      setUsersPage(0)
    }
  
    const usersFilteredData = useMemo(() => {
      if (!usersSearchValue.trim()) return tableUsersData;
      return tableUsersData.filter(item =>
        item.email?.toString().toLowerCase().includes(usersSearchValue.toLowerCase())
      );
    }, [usersSearchValue, tableUsersData]);


    const handleBatteriesCancel = () => {
      setDataPopUp(false)
      setBatteriesData({})
      if(popupTitle === "Edit Battery" || popupTitle === "Add Battery"){
        setInputErrors({})
      }
    }

  const handleBatteriesInputChange = (key, value) => {
    if (key.includes('.')) {
      const [key1, key2] = key.split('.');

      setBatteriesData(prev => ({
        ...prev,
        [key1]: {
          ...prev[key1],
          [key2]: value,
        },
      }));

      setInputErrors(prev => ({
        ...prev,
        [key1]: {
          ...prev[key1],
          [key2]: "",
        },
      }));
    } else {
      setBatteriesData(prev => ({
        ...prev,
        [key]: value,
      }));

      setInputErrors(prev => ({
        ...prev,
        [key]: "",
      }));
    }
  };

  const toNumber = (val) => (typeof val === 'string' && !isNaN(val) ? Number(val) : val);
    
  const handleBatteriesSubmit = async() => {
    const token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
    if(!token){
      navigate('/login');
      return
    }
    const errors = {};
    const requiredFields = {
      customer_name: "Customer Name",
      model_number: "Model Number",
      model_type: "Model Type",
      cam_1: {positive:"Cam 1 Positive Count",negative:"Cam 1 Negative Count",separator:"Cam 1 Separator Count"},
      cam_2: {positive:"Cam 2 Positive Count",negative:"Cam 2 Negative Count",separator:"Cam 2 Separator Count"},
      cam_3: {positive:"Cam 3 Positive Count",negative:"Cam 3 Negative Count",separator:"Cam 3 Separator Count"},
    };

    for (const key in requiredFields) {
      if (key === "cam_1" || key === "cam_2" || key === "cam_3") {
        const camData = batteriesData[key];
        if (!camData || typeof camData !== 'object') {
          errors[key] = {};
          for (const key2 in requiredFields[key]) {
            errors[key][key2] = `${requiredFields[key][key2]} is required`;
          }
          continue;
        }
        for (const key2 in requiredFields[key]) {
          const value = camData[key2];
          if (value === undefined || value === null || value === '') {
            if (!errors[key]) errors[key] = {};
            errors[key][key2] = `${requiredFields[key][key2]} is required`;
          }
        }
      } else {
        const value = batteriesData[key];
        if (value === undefined || value === null || value === '') {
          errors[key] = `${requiredFields[key]} is required`;
        }
      }
    }

    setInputErrors(errors);

    if (Object.keys(errors).length === 0) {
      try{
        const {
          cam_1,
          cam_2,
          cam_3,
          ...rest
        } = batteriesData;
        const finalData = {
          ...rest,
          cam_1: {...cam_1,positive:toNumber(cam_1?.positive),negative:toNumber(cam_1?.negative),separator:toNumber(cam_1?.separator)},
          cam_2: {...cam_2,positive:toNumber(cam_2?.positive),negative:toNumber(cam_2?.negative),separator:toNumber(cam_2?.separator)},
          cam_3: {...cam_3,positive:toNumber(cam_3?.positive),negative:toNumber(cam_3?.negative),separator:toNumber(cam_3?.separator)},
          user: user?.user?.username
        };
        const result = await AddBatteryApi(finalData,token);
        if(result?.data === "Token Expired"){
          const { accessToken } = await refreshToken();
          if (accessToken) {
              await handleBatteriesSubmit();
              return
          } else {
              navigate('/login');
              return
          }
        }
        else if (result?.data === 'no token present' || result?.data === "Access Denied") {
          navigate('/login');
          return
        }
        else if(result?.data === "Battery already exists") return message.error(result?.data);
        message.success(result?.data)
        setTableBatteriesData(prev => [...prev, batteriesData]);
        setDataPopUp(false);
        setBatteriesData({})
        setInputErrors({})
      }catch(error){
        console.log(error);
        message.error("Error creating battery");
      }
    }
    else{
      return
    }
  };

    const handleBatteriesEditSubmit = async() => {
      const token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
      if(!token){
        navigate('/login');
        return
      }
      const errors = {};
      const requiredFields = {
        customer_name: "Customer Name",
        model_number: "Model Number",
        model_type: "Model Type",
        cam_1: {positive:"Cam 1 Positive Count",negative:"Cam 1 Negative Count",separator:"Cam 1 Separator Count"},
        cam_2: {positive:"Cam 2 Positive Count",negative:"Cam 2 Negative Count",separator:"Cam 2 Separator Count"},
        cam_3: {positive:"Cam 3 Positive Count",negative:"Cam 3 Negative Count",separator:"Cam 3 Separator Count"},
      };

      for (const key in requiredFields) {
        if (key === "cam_1" || key === "cam_2" || key === "cam_3") {
          const camData = batteriesData[key];
          if (!camData || typeof camData !== 'object') {
            errors[key] = {};
            for (const key2 in requiredFields[key]) {
              errors[key][key2] = `${requiredFields[key][key2]} is required`;
            }
            continue;
          }
          for (const key2 in requiredFields[key]) {
            const value = camData[key2];
            if (value === undefined || value === null || value === '') {
              if (!errors[key]) errors[key] = {};
              errors[key][key2] = `${requiredFields[key][key2]} is required`;
            }
          }
        } else {
          const value = batteriesData[key];
          if (value === undefined || value === null || value === '') {
            errors[key] = `${requiredFields[key]} is required`;
          }
        }
      }

      setInputErrors(errors);

      if (Object.keys(errors).length === 0) {
        const hasChanged =
          batteriesData.customer_name !== batteriesData.old_customer_name ||
          batteriesData.model_number !== batteriesData.old_model_number ||
          batteriesData.model_type !== batteriesData.old_model_type ||
          batteriesData.cam_1.positive != batteriesData.old_cam_1?.positive ||
          batteriesData.cam_1.negative != batteriesData.old_cam_1?.negative ||
          batteriesData.cam_1.separator != batteriesData.old_cam_1?.separator ||
          batteriesData.cam_2.positive != batteriesData.old_cam_2?.positive ||
          batteriesData.cam_2.negative != batteriesData.old_cam_2?.negative ||
          batteriesData.cam_2.separator != batteriesData.old_cam_2?.separator ||
          batteriesData.cam_3.positive != batteriesData.old_cam_3?.positive ||
          batteriesData.cam_3.negative != batteriesData.old_cam_3?.negative ||
          batteriesData.cam_3.separator != batteriesData.old_cam_3?.separator;

        if (!hasChanged) {
          setDataPopUp(false);
          return;
        }

        try{
          const {
            cam_1,
            cam_2,
            cam_3,
            old_cam_1,
            old_cam_2,
            old_cam_3,
            ...rest
          } = batteriesData;
          const finalData = {
            ...rest,
            cam_1: {...cam_1,positive:toNumber(cam_1?.positive),negative:toNumber(cam_1?.negative),separator:toNumber(cam_1?.separator)},
            cam_2: {...cam_2,positive:toNumber(cam_2?.positive),negative:toNumber(cam_2?.negative),separator:toNumber(cam_2?.separator)},
            cam_3: {...cam_3,positive:toNumber(cam_3?.positive),negative:toNumber(cam_3?.negative),separator:toNumber(cam_3?.separator)},
            user: user?.user?.username
          };
          console.log(finalData);
          const result = await EditBatteryApi(finalData,token);
          if(result?.data === "Token Expired"){
            const { accessToken } = await refreshToken();
            if (accessToken) {
               await handleBatteriesEditSubmit();
               return
            } else {
                navigate('/login');
                return
            }
          }
          else if (result?.data === 'no token present' || result?.data === "Access Denied") {
            navigate('/login');
            return
          }
          else if(result?.data === "Battery already exists") return message.error(result?.data);
          message.success(result?.data)
          let data = await GetBatteriesApi(token);
          if(data?.data === "Token Expired"){
            const { accessToken } = await refreshToken();
            if (accessToken) {
                data = await GetBatteriesApi(accessToken);
                if (data?.data === 'no token present' || data?.data === "Access Denied") {
                  navigate('/login');
                  return
                }
            } else {
                navigate('/login');
                return
            }
          }
          else if (data?.data === 'no token present' || data?.data === "Access Denied") {
            navigate('/login');
            return
          }
          setTableBatteriesData(data?.data);
          console.log(data?.data);
          setDataPopUp(false);
          setBatteriesData({})
          setInputErrors({})
        }catch(error){
          console.log(error);
          message.error("Error editing battery");
        }
      }
      else{
        return
      }
  };

  const handleDeleteBatterySubmit = async() => {
    
    const token = localStorage.getItem('token') ? localStorage.getItem('token') : null;
    if(!token){
      navigate('/login');
      return
    }
    try{
      const result = await DeleteBatteryApi(batteriesData,token);
      if(result?.data === "Token Expired"){
        const { accessToken } = await refreshToken();
        if (accessToken) {
            await handleDeleteBatterySubmit(); 
            return
        } else {
            navigate('/login');
            return
        }
      }
      else if (result?.data === 'no token present' || result?.data === "Access Denied") {
        navigate('/login');
        return
      }
      message.success("Battery deleted successfully");
      let data = await GetBatteriesApi(token);
      if(data?.data === "Token Expired"){
        const { accessToken } = await refreshToken();
        if (accessToken) {
          data = await GetBatteriesApi(accessToken);
          if (data?.data === 'no token present' || data?.data === "Access Denied") {
            navigate('/login');
            return
          }
        } else {
            navigate('/login');
            return
        }
      }
      else if (data?.data === 'no token present' || data?.data === "Access Denied") {
        navigate('/login');
        return
      }
      setTableBatteriesData(data?.data);
      console.log(data?.data);
      setDataPopUp(false)
    }catch(error){
      console.log(error);
    }
  }

  const [modelsSearchValue,setModelsSearchValue] = useState('')
  const handleModelsSearchChange = (value) => {
    setModelsSearchValue(value)
    setModelsPage(0)
  }

  const batteriesFilteredData = useMemo(() => {
    if (!modelsSearchValue.trim()) return tableBatteriesData;
    return tableBatteriesData.filter(item =>
      item.model_number?.toString().toLowerCase().includes(modelsSearchValue.toLowerCase())
    );
  }, [modelsSearchValue, tableBatteriesData]);

    
  return (
    <>
      <div className='configure_main'>
        <PageHeaders title={"Configure"}  />
        <div className='configure_main_content'>
          <div className='configure_main_header'>
            <BoxHeader title="Current Shift Details" />
            <CommonButton title="Edit" popupTitle="Edit Shift Timings" svg={<EditSvg />} handleFunc={handleChangeDataPopup}/>
          </div>
          <div className='configure_main_shifts_body'>
            {shiftData?.map((item,index) => (
              <div className='configure_main_shifts_body_item' key={index}>
                <p className='configure_main_shifts_body_item_title'>Shift - {item.shift} Timings</p>
                <p className='configure_main_shifts_body_item_time'>{item.from_time} - {item?.to_time}</p>
              </div>
            ))}
          </div>
        </div>
        <div className='configure_main_content'>
          <div className='configure_main_header'>
            <BoxHeader title="User Management" />
            <CommonButton title="Add User" popupTitle="Add User" svg={<AddSvg />} handleFunc={handleChangeDataPopup}/>
          </div>
          <SearchButton value={usersSearchValue} handleChange={handleUsersSearchChange} placeholder="by User Mail" />
          <Table page={usersPage} data={usersFilteredData} headers={users_headers} title="Users" handleChangeDataPopup={handleChangeDataPopup} />
          {usersFilteredData.length > 0 && <Pagination handlePageChange={handleUsersPageChange} data={usersFilteredData} page={usersPage} handleGoToNumberChange={handleUsersGoToNumberChange} goToNumber={usersGoToNumber} handlePageChangeOnGoToNumberChange={handleUsersPageChangeOnGoToNumberChange}/>}
        </div>
        <div className='configure_main_content'>
          <div className='configure_main_header'>
            <BoxHeader title="Configuration of Batteries" />
            <CommonButton title="Add Battery" svg={<AddSvg />} popupTitle="Add Battery" handleFunc={handleChangeDataPopup}/>
          </div>
          <SearchButton value={modelsSearchValue} handleChange={handleModelsSearchChange} placeholder="by Model Number"/>
          <Table page={modelsPage} data={batteriesFilteredData} headers={models_headers} title="Models" handleChangeDataPopup={handleChangeDataPopup}/>
          {batteriesFilteredData.length > 0 && <Pagination handlePageChange={handleModelsPageChange} data={batteriesFilteredData} page={modelsPage} handleGoToNumberChange={handleModelsGoToNumberChange} goToNumber={modelsGoToNumber} handlePageChangeOnGoToNumberChange={handleModelsPageChangeOnGoToNumberChange}/>}
        </div>
      </div>
      <Popup 
        popUp={dataPopUp} 
        setPopUp={setDataPopUp} 
        title={popupTitle} 
        inputErrors={inputErrors} 
        data={popupTitle === 'Edit Shift Timings' ? updatedShiftData : (popupTitle === 'Add User' || popupTitle === 'Edit User') ? usersData : popupTitle === "Delete User" ? deleteUserData : (popupTitle === "Edit Battery" || popupTitle === "Add Battery" || popupTitle === "Delete Battery") ? batteriesData : null} 
        handleChange={popupTitle === 'Edit Shift Timings' ? handleShiftTimeChange : (popupTitle === 'Add User' || popupTitle === 'Edit User') ? handleUserInputChange : (popupTitle === "Add Battery" || popupTitle === "Edit Battery") ? handleBatteriesInputChange : null} 
        handleCancel={popupTitle === 'Edit Shift Timings' ? handleShiftCancel : (popupTitle === 'Add User' || popupTitle === 'Edit User' || popupTitle === "Delete User") ? handleUserCancel : (popupTitle === "Add Battery" || popupTitle === "Edit Battery" || popupTitle === "Delete Battery") ? handleBatteriesCancel : null} 
        handleSubmit={popupTitle === 'Edit Shift Timings' ? handleShiftSubmit : popupTitle === 'Add User' ? handleUserSubmit :popupTitle === 'Edit User' ? handleUserEditSubmit : popupTitle === "Delete User" ? handleDeleteUser : popupTitle === "Add Battery" ? handleBatteriesSubmit: popupTitle === "Edit Battery" ? handleBatteriesEditSubmit : popupTitle === "Delete Battery" ? handleDeleteBatterySubmit : null} 
      />
      {dataPopUp && <div className="popup_overlay" />}
    </>
  )
}
