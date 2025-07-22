import React, { useEffect, useState } from 'react'
import Navbar from '../../components/navbar/Navbar.jsx'
import Table from '../../components/tables/Table.jsx'
import { inspection_headers } from '../../utils/initialData.jsx'
import { useParams } from 'react-router-dom'
import { GetInspectionsApi } from '../../services/inspectionService.jsx'
import { BoxHeader } from '../../components/cards/Card.jsx'
import { useAuth } from '../../context/AuthContext.jsx';
import useROS from "../../hooks/useRos.js";

export default function () {

    const [data,setData] = useState([])
    const formattedDate = new Date().toLocaleDateString('en-GB').replace(/\//g, '-')
    const {title,paramsData} = useParams();
    console.log(title,paramsData);
    const {user} = useAuth();
    const { publishShutdown, isConnected } = useROS();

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
    const handleShutDownPublish = () => {
        if (isConnected) {
            publishShutdown(true);
        }
    }
  return (
    <div>
        <Navbar handleShutDown={handleShutDownPublish} />
        <div style={{display:'flex',flexDirection:'column',gap:'24px',padding:'102px 64px'}}>
            <BoxHeader title={`${title} Inspections - ${formattedDate} (${data?.length})`} source="Software Inspections Page" date={formattedDate} handleFunc={() => window.close()} data={data} user={user} />
            <Table page={0} headers={inspection_headers} data={data} title='Total Inspections' />
        </div>
    </div>
  )
}
