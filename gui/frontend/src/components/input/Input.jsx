import { Select } from "antd";

export default function Input({source, type,onChangeKey1, onChangeKey2, inputClassName,title, className, value, placeholder, onChangeKey, optionsData , errorValue,handleKeyChange,handleKeysChange}) {
  return (
    <div className={className}>
        <p>{title}</p>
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
            value: item?.value,
            label: item?.label,
            }))}
        /> : type === "number" ?
        <input
            type="number"
            min="0"
            step="1"
            placeholder={placeholder}
            value={value}
            className={inputClassName}
            onChange={(e) => {
                const value = e.target.value;
                // Allow empty or only digits (no decimal)
                if (/^\d*$/.test(value)) {
                handleKeysChange(onChangeKey1, onChangeKey2, e.target.value)
                }
            }}
        /> : null}
        {errorValue && (
            <p className="popup_main_error_text">*{errorValue}</p>
        )}
    </div>
  )
}
