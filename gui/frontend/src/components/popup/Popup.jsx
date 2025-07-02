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
  customerNames,
  modelTypes,
  modelNumbers,
  handleCancel,
  handleClear,
  handleLoad,
  inputErrors,
  data,
  handleChange,
  handleSubmit,
  masterData,
  handleFunc,
  dataPopupData
}) {

  return (
    <>
      {popUp ? (
        <div className="popup_main">
          <div className="popup_main_header">
            <BoxHeader title={title} handleFunc={handleFunc} />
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
              <Input source="Inspection Software" title="Customer Name" type="select" className="popup_main_body_inputs_input" value={inputData?.customer_name} placeholder="Select Customer Name" onChangeKey="customer_name" optionsData ={customerNames} handleKeyChange={handleKeyChange} errorValue={inputErrors?.customer_name}/>
              <Input source="Inspection Software" title="Model Type" type="select" className="popup_main_body_inputs_input" value={inputData?.model_type} placeholder="Select Model Type" onChangeKey="model_type" optionsData ={modelTypes} handleKeyChange={handleKeyChange} errorValue={inputErrors?.model_type}/>
              <Input source="Inspection Software" title="Model Number" type="select" className="popup_main_body_inputs_input" value={inputData?.model_number} placeholder="Select a Model Number" onChangeKey="model_number" optionsData ={modelNumbers} handleKeyChange={handleKeyChange} errorValue={inputErrors?.model_number}/>
              <Input source="Inspection Software" title="CAM-1 (Cell 1, 2 Sandwich Count)" type="text" allowFunc={false} className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={masterData?.cam_1_sandwich_count || ''} />
              <Input source="Inspection Software" title="CAM-2 (Cell 3, 4 Sandwich Count)" type="text" allowFunc={false} className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={masterData?.cam_2_sandwich_count || ''} />
              <Input source="Inspection Software" title="CAM-3 (Cell 5, 6 Sandwich Count)" type="text" allowFunc={false} className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={masterData?.cam_3_sandwich_count || ''} />
            </div> : title === "Data Collection Mode" ? <div className="popup_main_body_inputs">
              <Input source="Inspection Software" allowFunc={true}  title="Customer Name" type="text" className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={inputData?.customer_name} placeholder="Enter Customer Name" onChangeKey="customer_name" handleKeyChange={handleKeyChange} errorValue={inputErrors?.customer_name}/>
              <Input source="Inspection Software" title="Model Type" type="select" className="popup_main_body_inputs_input" value={inputData?.model_type} placeholder="Select Model Type" onChangeKey="model_type" optionsData ={model_cases} handleKeyChange={handleKeyChange} errorValue={inputErrors?.model_type}/>
              <Input source="Inspection Software" allowFunc={true}  title="Model Number" type="text" className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={inputData?.model_number} placeholder="Enter Model Number" onChangeKey="model_number"  handleKeyChange={handleKeyChange} errorValue={inputErrors?.model_number}/>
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
                  (item?.key === "oldMail" || item?.key === "oldAccess" || item?.key === "oldUsername") ?  null : (item?.type === 'select' ? <Input source="Dashboard" title="User Role" type="select" className="popup_main_body_inputs_input"  placeholder="Select User Role" key={index}  optionsData={user_roles}  value={item?.value} handleKeyChange={handleChange} onChangeKey={item?.key} errorValue={inputErrors[item?.key]}/> :
                  <div className="popup_main_body_inputs_input" key={index}>
                    <p>{item?.name}</p>
                    <input type="text" className="popup_main_body_inputs_input_field" placeholder={item?.placeholder} value={item?.value || ""} onChange={(e) => handleChange(item?.key, e.target.value)}/>
                    {inputErrors[item?.key] && (
                      <p className="popup_main_error_text">*{inputErrors[item?.key]}</p>
                    )}
                  </div>
                 )))
              } 
              </div> : (title === "Add Battery" || title === "Edit Battery") ? <div className="popup_main_body_inputs">
                <Input source="Configuration Dashboard" title="Customer Name" allowFunc={true}  type="text" className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={data?.customer_name} placeholder="Enter Customer Name" onChangeKey="customer_name" handleKeyChange={handleChange} errorValue={inputErrors?.customer_name}/>
                <Input source="Configuration Dashboard" title="Model Type"   type="select" className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" optionsData={model_cases} value={data?.model_type} placeholder="Enter Model Type" onChangeKey="model_type" handleKeyChange={handleChange} errorValue={inputErrors?.model_type}/>
                <Input source="Configuration Dashboard" title="Model Number" allowFunc={true}  type="text" className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={data?.model_number} placeholder="Enter Model Number" onChangeKey="model_number" handleKeyChange={handleChange} errorValue={inputErrors?.model_number}/>
                <Input source="Configuration Dashboard" title="CAM - 1 (Cell 1, 2 Sandwich Count)" allowFunc={true}  type="number" className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={data?.cam_1_sandwich_count} placeholder="Enter Camera - 1 Sandwich Count" onChangeKey="cam_1_sandwich_count" handleKeyChange={handleChange} errorValue={inputErrors?.cam_1_sandwich_count}/>
                <Input source="Configuration Dashboard" title="CAM - 2 (Cell 3, 4 Sandwich Count)" allowFunc={true}  type="number" className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={data?.cam_2_sandwich_count} placeholder="Enter Camera - 2 Sandwich Count" onChangeKey="cam_2_sandwich_count" handleKeyChange={handleChange} errorValue={inputErrors?.cam_2_sandwich_count}/>
                <Input source="Configuration Dashboard" title="CAM - 3 (Cell 5, 6 Sandwich Count)" allowFunc={true}  type="number" className="popup_main_body_inputs_input" inputClassName="popup_main_body_inputs_input_field" value={data?.cam_3_sandwich_count} placeholder="Enter Camera - 3 Sandwich Count" onChangeKey="cam_3_sandwich_count" handleKeyChange={handleChange} errorValue={inputErrors?.cam_3_sandwich_count}/>
              </div> : title === "Delete User" ?
              <p>Are you sure want to delete this user - {data?.email}</p> : title === "Disable Data Collection Mode" ?
              <p>Are you sure want to exit the Data Collection Mode</p> : title === "Delete Battery" ? <p>Are you sure want to delete this battery - {data?.customer_name} - {data?.model_type} - {data?.model_number}</p> : 
              title === "Error"  ? <div className="popup_error_warning_main">
                <div className="popup_error_warning_main_child cause">
                  <p>CAUSE:</p>
                  {dataPopupData?.cause?.map((item,index)=>(<p key={index}>{index+1}. {item}</p>))}
                </div>
                <div className="popup_error_warning_main_child note">
                  <p>NOTE:</p>
                  {dataPopupData?.note?.map((item,index)=>(<p key={index}>{index+1}. {item}</p>))}
                </div>
                <div className="popup_error_warning_main_child remedy">
                  <p>REMEDY:</p>
                  {dataPopupData?.remedy?.map((item,index)=>(<p key={index}>{index+1}. {item}</p>))}
                </div>
              </div>: title === "Warning" ? <p>{dataPopupData}</p> : <></>}
          </div>
          <div className="popup_main_body_buttons" style={{justifyContent: (title!="Load Recipe" && title != "Data Collection Mode") ? "flex-end" : "space-between"}}>
            {(title === "Load Recipe" || title === "Data Collection Mode") ?
              inspection_sw_button_data?.map((button,index)=>(
                <Button key={index} title={button.title[title]} className={button.className} type="button"
                handleFunc={button.title[title] == 'CANCEL' ? handleCancel : button.title[title] == 'CLEAR' ? 
                handleClear: (button.title[title] == 'LOAD RECIPE' || button.title[title] == 'OK') ? handleLoad : ()=>console.log("no function")}/>
              ))
            : dashboard_popup_buttons_data?.map((button,index)=>(
                <Button key={index} title={button.title[title]} type="button" className={button.className[title]} handleFunc={(title === "Error" || title === "Warning" || button.title[title] === 'Cancel') ? handleCancel  : handleSubmit}/>
              ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
