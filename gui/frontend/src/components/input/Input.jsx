import { Select } from "antd";
import './Input.css';
import {RedirectIcon} from '../svgicons/SvgIcons.jsx'

export default function Input({source, type, inputClassName,title,allowFunc, className, value, placeholder, onChangeKey, optionsData , errorValue,handleKeyChange}) {
  
  return (
    <div className={className}>
        {(title === "CAM - 1" || title === "CAM - 2" || title === "CAM - 3") ? <div className="input_image_text">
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
        {type === "select" ? <Select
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
        />) : <input
            type={type}
            min="0"
            step="1"
            placeholder={placeholder}
            value={value || ''}
            className={inputClassName}
            onChange={(e) => {handleKeyChange(onChangeKey, e.target.value)}}
        />}
        {errorValue && (
            <p className="popup_main_error_text">*{errorValue}</p>
        )}
    </div>
  )
}
