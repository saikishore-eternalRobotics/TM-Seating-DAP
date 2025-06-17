import "./Popup.css";
import {
  model_cases,
  variants,
  inspection_sw_button_data,
  model_numbers,
  dashboard_popup_buttons_data,
  user_fields,
  user_roles
} from "../../utils/initialData.jsx";
import Button from "../buttons/Button.jsx";
import { BoxHeader } from "../cards/Card.jsx";
import Input from "../input/Input.jsx";

export default function Popup({
  popUp,
  setPopUp,
  inputData,
  title,
  handleKeyChange,
  handleKeysChange,
  handleCancel,
  handleClear,
  handleLoad,
  inputErrors,
  data,
  handleChange,
  handleSubmit
}) {

  return (
    <>
      {popUp ? (
        <div className="popup_main">
          <div className="popup_main_header">
            <BoxHeader title={title} />
            <button
              type="button"
              className="popup_main_header_close"
              onClick={handleCancel}
            >
              X
            </button>
          </div>
          <div className="popup_main_line"></div>
          <div className="popup_main_body">
            {title === "Load Recipe" ? <div className="popup_main_body_inputs">
              <Input source="Inspection Software" title="Model Case" type="select" className="popup_main_body_inputs_input" value={inputData?.model_case} placeholder="Select Model Case" onChangeKey="model_case" optionsData ={model_cases} handleKeyChange={handleKeyChange} errorValue={inputErrors?.model_case}/>
              <Input source="Inspection Software" title="Variant" type="select" className="popup_main_body_inputs_input" value={inputData?.variant} placeholder="Select Variant" onChangeKey="variant" optionsData ={variants} handleKeyChange={handleKeyChange} errorValue={inputErrors?.variant}/>
              <Input source="Inspection Software" title="Model Number" type="select" className="popup_main_body_inputs_input" value={inputData?.model_number} placeholder="Select a Model Number" onChangeKey="model_number" optionsData ={model_numbers} handleKeyChange={handleKeyChange} errorValue={inputErrors?.model_number}/>
              <div className="popup_main_body_inputs_input_1">
                <Input source="Inspection Software" title="CAM-1 : Positive Plate Count" type="number" className="popup_main_body_inputs_input input_1_div" inputClassName="popup_main_body_inputs_input_field" value={inputData.cam_1.positive} 
                placeholder="Enter the positive plate count" handleKeysChange={handleKeysChange} inputErrors={inputErrors} onChangeKey1="cam_1" onChangeKey2="positive" errorValue={inputErrors.cam_1.positive}/>
                <Input source="Inspection Software" title="CAM-1 : Separator Plate Count" type="number" className="popup_main_body_inputs_input input_1_div" inputClassName="popup_main_body_inputs_input_field" value={inputData.cam_1.separator} 
                placeholder="Enter the separator plate count"  handleKeysChange={handleKeysChange} onChangeKey1="cam_1" onChangeKey2="separator" errorValue={inputErrors.cam_1.separator}/>
              </div>
              <div className="popup_main_body_inputs_input_1">
                <Input source="Inspection Software" title="CAM-2 : Positive Plate Count" type="number" className="popup_main_body_inputs_input input_1_div" inputClassName="popup_main_body_inputs_input_field" value={inputData.cam_2.positive} 
                placeholder="Enter the positive plate count"  handleKeysChange={handleKeysChange} onChangeKey1="cam_2" onChangeKey2="positive" errorValue={inputErrors.cam_2.positive}/>
                <Input source="Inspection Software" title="CAM-2 : Separator Plate Count" type="number" className="popup_main_body_inputs_input input_1_div" inputClassName="popup_main_body_inputs_input_field" value={inputData.cam_2.separator} 
                placeholder="Enter the separator plate count"  handleKeysChange={handleKeysChange} onChangeKey1="cam_2" onChangeKey2="separator" errorValue={inputErrors.cam_2.separator}/>
              </div>
              <div className="popup_main_body_inputs_input_1">
                <Input source="Inspection Software" title="CAM-3 : Positive Plate Count" type="number" className="popup_main_body_inputs_input input_1_div" inputClassName="popup_main_body_inputs_input_field" value={inputData.cam_3.positive} 
                placeholder="Enter the positive plate count"  handleKeysChange={handleKeysChange} onChangeKey1="cam_3" onChangeKey2="positive" errorValue={inputErrors.cam_3.positive}/>
                <Input source="Inspection Software" title="CAM-3 : Separator Plate Count" type="number" className="popup_main_body_inputs_input input_1_div" inputClassName="popup_main_body_inputs_input_field" value={inputData.cam_3.separator} 
                placeholder="Enter the separator plate count"  handleKeysChange={handleKeysChange} onChangeKey1="cam_3" onChangeKey2="separator" errorValue={inputErrors.cam_3.separator}/>
              </div>
            </div> : title === "Data Collection Mode" ? <div className="popup_main_body_inputs">
              <Input source="Inspection Software" title="Variant" type="select" className="popup_main_body_inputs_input" value={inputData?.variant} placeholder="Select Variant" onChangeKey="variant" optionsData ={variants} handleKeyChange={handleKeyChange} errorValue={inputErrors?.variant}/>
              <Input source="Inspection Software" title="Model Number" type="select" className="popup_main_body_inputs_input" value={inputData?.model_number} placeholder="Select a Model Number" onChangeKey="model_number" optionsData ={model_numbers} handleKeyChange={handleKeyChange} errorValue={inputErrors?.model_number}/>
              </div>
            : title === "Edit Shift Timings" ? <div className="popup_main_body_inputs" style={{alignItems:'center',gap:'24px',padding:"12px 16px"}}>
              {data?.map((item,index) => (<div className="popup_main_body_shift" key={index}>
                <p>{item?.label}:</p>
                <div className="popup_main_body_shift_inputs">
                  <p>From:</p>
                  <input
                    type="time"
                    className="popup_main_body_shift_inputs_input_field"
                    value={item?.fromTime}
                    onChange={(e) =>
                      handleChange(item.id, "fromTime", e.target.value)
                    }
                  />
                  <p>To:</p>
                  <input
                    type="time"
                    className="popup_main_body_shift_inputs_input_field"
                    value={item?.toTime}
                    onChange={(e) =>
                      handleChange(item.id, "toTime", e.target.value)
                    }
                  />
                </div>
              </div>))}
            </div> : (title === "Add User" || title === "Edit User") ? <div className="popup_main_body_inputs">
              {
                data.map((item,index)=> (
                  item?.key === "oldMail" ?  null : (item?.type === 'select' ? <Input source="Dashboard" title="User Role" type="select" className="popup_main_body_inputs_input"  placeholder="Select User Role" key={index}  optionsData={user_roles}  value={item?.value} handleKeyChange={handleChange} onChangeKey={item?.key} errorValue={inputErrors[item?.key]}/> :
                  <div className="popup_main_body_inputs_input" key={index}>
                    <p>{item?.name}</p>
                    <input type="text" className="popup_main_body_inputs_input_field" placeholder={item?.placeholder} value={item?.value || ""} onChange={(e) => handleChange(item?.key, e.target.value)}/>
                    {inputErrors[item?.key] && (
                      <p className="popup_main_error_text">*{inputErrors[item?.key]}</p>
                    )}
                  </div>
                 )))
              }
              </div> : title === "Delete User" ?
              <p>Are you sure want to delete this user - {data?.mail}</p> : title === "Disable Data Collection Mode" ?
              <p>Are you sure want to Disable / OFF the Data Collection Mode</p> : <></>}
          </div>
          <div className="popup_main_body_buttons" style={{justifyContent: (title!="Load Recipe" && title != "Data Collection Mode") ? "flex-end" : "space-between"}}>
            {(title === "Load Recipe" || title === "Data Collection Mode") ?
              inspection_sw_button_data?.map((button,index)=>(
                <Button key={index} title={button.title[title]} className={button.className} type="button"
                handleFunc={button.title[title] == 'CANCEL' ? handleCancel : button.title[title] == 'CLEAR' ? 
                handleClear: (button.title[title] == 'LOAD RECIPE' || button.title[title] == 'OK') ? handleLoad : ()=>console.log("no function")}/>
              ))
            : dashboard_popup_buttons_data?.map((button,index)=>(
                <Button key={index} title={button.title[title]} type="button" className={button.className[title]} handleFunc={button.title[title] === 'Cancel' ? handleCancel : handleSubmit}/>
              ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
