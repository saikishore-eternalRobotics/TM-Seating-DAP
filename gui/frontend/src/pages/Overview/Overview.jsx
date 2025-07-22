import { useEffect, useState } from 'react'
import './Overview.css'
import { BoxHeader, PageHeaders, ShiftsTab, SummaryCards } from '../../components/cards/Card.jsx';
import {cards_data,inspection_data,inspection_headers} from '../../utils/initialData.jsx';
import Table from '../../components/tables/Table.jsx';
import {OverviewTotalInspectionsApi,OverviewRecentInspectionsApi} from '../../services/inspectionService.jsx';
import { message } from 'antd';
import { minMaxDate, updateCardsData } from '../../utils/utilsFunctions.jsx';

export default function Overview() {
  const [date, setDate] = useState(() => {
    return new Date().toLocaleDateString('en-CA');
  });

  const handleDateChange = (newDate) => {
    setDate(newDate);
  };

  const handleDate = (direction) => {    
    const currentDate = new Date(date);
    if (direction === 'prev') {
      currentDate.setDate(currentDate.getDate() - 1);
    } else if (direction === 'next') {
      currentDate.setDate(currentDate.getDate() + 1);
    }
    if(currentDate > minMaxDate().maxDate || currentDate < minMaxDate().minDate){
      message.error('Date out of range');
    }else{
      setDate(currentDate.toISOString().split('T')[0]);
    }
  };

  const [shift,setShift] = useState('All')
  const handleShift = (shift) =>{
    setShift(shift)
  }
  const [cardsData,setCardsData] = useState(cards_data)
  const [inspectionData,setInspectionData] = useState([])
  const [loader,setLoader] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      setCardsData(cards_data)
      setInspectionData([])
      setLoader(true)
        try{
          const data = {date,shift}
          const totalInspectionRes = await OverviewTotalInspectionsApi(data);
          const recentInspectionRes = await OverviewRecentInspectionsApi(data);
          console.log("overview data",totalInspectionRes?.data,recentInspectionRes?.data);
          const updatedCards=updateCardsData(cardsData,totalInspectionRes?.data)
          setCardsData(updatedCards);
          setInspectionData(recentInspectionRes?.data)
        }catch(err){
        console.log(err)
      }finally{
        setLoader(false)
      }
    }
    if(date){
      fetchData()
    }
    else{
      message.error('Please select a date');
    }
  },[date,shift])

    const fetchData = async () => {
      setCardsData(cards_data)
      setInspectionData([])
      setLoader(true)
      try{
        if(date){
            const data = {date,shift}
            const totalInspectionRes = await OverviewTotalInspectionsApi(data);
            const recentInspectionRes = await OverviewRecentInspectionsApi(data);
            console.log("overview data",totalInspectionRes?.data,recentInspectionRes?.data);
            const updatedCards=updateCardsData(cardsData,totalInspectionRes?.data)
            setCardsData(updatedCards);
            setInspectionData(recentInspectionRes?.data)
        }else{
          message.error('Please select a date');
        } 
      }catch(err){
        console.log("Error in Overview fetchData",err)
      }finally{
        setLoader(false)
      }
    }

  return (
    <div className="overview_main">
      <PageHeaders title={"Overview"} date={date} handleDate={handleDate} handleDateChange={handleDateChange} handleFunc={fetchData} />
      <ShiftsTab shift={shift} handleShift={handleShift} />
      <SummaryCards cardsData={cardsData} />
      <div className='overview_main_table'>
        <BoxHeader title={`Recent Inspections (${inspectionData?.length})`} />
        <Table  headers={inspection_headers} data={inspectionData} title="Inspections" page={0} loader={loader} />
      </div>
    </div>
  )
}
