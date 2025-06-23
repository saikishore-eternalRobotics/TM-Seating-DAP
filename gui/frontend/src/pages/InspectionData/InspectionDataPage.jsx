import React, { useEffect, useState } from 'react'
import Navbar from '../../components/navbar/Navbar'
import Table from '../../components/tables/Table'
import { inspection_headers } from '../../utils/initialData'
import { useParams } from 'react-router-dom'
import { GetInspectionsApi } from '../../services/inspectionService'
import { BoxHeader } from '../../components/cards/Card'

export default function () {

    const [data,setData] = useState([])
    const date = new Date();
    const formattedDate = date.getFullYear() + '-' +
    String(date.getMonth() + 1).padStart(2, '0') + '-' +
    String(date.getDate()).padStart(2, '0');
    const {title} = useParams();
    console.log(title);
    

    useEffect(() => {
        const fetchData = async () => {
            const totalInspections = await GetInspectionsApi(title);
            setData(totalInspections?.data)
        }
        fetchData();
    },[])
  return (
    <div>
        <Navbar />
        <div style={{display:'flex',flexDirection:'column',gap:'24px',padding:'102px 64px'}}>
            <BoxHeader title={`Inspections - ${formattedDate} (${data?.length})`} />
        <Table page={0} headers={inspection_headers} data={data} title='Total Inspections' />
        </div>
    </div>
  )
}
