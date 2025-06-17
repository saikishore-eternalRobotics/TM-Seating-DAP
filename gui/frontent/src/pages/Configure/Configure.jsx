import './Configure.css'
import { useMemo } from 'react';
import {PageHeaders,BoxHeader, Pagination} from '../../components/cards/Card.jsx';
import { CommonButton, SearchButton } from '../../components/buttons/Button.jsx';
import { EditSvg, AddSvg} from '../../components/svgicons/SvgIcons.jsx';
import { shifts_timings,users_headers, users_data, models_headers,models_data, user_fields} from '../../utils/initialData.jsx';
import Table from '../../components/tables/Table.jsx';
import { useState } from 'react';
import Popup from '../../components/popup/Popup.jsx';
import { message } from 'antd';

export default function Configure() {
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
  
    const handleUsersPageChangeOnGoToNumberChange = (event) => {
      event.preventDefault();
      const pageValue = usersGoToNumber ? parseInt(usersGoToNumber) > Math.ceil(users_data.length / 5) ? Math.ceil(users_data.length / 5) - 1 : parseInt(usersGoToNumber) < 1 ? 0 : parseInt(usersGoToNumber) - 1 : 0
      handleUsersPageChange(pageValue);
    };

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
  
    const handleModelsPageChangeOnGoToNumberChange = (event) => {
      event.preventDefault();
      const pageValue = modelsGoToNumber ? parseInt(modelsGoToNumber) > Math.ceil(models_data.length / 5) ? Math.ceil(models_data.length / 5) - 1 : parseInt(modelsGoToNumber) < 1 ? 0 : parseInt(modelsGoToNumber) - 1 : 0
      handleModelsPageChange(pageValue);
    };

    const [dataPopUp,setDataPopUp] = useState(false)
    const [popupTitle,setPopupTitle] = useState('')
    const [deleteUserData,setDeleteUserData] = useState({})
    const handleChangeDataPopup = (title,item) =>{
      setPopupTitle(title)
      setDataPopUp(true)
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
            value: item.mail || "",
          });
          setUsersData(updatedFields);
        }
        else if(title === "Delete User"){
            setDeleteUserData(item)
        }
        else if(title === "Add User"){
          setUsersData(user_fields.map((field) => ({ ...field, value: (field?.type === "select" ? null : "") })));
        }
      } 
    }


    const handleDeleteUser = () => {
      message.success("User deleted successfully");
      setDataPopUp(false)
    }

    const [shiftData,setShiftData] = useState(shifts_timings)
    const [updatedShiftData,setUpdatedShiftData] = useState(shifts_timings)
    const handleShiftTimeChange = (id, field, value) => {
      setUpdatedShiftData((prev) =>
        prev.map((shift) =>
          shift.id === id ? { ...shift, [field]: value } : shift
        )
      );
    };

    const handleShiftSubmit = () => {
      const hasValidTime = updatedShiftData.some(
        (shift) => shift.fromTime.trim() !== "" || shift.toTime.trim() !== ""
      );

      if (!hasValidTime) {
        message.error("Please enter at least one valid time.");
        return;
      }

      setShiftData(updatedShiftData);
      setDataPopUp(false);
    };

    
    const handleShiftCancel = () => {
      setDataPopUp(false)
    }

    const [tableUsersData,setTableUsersData] = useState(users_data)
    const [usersData,setUsersData] = useState(user_fields)
    const [inputErrors, setInputErrors] = useState({});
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
    }

    const handleUserSubmit = () => {      
      const errors = {};
      usersData.forEach((field) => {
        if (!field?.value || field?.value?.trim() === "") {
          errors[field.key] = `${field.name} is required`;
        }
      });
      setInputErrors(errors);
      if(Object.keys(errors).length === 0){
        setDataPopUp(false)
      }
    }
    
    const handleUserEditSubmit = () => {
      const allEmpty = usersData.every((field) => {
        if (field.key === "oldMail") return true;
        return !field.value || field.value.trim() === "";
      });

      if (allEmpty) {
        message.error("Please fill in at least one field.");
        return;
      }
      else{
        setDataPopUp(false)
      }
    }

    console.log(usersData);

    const [usersSearchValue,setUsersSearchValue] = useState('')
    const handleUsersSearchChange = (value) => {
      setUsersSearchValue(value)
      setUsersPage(0)
    }
  
    const usersFilteredData = useMemo(() => {
      if (!usersSearchValue.trim()) return tableUsersData;
      return tableUsersData.filter(item =>
        item.mail?.toString().toLowerCase().includes(usersSearchValue.toLowerCase())
      );
    }, [usersSearchValue, tableUsersData]);
    

    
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
                <p className='configure_main_shifts_body_item_title'>{item.title}</p>
                <p className='configure_main_shifts_body_item_time'>{item.fromTime} - {item?.toTime}</p>
              </div>
            ))}
          </div>
        </div>
        <div className='configure_main_content'>
          <div className='configure_main_header'>
            <BoxHeader title="User Management" />
            <CommonButton title="Add User" popupTitle="Add User" svg={<AddSvg />} handleFunc={handleChangeDataPopup}/>
          </div>
          <SearchButton value={usersSearchValue} handleChange={handleUsersSearchChange} />
          <Table page={usersPage} data={usersFilteredData} headers={users_headers} title="Users" handleChangeDataPopup={handleChangeDataPopup} />
          {usersFilteredData.length > 0 && <Pagination handlePageChange={handleUsersPageChange} data={usersFilteredData} page={usersPage} handleGoToNumberChange={handleUsersGoToNumberChange} goToNumber={usersGoToNumber} handlePageChangeOnGoToNumberChange={handleUsersPageChangeOnGoToNumberChange}/>}
        </div>
        <div className='configure_main_content'>
          <div className='configure_main_header'>
            <BoxHeader title="Configuration of Models" />
            <CommonButton title="Add Model" svg={<AddSvg />} popupTitle="Add Model" handleFunc={handleChangeDataPopup}/>
          </div>
          <SearchButton />
          <Table page={modelsPage} data={models_data} headers={models_headers} title="Models" handleChangeDataPopup={handleChangeDataPopup}/>
          <Pagination handlePageChange={handleModelsPageChange} data={models_data} page={modelsPage} handleGoToNumberChange={handleModelsGoToNumberChange} goToNumber={modelsGoToNumber} handlePageChangeOnGoToNumberChange={handleModelsPageChangeOnGoToNumberChange}/>
        </div>
      </div>
      <Popup popUp={dataPopUp} setPopUp={setDataPopUp} title={popupTitle} inputErrors={inputErrors} data={popupTitle === 'Edit Shift Timings' ? updatedShiftData : (popupTitle === 'Add User' || popupTitle === 'Edit User') ? usersData : popupTitle === "Delete User" ? deleteUserData : null} handleChange={popupTitle === 'Edit Shift Timings' ? handleShiftTimeChange : (popupTitle === 'Add User' || popupTitle === 'Edit User') ? handleUserInputChange : null} handleCancel={popupTitle === 'Edit Shift Timings' ? handleShiftCancel : (popupTitle === 'Add User' || popupTitle === 'Edit User' || popupTitle === "Delete User") ? handleUserCancel : null} handleSubmit={popupTitle === 'Edit Shift Timings' ? handleShiftSubmit : popupTitle === 'Add User' ? handleUserSubmit :popupTitle === 'Edit User' ? handleUserEditSubmit : popupTitle === "Delete User" ? handleDeleteUser : null} />
      {dataPopUp && <div className="popup_overlay" />}
    </>
  )
}
