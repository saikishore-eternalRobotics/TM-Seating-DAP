import { shifts_data, limitedRangePresets,disabledDate,currentDate } from '../../utils/initialData.jsx';
import './Card.css';
import { DatePicker, Tooltip } from 'antd';
import dayjs from 'dayjs';
import { RefreshSvg, LeftArrowSvg, RightArrowSvg, BackArrowSvg, ErrorIcon, WarningIcon, PdfSvg, CsvSvg } from '../svgicons/SvgIcons.jsx';
import { minMaxDate } from '../../utils/utilsFunctions.jsx';
import { CommonButton } from '../buttons/Button.jsx';
import { handlePdfDownload, handleCsvDownload } from '../../utils/utilsFunctions.jsx';

export default function Card({ title, value, parentClassName, childClassName, childClassName2,handleClick,source }) {
  return (
    <div className={parentClassName}>
      <p className={childClassName}>{title}</p>
      <p className={childClassName2} onClick={source &&handleClick} style={{textDecoration: source && 'underline',cursor: source && 'pointer'}}>{value}</p>
    </div>
  );
}

export  function ShiftsTab({shift,handleShift}){
  return(
    <div className='shifts_tabs'>
      {shifts_data?.map((item,index) => (
        <div key={index} className={`shifts_tab${item?.value == shift ? ' shifts_tab_active' : ''}`} onClick={() => handleShift(item?.value)}>
          <p>{item?.label}</p>
        </div>
      ))}
    </div>
  )
}

const { RangePicker } = DatePicker;

export function DateRangePicker({onRangeChange}){
  return (
    <RangePicker presets={limitedRangePresets} onChange={onRangeChange} className='overview_main_header_input' disabledDate={disabledDate} defaultValue={[dayjs(currentDate()), dayjs(currentDate())]} /> 
  )
}

export function RefreshButton({handleFunc}){
  return(
    <div className='main_header_refresh_btn' onClick={handleFunc}>
      <RefreshSvg title="Refresh Data" />
    </div>
  )
}

export function PageHeaders({ title,handleDate,handleDateChange,date,onRangeChange,handleFunc }) {

  return (
    <div className="main_header">
      <p>{title}</p>
      <div className='main_header_controls'>
        {title == 'Overview' ?
          <div className="overview_main_header_btns">
            <LeftArrowSvg handleFunc={handleDate} title="datepicker"/>
            <input type="date" min={minMaxDate().minDateCal} max={minMaxDate().maxDateCal} className='overview_main_header_input' value={date} onChange={(e) => handleDateChange(e.target.value)}/>
            <RightArrowSvg handleFunc={handleDate} title="datepicker"/>
          </div> :
          title == 'Analytics' ? <DateRangePicker onRangeChange={onRangeChange} /> :
          <></>
        }
        { title == 'Overview' || title == 'Analytics' ? <RefreshButton handleFunc={handleFunc} /> : <></>}
      </div>
    </div>
  );
}

export function SummaryCards({ cardsData }) {
  return (
    <div className="summary_cards">
      {
        cardsData?.map((card, index) => (
          <div className='summary_card' key={index}>
            <div className='summary_card_svg' style={{background: card?.bgColor}}>
              {card?.svg}
            </div>
            <p className='summary_card_title'>{card?.title}</p>
            <p className='summary_card_value'>{card?.value}</p>
          </div>
        ))
      }
    </div>
  );
}

export function BoxHeader({title,handleFunc,source,user,data,date}){
  return (
  <div className="box_header_title_parent">
    <div className="box_header_title">
    {(title === "Inspection Details" || source === "Software Inspections Page") ? <BackArrowSvg handleFunc={handleFunc}/> : title==="Error" ? <ErrorIcon /> : title === "Warning" ? <WarningIcon /> :<div className="box_header_title_div"></div>}
    <p style={{fontSize: title === "Inspection Details" ? "24px" : null, fontWeight: title === "Inspection Details" ? "600" : null, lineHeight: title === "Inspection Details" ? "1.25": null,color: title === "Inspection Details" ? "#101623" : null}}>{title}</p>
    {title === "Load Recipe" ? <span style={{display:'flex',alignItems:'center',cursor:'pointer'}} onClick={handleFunc}><RefreshSvg title="Refresh Master Data"/></span>: null }
    </div>
    {title === "Inspection Details" ? <CommonButton title="PDF" svg={<PdfSvg />} handleFunc={() => handlePdfDownload({user:user?.username,data,date,source:"Inspection Details"})}/> : null }
    {source === "Software Inspections Page" ? 
      <div className='box_header_export_btns'>
        <CommonButton title="PDF" svg={<PdfSvg />} handleFunc={() => handlePdfDownload({user:user?.username,data,date,source,title})}/>
        <CommonButton title="CSV" svg={<CsvSvg />} handleFunc={() => handleCsvDownload(data,date)}/>
      </div>
    : null }
  </div>
  )
}

export function BoxText({value,describe,maxValue,parentClassName,childClassName}){
  const widthPercent = maxValue > 0 ? (value > 0 ? (`${(value / maxValue) * 90}% - 6px` > '3%' ? `${(value / maxValue) * 90}% - 6px` : '3%') : '3%') : '0%';

  return (
    <div className={parentClassName}>
        <div className={childClassName} style={{width: describe === "Percent" ? `calc(${widthPercent})` : null}}></div>
        <p>{value}</p>
    </div>
  )
}

export function Pagination({handlePageChange,page,handleGoToNumberChange,goToNumber,handlePageChangeOnGoToNumberChange,data}){
  
  return (
    <div className='pagination_main'>
      <p>Page {page + 1} of {Math.ceil(data.length / 5)}</p>
      <div className='pagination_main_right'>
        {page === 0 ? <LeftArrowSvg status="not-allowed" title="pagination" handleFunc={handlePageChange}/> : <LeftArrowSvg status="allowed" title="pagination" handleFunc={handlePageChange}/>}
        {Array.from({ length: Math.ceil(data.length / 5) }).map((_, index) => {
          const startPage = Math.floor(page / 5) * 5; 
          const endPage = Math.min(startPage + 4, Math.ceil(data.length / 5) - 1); 
          if (index >= startPage && index <= endPage) {
            return (
              <div className={`pagination_main_right_number${index===page ? ' pagination_main_right_number_active' : ''}`} key={index} onClick={() => handlePageChange(index)}>
                <p>{index + 1}</p>
              </div>
            );
          }
          return null;
        })}
        {page + 1 === Math.ceil(data.length / 5) ? <RightArrowSvg status="not-allowed" title="pagination" handleFunc={handlePageChange} /> : <RightArrowSvg status="allowed" title="pagination" handleFunc={handlePageChange} />}
        <p>Go to</p>
        <form onSubmit={(event) => handlePageChangeOnGoToNumberChange(event) }>
          <input type="number" placeholder='eg: 3' min="0" className='pagination_main_right_input' value={goToNumber} onChange={(event) => handleGoToNumberChange(event.target.value)}/>
        </form>
        <p>Page</p>
      </div>
    </div>
  )
}