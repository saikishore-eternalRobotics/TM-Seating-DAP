import Loader from '../loader/Loader.jsx'
import { EditSvg, DeleteSvg } from '../svgicons/SvgIcons.jsx'
import './Table.css'

export default function Table({page,headers,data,title,handleChangeDataPopup,loader}) {
  return (
    <table>
        <thead>
            <tr className='table_thead_tr'>
                {
                    headers?.map((item,index) =>(
                        <th key={index}>{item}</th>
                    ))
                }
            </tr>
        </thead>
        <tbody>
            { loader ? <tr>
                    <td colSpan={headers?.length} style={{textAlign:'center'}}>
                        <Loader />
                    </td>
                </tr> : data?.length ? title === "Total Inspections" ? (data?.map((item,index ) =><tr key={index}>
                        <td>{item?.inspection_id}</td>
                        <td>{item?.customer_name}</td>
                        <td>{item?.model_type}</td>
                        <td>{item?.model_number}</td>
                        <td>{item?.date}</td>
                        <td>{item?.shift}</td>
                        <td >
                            <p style={{color:`${item?.inspection_result === "OK" ? "#36b37e" : "#ff5630"}`,
                                backgroundColor:`${item?.inspection_result === "OK" ? "rgba(215, 240, 229, 0.5)" : "rgba(255, 221, 214, 0.5)"}`,
                                textAlign:'center',padding:'6px',borderRadius:'5px',fontWeight:'600'}}
                            >
                                {item?.inspection_result}
                            </p>
                        </td>
                        <td>
                            <a href={`/inspectionpagesoftware/${btoa(JSON.stringify(item))}`} target="_blank" style={{color:'#395dab',cursor:'pointer',fontWeight:'600'}}>View Details</a>
                        </td>
                    </tr>)) :
                (data?.slice(page * 5, (page + 1) * 5).map((item,index) =>(
                    title === "Inspections" ? <tr key={index}>
                        <td>{item?.inspection_id}</td>
                        <td>{item?.customer_name}</td>
                        <td>{item?.model_type}</td>
                        <td>{item?.model_number}</td>
                        <td>{item?.date}</td>
                        <td>{item?.shift}</td>
                        <td >
                            <p style={{color:`${item?.inspection_result === "OK" ? "#36b37e" : "#ff5630"}`,
                                backgroundColor:`${item?.inspection_result === "OK" ? "rgba(215, 240, 229, 0.5)" : "rgba(255, 221, 214, 0.5)"}`,
                                textAlign:'center',padding:'6px',borderRadius:'5px',fontWeight:'600'}}
                            >
                                {item?.inspection_result}
                            </p>
                        </td>
                        <td>
                            <a href={`/inspectionpage/${btoa(JSON.stringify(item))}`} target="_blank" style={{color:'#395dab',cursor:'pointer',fontWeight:'600'}}>View Details</a>
                        </td>
                    </tr> :
                    title === "Users" ? <tr key={index}>
                        <td>{index+1}</td>
                        <td>{item?.username}</td>
                        <td>{item?.email}</td>
                        <td>{item?.access}</td>
                        <td>
                            <div className='table_actions'>
                                <div className='table_actions_icon edit' onClick={()=>handleChangeDataPopup('Edit User',item)}>
                                    <EditSvg />
                                </div>
                                <div className='table_actions_icon delete' onClick={()=>handleChangeDataPopup('Delete User',item)}>
                                    <DeleteSvg/>
                                </div>
                            </div>
                        </td>
                    </tr> : title === "Models" ? <tr key={index}>
                        <td>{index+1}</td>
                        <td>{item?.customer_name}</td>
                        <td>{item?.model_type}</td>
                        <td>{item?.model_number}</td>
                        <td>P : {item?.cam_1?.positive}, N : {item?.cam_1?.negative}, S : {item?.cam_1?.separator}</td>
                        <td>P : {item?.cam_2?.positive}, N : {item?.cam_2?.negative}, S : {item?.cam_2?.separator}</td>
                        <td>P : {item?.cam_3?.positive}, N : {item?.cam_3?.negative}, S : {item?.cam_3?.separator}</td>
                        <td>
                            <div className='table_actions'>
                                <div className='table_actions_icon edit' onClick={()=>handleChangeDataPopup('Edit Battery',item)}>
                                    <EditSvg />
                                </div>
                                <div className='table_actions_icon delete' onClick={()=>handleChangeDataPopup('Delete Battery',item)}>
                                    <DeleteSvg/>
                                </div>
                            </div>
                        </td>
                    </tr> : title === "Inspection Page Defects" ? <tr key={index}>
                        <td>{index+1}</td>
                        <td>{item?.defect_type}</td>
                        <td>
                            <p style={{color:`${item?.status === "OK" ? "#36b37e" : "#ff5630"}`,fontWeight:'600'}}>
                                {item?.status}
                            </p>
                        </td>
                    </tr> :  null
                ))) :
                <tr>
                    <td colSpan={headers?.length}>
                        <h2 style={{textAlign:'center'}}>No Data</h2>
                    </td>
                </tr>
            }   
        </tbody>
    </table>
  )
}
