import './Reports.css'
import {PageHeaders, ShiftsTab, DateRangePicker, RefreshButton, Pagination } from '../../components/cards/Card.jsx';
import { currentDate, inspection_headers,inspection_data } from '../../utils/initialData.jsx';
import { useState, useMemo, useEffect } from 'react';
import { CommonButton, SearchButton } from '../../components/buttons/Button.jsx';
import Table from '../../components/tables/Table.jsx';
import { PdfSvg, CsvSvg } from '../../components/svgicons/SvgIcons.jsx';
import {ReportsInspectionsApi} from '../../services/inspectionService.jsx';
import { handleCsvDownload, handlePdfDownload } from '../../utils/utilsFunctions.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { message } from 'antd';

export default function Reports() {
  const {user} = useAuth()
  const [fromDate, setFromDate] = useState(currentDate())
  const [toDate, setToDate] = useState(currentDate())

  const [data,setData] = useState([])
  const [pdfSummaryData,setPdfSummaryData] = useState({})

  const [searchValue,setSearchValue] = useState('')
  const handleSearchChange = (value) => {
    setSearchValue(value)
    setPage(0)
  }

  const filteredData = useMemo(() => {
    if (!searchValue.trim()) return data;
    return data.filter(item =>
      item.inspection_id?.toString().toLowerCase().includes(searchValue.toLowerCase())
    );
  }, [searchValue, data]);

  const onRangeChange = (dates, dateStrings) => {
    if (dates) {
      setFromDate(dateStrings[0])
      setToDate(dateStrings[1])
    } else {
      setFromDate('')
      setToDate('')
    }
  };

  const [shift,setShift] = useState('All')
  const handleShift = (shift) =>{
    setShift(shift)
  }

  const [page,setPage] = useState(0)
  const handlePageChange = (direction) =>{
    if (direction === 'prev') {
      setPage(page - 1)
    } else if (direction === 'next') {
      setPage(page + 1)
    }else{
      setPage(direction)
    }
  }

  const [goToNumber,setGoToNumber] = useState('')
  const handleGoToNumberChange = (number) => {
    setGoToNumber(number);
  }

  const handlePageChangeOnGoToNumberChange = (event) => {
    event.preventDefault();
    const pageValue = goToNumber ? parseInt(goToNumber) > Math.ceil(data.length / 5) ? Math.ceil(data.length / 5) - 1 : parseInt(goToNumber) < 1 ? 0 : parseInt(goToNumber) - 1 : 0
    setPage(pageValue);
  };

  useEffect(() => {
    const fetchData = async () => {
      setData([])
        try{
          const data = {fromDate,toDate,shift}
          const inspectionData = await ReportsInspectionsApi(data)
          setData(inspectionData?.data?.data)
          setPdfSummaryData(inspectionData?.data?.summary)
          console.log("reports data",inspectionData?.data?.summary);
          
        }catch(err){
        console.log(err)
      }
    }
    if(fromDate && toDate){
      fetchData()
    }
    else{
      message.error('Please select both from and to date');
    }
  },[fromDate,toDate,shift])
  
  const fetchData = async () => {
    setData([])
    try{
      if(fromDate && toDate){
        const data = {fromDate,toDate,shift}
        const inspectionData = await ReportsInspectionsApi(data)
        setData(inspectionData?.data?.data)
        setPdfSummaryData(inspectionData?.data?.summary)
      }
        else{
        message.error('Please select both from and to date');
        } 
      }catch(err){
      console.log(err)
    }
  }

  return (
    <div className='reports_main'>
      <PageHeaders title={"Reports"}  />
      <ShiftsTab shift={shift} handleShift={handleShift} />
      <div className='reports_main_content'>
        <div className='reports_main_content_header'>
          <SearchButton value={searchValue} handleChange={handleSearchChange} />
          <div className='reports_main_content_header_right'>
            <CommonButton title="PDF" svg={<PdfSvg />} handleFunc={() => handlePdfDownload({user:user?.username,pdfSummaryData,data,fromDate, toDate,source:"Inspections"})}/>
            <CommonButton title="CSV" svg={<CsvSvg />} handleFunc={() => handleCsvDownload(data,`${fromDate} To ${toDate}`)}/>
            <DateRangePicker onRangeChange={onRangeChange} />
            <RefreshButton handleFunc={fetchData}/>
          </div>
        </div>
        <Table page={page} headers={inspection_headers} data={filteredData} title="Inspections"/>
        {filteredData.length > 0 && <Pagination handlePageChange={handlePageChange} data={filteredData} page={page} handleGoToNumberChange={handleGoToNumberChange} goToNumber={goToNumber} handlePageChangeOnGoToNumberChange={handlePageChangeOnGoToNumberChange} />}
      </div>
    </div>
  )
}
