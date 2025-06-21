import './Analytics.css'
import {PageHeaders, ShiftsTab, SummaryCards } from '../../components/cards/Card.jsx';
import { currentDate, cards_data } from '../../utils/initialData.jsx';
import { useState,lazy,useEffect, use } from 'react';
import { BoxHeader } from '../../components/cards/Card.jsx';
const ModelSummary = lazy(() => import('../../components/charts/GroupedBarChart.jsx'));
const InspectionSummary = lazy(() => import('../../components/charts/PieChart.jsx'));
const DailyInspections = lazy(() => import('../../components/charts/DoubleAxisBarChart.jsx'));
const VariantSummary = lazy(() => import('../../components/charts/HorizontalGroupedBarChart.jsx'));
import ChartLoader from '../../components/ChartLoader/ChartLoader.jsx';
import { updateCardsData } from '../../utils/utilsFunctions.jsx';
import { AnalyticsTotalInspectionsApi, AnalyticsModelTypewiseInspectionsApi, AnalyticsVariantwiseInspectionsApi, AnalyticsDefectsApi, AnalyticsDailyInspectionsApi } from '../../services/inspectionService.jsx';

export default function Analytics() {

  const [fromDate, setFromDate] = useState(currentDate())
  const [toDate, setToDate] = useState(currentDate())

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

  const [cardsData,setCardsData] = useState(cards_data)
  const [modelsData,setModelsData] = useState([])
  const [variantsData,setVariantsData] = useState([])
  const [inspectionsData,setInspectionsData] = useState()
  const [dailyInspectionsData,setDailyInspectionsData] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      setCardsData(cards_data)
      setInspectionsData({ })
      setModelsData([])
      setVariantsData([])
      setDailyInspectionsData([])
        try{
          const data = {fromDate,toDate,shift}
          const totalInspectionRes = await AnalyticsTotalInspectionsApi(data);
          const updatedCards=updateCardsData(cardsData,totalInspectionRes?.data)
          setCardsData(updatedCards);
          const modelSummaryData = await AnalyticsModelTypewiseInspectionsApi(data)
          if (modelSummaryData?.data?.length) {
            const totals = modelSummaryData.data.reduce(
              (acc, curr) => {
                acc.ok_inspections += curr.ok_inspections || 0;
                acc.ng_inspections += curr.ng_inspections || 0;
                return acc;
              },
              { ok_inspections: 0, ng_inspections: 0 }
            );
            setInspectionsData(totals);
          }
          setModelsData(modelSummaryData?.data)
          const variantSummaryData = await AnalyticsVariantwiseInspectionsApi(data)          
          setVariantsData(variantSummaryData?.data)
          const dailyInspectionSummaryData = await AnalyticsDailyInspectionsApi(data)
          setDailyInspectionsData(dailyInspectionSummaryData?.data)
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
      setCardsData(cards_data)
      setInspectionsData({ })
      setModelsData([])
      setVariantsData([])
      setDailyInspectionsData([])
      try{
        if(fromDate && toDate){
          const data = {fromDate,toDate,shift}
          const totalInspectionRes = await AnalyticsTotalInspectionsApi(data);
          const updatedCards=updateCardsData(cardsData,totalInspectionRes?.data)
          setCardsData(updatedCards);
          const modelSummaryData = await AnalyticsModelTypewiseInspectionsApi(data)
          if (modelSummaryData?.data?.length) {
            const totals = modelSummaryData.data.reduce(
              (acc, curr) => {
                acc.ok_inspections += curr.ok_inspections || 0;
                acc.ng_inspections += curr.ng_inspections || 0;
                return acc;
              },
              { ok_inspections: 0, ng_inspections: 0 }
            );
            setInspectionsData(totals);
          }
          setModelsData(modelSummaryData?.data)
          const variantSummaryData = await AnalyticsVariantwiseInspectionsApi(data)
          setVariantsData(variantSummaryData?.data)
          const dailyInspectionSummaryData = await AnalyticsDailyInspectionsApi(data)
          setDailyInspectionsData(dailyInspectionSummaryData?.data)
        }
         else{
          message.error('Please select both from and to date');
         } 
        }catch(err){
        console.log(err)
      }
    }

  return (
    <div className='analytics_main'>
      <PageHeaders title={"Analytics"} onRangeChange={onRangeChange} handleFunc={fetchData} />
      <ShiftsTab shift={shift} handleShift={handleShift} />
      <SummaryCards cardsData={cardsData} />
      <div className='analytics_charts'>
        <div className='analytics_pie_pareto_charts'>
          <div className='analytics_chart'>
            <BoxHeader title="Inspections Summary" />
            <ChartLoader Component={<InspectionSummary inspections_data={inspectionsData} />} />
          </div>
          <div className='analytics_chart'>
            <BoxHeader title="Models Summary" />
            <ChartLoader Component={<ModelSummary model_summary_data={modelsData}/> } />
          </div>
        </div>
        <div className='analytics_models_chart'>
          <BoxHeader title="Model Numbers Summary" />
          <ChartLoader Component={<VariantSummary variant_summary_data={variantsData}/> } />
        </div>
      </div>
      <div className='analytics_daily_chart'>
        <BoxHeader title="Daily Inspections" />
        <ChartLoader Component={<DailyInspections daily_inspections_data={dailyInspectionsData} /> } />
      </div>
    </div>
  )
}
