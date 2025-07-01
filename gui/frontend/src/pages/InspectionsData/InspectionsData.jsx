import React, { useEffect, useState } from 'react'
import Navbar from '../../components/navbar/Navbar'
import Table from '../../components/tables/Table'
import { inspection_headers } from '../../utils/initialData'
import { useParams } from 'react-router-dom'
import { GetInspectionsApi } from '../../services/inspectionService'
import { BoxHeader } from '../../components/cards/Card'
import { useAuth } from '../../context/AuthContext'

export default function () {

    const [data,setData] = useState([])
    const formattedDate = new Date().toLocaleDateString('en-GB').replace(/\//g, '-')
    const {title,paramsData} = useParams();
    console.log(title,paramsData);
    const {user} = useAuth();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const parsedData = JSON.parse(atob(paramsData));
                console.log(parsedData);
                const totalInspections = await GetInspectionsApi(title,parsedData);
                setData(totalInspections?.data)
            } catch (err) {
                console.log("Error in decoding the query parameters/backend api");
            }
        }
        if(title && paramsData){
            fetchData();
        }
    },[paramsData])
  return (
    <div>
        <Navbar />
        <div style={{display:'flex',flexDirection:'column',gap:'24px',padding:'102px 64px'}}>
            <BoxHeader title={`${title} Inspections - ${formattedDate} (${data?.length})`} source="Software Inspections Page" date={formattedDate} handleFunc={() => window.close()} data={data} user={user} />
            <Table page={0} headers={inspection_headers} data={data} title='Total Inspections' />
        </div>
    </div>
  )
}
