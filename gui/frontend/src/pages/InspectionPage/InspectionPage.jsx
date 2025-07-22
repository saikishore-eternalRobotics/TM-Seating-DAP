import './InspectionPage.css';
import Card, { BoxHeader } from '../../components/cards/Card.jsx'
import horizontal from '../../assets/images/horizontal.jpg';
import vertical from '../../assets/images/vertical.jpg';
import { Image } from 'antd';
import Table from '../../components/tables/Table.jsx';
import {inspection_page_defect_details_headers, inspection_page_defect_details_data} from '../../utils/initialData.jsx';
import { useParams, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ImageCamApi } from '../../services/inspectionService.jsx';
import Navbar from '../../components/navbar/Navbar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useROS from "../../hooks/useRos.js";

export default function InspectionPage() {
    const { data } = useParams();
    const [inspectionData, setInspectionData] = useState(null);
    const [defectsData, setDefectsData] = useState({});
    const location = useLocation()
    const {user} = useAuth();
    const { publishShutdown, isConnected } = useROS();

    useEffect(() => {
        console.log(data);
        
        if (data) {
            try {
                const parsedData = JSON.parse(atob(data));
                setInspectionData(parsedData);
                const updatedData = inspection_page_defect_details_data.map(item => {
                    return {
                        ...item,
                        status: parsedData?.defects_details[item?.key] || ""
                    };
                });
                setDefectsData(updatedData);
                console.log(parsedData);
            } catch (err) {
                console.log("Error in decoding the query parameters");
            }
        }
    }, [data]); 

    const handleGoBack = () =>{
        window.close();
    }    
    const handleShutDownPublish = () => {
        if (isConnected) {
            publishShutdown(true);
        }
    }
  return (
    <>{location.pathname.includes('/inspectionpagesoftware/') ? <Navbar handleShutDown={handleShutDownPublish} /> : null}
    <div className='inspection_page_main' style={{padding:location.pathname.includes('/inspectionpagesoftware/') ? '90px 40px 30px 40px' : null,backgroundColor:location.pathname.includes('/inspectionpagesoftware/') ? '#f4f5f6' : null }}>
        <BoxHeader title="Inspection Details" handleFunc={handleGoBack} user={user} data={inspectionData} />
        <div className='inspection_page_main_box' style={{backgroundColor:location.pathname.includes('/inspectionpagesoftware/') ? '#fff' : null }}>
            <div className='inspection_page_main_box_top'>
                <Card title="Inspection ID" value={inspectionData?.inspection_id} parentClassName="inspection_page_main_box_top_item" childClassName="inspection_page_main_box_top_item_title" childClassName2="inspection_page_main_box_top_item_value"/>
                <Card title="Customer Name" value={inspectionData?.customer_name} parentClassName="inspection_page_main_box_top_item" childClassName="inspection_page_main_box_top_item_title" childClassName2="inspection_page_main_box_top_item_value"/>
                <Card title="Model Type" value={inspectionData?.model_type} parentClassName="inspection_page_main_box_top_item" childClassName="inspection_page_main_box_top_item_title" childClassName2="inspection_page_main_box_top_item_value"/>
                <Card title="Model Number" value={inspectionData?.model_number} parentClassName="inspection_page_main_box_top_item" childClassName="inspection_page_main_box_top_item_title" childClassName2="inspection_page_main_box_top_item_value"/>
                <Card
                    title="Status"
                    value={inspectionData?.inspection_result}
                    parentClassName="inspection_page_main_box_top_item"
                    childClassName="inspection_page_main_box_top_item_title"
                    childClassName2={`inspection_page_main_box_top_item_value ${inspectionData?.inspection_result === "OK" ? "ok_colored_text" : "ng_colored_text"}`}
                />
                <Card title="Inspection Date & Time" value={inspectionData?.date} parentClassName="inspection_page_main_box_top_item" childClassName="inspection_page_main_box_top_item_title" childClassName2="inspection_page_main_box_top_item_value"/>
                <Card title="Shift" value={inspectionData?.shift} parentClassName="inspection_page_main_box_top_item" childClassName="inspection_page_main_box_top_item_title" childClassName2="inspection_page_main_box_top_item_value"/>
                <Card title="Defects" value={inspectionData?.defects} parentClassName="inspection_page_main_box_top_item" childClassName="inspection_page_main_box_top_item_title" childClassName2={`inspection_page_main_box_top_item_value ${inspectionData?.defects === 0  ? "ok_colored_text" : "ng_colored_text"}`}/>
            </div>
            <div className='inspection_page_main_box_images'>
                <p>INSPECTION IMAGES</p>
                <div className='inspection_page_main_box_images_images'>
                    <div className='inspection_page_main_box_images_images_title'>
                        <p className={inspectionData?.ros_details?.camera_1?.final_result ? 'ok_colored_text' : 'ng_colored_text' }>CAM 1</p>
                        <p className={inspectionData?.ros_details?.camera_2?.final_result ? 'ok_colored_text' : 'ng_colored_text' }>CAM 2</p>
                        <p className={inspectionData?.ros_details?.camera_3?.final_result ? 'ok_colored_text' : 'ng_colored_text' }>CAM 3</p>
                    </div>
                    <Image.PreviewGroup>
                        <Image src={ImageCamApi('cam1',inspectionData?.inspection_id)}/>
                        <Image src={ImageCamApi('cam2',inspectionData?.inspection_id)} />
                        <Image src={ImageCamApi('cam3',inspectionData?.inspection_id)}/>
                    </Image.PreviewGroup>
                </div>
            </div>
            <div className='inspection_page_main_box_bottom_table'>
                <Table page={0} headers={inspection_page_defect_details_headers} data={defectsData} title="Inspection Page Defects" />
            </div>
        </div>
    </div>
    </>
  )
}
