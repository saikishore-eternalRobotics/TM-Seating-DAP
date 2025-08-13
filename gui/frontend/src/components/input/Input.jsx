import { Select } from "antd";
import './Input.css';
import {RedirectIcon} from '../svgicons/SvgIcons.jsx'

export default function Input({source, type, inputClassName,title,allowFunc, className, value, placeholder, onChangeKey, optionsData , errorValue,handleKeyChange}) {
  
  return (
    <div className={className}>
        {source === "Configuration Dashboard"  ? <div className="input_image_text">
            <p>{title}</p>
            <a
                href={`${title}.jpg`} 
                target="_blank"
                rel="noopener noreferrer"
                style={{  textDecoration: "none" }}
            >
                <p style={{color:"#395dab",cursor:'pointer',display:'flex',alignItems:'center',gap:'3px'}}>Reference Image <RedirectIcon /></p>
            </a>
        </div> : <p>{title}</p>}
        {(title === "CAM - 1" || title === "CAM - 2" || title === "CAM - 3") ? <div className="individual_cam_input">
                <div className="individual_cam_input_child">
                    <p>Positive Plate</p>
                    <input
                        type={type}
                        min="0"
                        step="1"
                        placeholder="eg: 2"
                        value={value?.positive || ''}
                        readOnly={allowFunc ? false : true}
                        onChange={(e) => {allowFunc ? handleKeyChange(`${onChangeKey}.positive`, e.target.value) : ()=>console.log(e);
                        }}
                    />
                    {errorValue?.positive && <p className="popup_main_error_text">*{errorValue?.positive}</p>}
                </div>
                <div className="individual_cam_input_child">
                    <p>Negative Plate</p>
                    <input
                        type={type}
                        min="0"
                        step="1"
                        placeholder="eg: 2"
                        readOnly={allowFunc ? false : true}
                        value={value?.negative || ''}
                        onChange={(e) => {allowFunc ? handleKeyChange(`${onChangeKey}.negative`, e.target.value) : ()=>console.log(e);}}
                    />
                    {errorValue?.negative && <p className="popup_main_error_text">*{errorValue?.negative}</p>}
                </div>
                <div className="individual_cam_input_child">
                    <p>Separator Plate</p>
                    <input
                        type={type}
                        min="0"
                        step="1"
                        placeholder="eg: 2"
                        readOnly={allowFunc ? false : true}
                        value={value?.separator || ''}
                        onChange={(e) => {allowFunc ? handleKeyChange(`${onChangeKey}.separator`, e.target.value) : ()=>console.log(e);}}
                    />
                    {errorValue?.separator && <p className="popup_main_error_text">*{errorValue?.separator}</p>}
                </div>
            </div> : type === "select" ? <Select
            style={{ height: "48px", borderRadius: "8px" }}
            showSearch
            allowClear
            value={value}
            placeholder={placeholder}
            optionFilterProp="label"
            onChange={(value) => handleKeyChange(onChangeKey, value)}
            options={optionsData?.map((item, index) => ({
            key: index,
            value: typeof item === "object" ? item.value : item,
            label: typeof item === "object" ? item.label : item,
            }))}
        /> : type === "text" ? 
        (allowFunc ? <input
            type={type}
            placeholder={placeholder}
            value={value || ''}
            className={inputClassName}
            onChange={(e) => {handleKeyChange(onChangeKey, e.target.value)}}
        /> : <input
            type={type}
            placeholder={placeholder}
            value={value || ''}
            className={inputClassName}
            readOnly
        />) : 
            source === "Software Inspections Page" ? <input
            type={type}
            min="0"
            step="1"
            placeholder={placeholder}
            value={value || ''}
            className={inputClassName}
            onChange={(e) => {handleKeyChange(onChangeKey, e.target.value)}}
        /> : null}
        {errorValue && (
            source !== "Configuration Dashboard" ? <p className="popup_main_error_text">*{errorValue}</p> : null
        )}
    </div>
  )
}
