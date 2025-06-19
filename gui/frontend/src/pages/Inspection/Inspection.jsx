import Navbar from "../../components/navbar/Navbar.jsx";
import "./Inspection.css";
import { useState, useEffect } from "react";
import Popup from "../../components/popup/Popup.jsx";
import { Switch, Image, message } from "antd";
import {
  data_headers,
  result_data,
} from "../../utils/initialData.jsx";
import Card from "../../components/cards/Card.jsx";
import { SignoutButton } from "../../components/buttons/Button.jsx";
import useROS from "../../hooks/useRos.js";
import { LogoutApi } from "../../services/inspectionService.jsx";
import { data, useNavigate } from "react-router-dom";
import {InspectionResultApi,PastInspectionsApi,UploadImagesApi, GetMasterDataApi, GetMasterListApi} from '../../services/inspectionService.jsx';
import { useAuth } from "../../context/AuthContext.jsx";
import defualt_camera_icon from '../../assets/images/default_camera_icon.png';
import { EditSvg } from "../../components/svgicons/SvgIcons.jsx";
export default function Inspection() {
  const {
    isConnected,
    images,
    inspectionResult,
    machineState,
    plc,
    cameraStatus1,
    cameraStatus2,
    cameraStatus3,
    power,
    publishStartStop,
    publishDataCollection,
    publishMasterData,
    publishDataCollectionData
  } = useROS();

  const {user} = useAuth();


  const navigate = useNavigate();

  const [dataPopUptitle,setDataPopUpTitle] = useState('Load Recipe');
  const [dataPopUp, setDataPopUp] = useState(true);

  const [dataInputs, setDataInputs] = useState(null);

  const [customerNames, setCustomerNames] = useState([]);
  const [modelTypes, setModelTypes] = useState([]);
  const [modelNumbers, setModelNumbers] = useState([]);
  const [masterData,setMasterData] = useState({});

  useEffect(() => {
    const fetchMasterData = async () => {
      const hasAllInputs = dataInputs?.customer_name && dataInputs?.model_type && dataInputs?.model_number;
      try {
        if (hasAllInputs) {
          console.log("Fetching specific master data...");
          const data = await GetMasterDataApi({
            customer: dataInputs.customer_name,
            model: dataInputs.model_type,
            model_number: dataInputs.model_number
          });
          console.log(data?.data[0]);
          
          setMasterData(data?.data[0] || []);
        } else {
          const data = await GetMasterListApi({
            customer: dataInputs?.customer_name || null,
            model: dataInputs?.model_type || null,
            model_number: dataInputs?.model_number || null
          });
          setCustomerNames(data?.data?.customers);
          setModelTypes(data?.data?.models);
          setModelNumbers(data?.data?.modelNumbers);
        }
      } catch (err) {
        console.error("Failed to fetch master data:", err);
      }
    };

    fetchMasterData();
  }, [
    dataInputs?.customer_name,
    dataInputs?.model_type,
    dataInputs?.model_number
  ]);


  const [inputErrors, setInputErrors] = useState({
    customer_name: null,
    model_type: null,
    model_number: null
  });

  const [inspectionStatus, setInspectionStatus] = useState("Stop");

  const [dataCollection, setDataCollection] = useState(
    JSON.parse(localStorage.getItem("dataCollection")) || false
  );

  const handleDataCollection = () => {
    if(inspectionStatus === "Start"){
      message.error("Please stop the inspection to change the data collection mode.");   
    }
    else{
      setDataPopUp(true)
      const newValue = !dataCollection;
      if(newValue){
        setDataPopUpTitle("Data Collection Mode")
      }else{
        setDataPopUpTitle("Disable Data Collection Mode")
      }
    }
  };

  const [dataCollectionInputs,setDataCollectionInputs] = useState(JSON.parse(localStorage.getItem('dataCollectionInputs')) || null)
  const [dataCollectionInputErrors, setDataCollectionInputErrors] = useState({
    customer_name: null,
    model_number: null
  });

  const handleInspectionStatus = () => {
    if(dataInputs === null){
      message.error("Please Load the recipe before starting the inspection");
      return
    }
    const nextStatus = inspectionStatus === "Stop" ? "Start" : "Stop";
    setInspectionStatus(nextStatus);
    if (isConnected) {
      publishStartStop(nextStatus.toLowerCase());
      console.log(
        `[ROS] Published inspection status: ${nextStatus.toLowerCase()}`
      );
    }
    else{
      console.log("ROS not connected. Could not publish inspection status.");
      message.error("Something went wrong.");
    }
  };

  const handleSelectChange = (key, value) => {
    console.log(key,value,dataPopUptitle);
    
    if(dataPopUptitle === "Load Recipe"){
      setDataInputs((prev) => ({
        ...prev,
        [key]: value,
      }));
    // Clear error if input becomes valid
      setInputErrors((prev) => ({
        ...prev,
        [key]: value
          ? ""
          : `${key.charAt(0).toUpperCase() + key.slice(1)} is required.`,
      }));
    }
    else if(dataPopUptitle === "Data Collection Mode"){
      setDataCollectionInputs((prev) => ({
        ...prev,
        [key]: value,
      }));
      // Clear error if input becomes valid
      setDataCollectionInputErrors((prev) => ({
        ...prev,
        [key]: value
          ? ""
          : `${key.charAt(0).toUpperCase() + key.slice(1)} is required.`,
      }));
    }
  };

  const handleCancel = () => {
    setDataPopUp(false);
    if(dataPopUptitle === "Data Collection Mode"){
      setDataCollectionInputs(null)
      setDataCollectionInputErrors({
        customer_name: null,
        model_number: null
      })
    }
    else if(dataPopUptitle === "Load Recipe"){
        if (JSON.stringify(dataInputs) !== JSON.stringify(prevDataInputs)) {
          setDataInputs(prevDataInputs);
        }
        setInputErrors({
          customer_name: null,
          model_type: null,
          model_number: null
        })
    }
  };

  const handleDisableDataCollection = () => {
    if (isConnected) {
      publishDataCollection(false);
      setDataPopUp(false)
      setDataCollection(false)
      localStorage.setItem("dataCollection", JSON.stringify(false));
      setDataCollectionInputs(null)
      localStorage.setItem('dataCollectionInputs', JSON.stringify(null));
      setDataCollectionInputErrors({
        customer_name: null,
        model_number: null
      });
    }
    else{
      console.error("ROS is not connected. Could not publish data");
      message.error("Something went wrong.")
    }
  }

  const handleClear = () => {
    if(dataPopUptitle === "Data Collection Mode"){
      setDataCollectionInputs(null)
      setDataCollectionInputErrors({
        customer_name: null,
        model_number: null
      })
    }
    else if(dataPopUptitle === "Load Recipe"){
        setDataInputs(null);
        setInputErrors({
          customer_name: null,
          model_type: null,
          model_number: null
        })
        setMasterData({});
    }
  };

  const handleLoadRecipe = () => {
    console.log(dataPopUptitle,dataCollectionInputs);
    
    if(dataPopUptitle === "Load Recipe"){
        const errors = {
        customer_name: (dataInputs && dataInputs?.customer_name) ? "" : "Customer Name is required.",
        model_type: (dataInputs && dataInputs?.model_type ? "" : "Model Type is required."),
        model_number: (dataInputs && dataInputs?.model_number) ? "" : "Model Number is required."
      };

      if ( errors.customer_name || errors.model_type || errors.model_number) {
        setInputErrors(errors);
        return;
      }
      console.log(dataInputs,masterData);


      // Send data to ROS
      if (isConnected) {
        publishMasterData(masterData);
        console.log(
          `[ROS] Published live data: ${JSON.stringify(masterData)}`
        );
        setDataPopUp(false);
      }
      else{
        console.log("ROS not connected. Could not publish inspection status.");
        message.error("Something went wrong.");
      }
    }else if(dataPopUptitle === "Data Collection Mode"){
      const errors = {
        customer_name: ( dataCollectionInputs && dataCollectionInputs.customer_name) ? "" : "Variant is required.",
        model_number: ( dataCollectionInputs && dataCollectionInputs.model_number) ? "" : "Model Number is required."
      }
      const hasError =
        errors.customer_name ||
        errors.model_number
      if (hasError) {
        setDataCollectionInputErrors(errors);
        return;
      }
      console.log(dataCollectionInputs);
      if (isConnected) {
        publishDataCollection(true);
        publishDataCollectionData(dataCollectionInputs);
        console.log(`[ROS] Published data collection status: ${true}, data published is ${JSON.stringify(dataCollectionInputs)}`);
        setDataCollection(true)
        localStorage.setItem("dataCollection", JSON.stringify(true));
        localStorage.setItem('dataCollectionInputs', JSON.stringify(dataCollectionInputs));
        setDataPopUp(false);
      }
      else{
        console.log("ROS not connected. Could not publish data collection status.");
        message.error("Something went wrong.");
      }
    }
    
  };

  const [pastInspections,setPastInspections] = useState([]);

  useEffect(()=>{
    const insertData = async () => {
      const customerName = dataCollection ? '--' : dataInputs?.customer_name;
      const modelType = dataCollection ? dataCollectionInputs?.model_type : dataInputs?.model_type;
      const modelNumber = dataCollection ? dataCollectionInputs?.model_number : dataInputs?.model_number;
      console.log(inspectionResult,customerName,modelType,modelNumber,user?.username);
      
      try{
        if(isConnected && inspectionResult && customerName && modelType && modelNumber && user?.username){
          const inputs= {...inspectionResult,customerName:customerName,modelType:modelType,modelNumber:modelNumber,user:user?.username,dataCollection:dataCollection};
          console.log(inputs);
          
          const result = await InspectionResultApi(inputs);
        }
      }catch(e){
        console.log(e);
      }

      try{
        const pastData = await PastInspectionsApi();
        setPastInspections(pastData?.data);
        console.log("past",pastData?.data);
      }catch(e){
        console.log(e);
      }
    }
    if(isConnected){
      insertData();
    }
  },[inspectionResult,isConnected])

useEffect(() => {
  const saveImages = async () => {
    const { camera1, camera2, camera3 } = images || {};
    const inspection_id = inspectionResult?.inspection_id;    

    if (!inspection_id || ( !camera1 && !camera2 && !camera3)) {
      console.log("Images or inspection_id not found");
      return;
    }
    const data ={inspection_id,images,model_number:dataInputs?.model_number}
    try {
      console.log("uploading images", data);
      await UploadImagesApi(data);
      console.log('Images uploaded successfully');
    } catch (err) {
      console.error('Error uploading images:', err);
    }
  };

  if (isConnected && images && inspectionResult) {
    saveImages();
  }
}, [inspectionResult, images,isConnected]);

const [prevDataInputs, setPrevDataInputs] = useState(null);
const handleOpenDataPopUp = () => {
  setDataPopUp(true);
  setDataPopUpTitle("Load Recipe")
  setPrevDataInputs(JSON.parse(JSON.stringify(dataInputs)));
}
  

  // If ROS is not connected, block rendering
  if (!isConnected) {
    return (
      <div className="inspection_main_cameras_not_connected">
        Wait while ROS connects...
      </div>
    );
  }

  if (!cameraStatus1 || !cameraStatus2 || !cameraStatus3) {
    const disconnected = [];
    if (!cameraStatus1) disconnected.push("Camera 1");
    if (!cameraStatus2) disconnected.push("Camera 2");
    if (!cameraStatus3) disconnected.push("Camera 3");

    const message =
      disconnected.length === 3
        ? "All Disconnected"
        : `Disconnected: ${disconnected.join(", ")}`;

    return (
      <div className="inspection_main_cameras_not_connected">
        {message}
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      const res = await LogoutApi();
      console.log("logout response", res);
    } catch (e) {
      console.log("error logging out", e);
    } finally {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  return (
    <>
      <Navbar />
      <div className="inspection_main">
        <Image.PreviewGroup>
          <div className="inspection_main_parent_div">
            <div className="inspection_main_cams">
              <div className="inspection_main_cam">
                <p>CAM-1</p>
                {
                  images?.camera1 ? <Image
                    src={images.camera1 }
                    style={{ width: "100%", height: "calc(50vh - 125px)" }}
                  /> : 
                  <div className="inspection_main_cam_no_image"> 
                    <img src={ defualt_camera_icon} alt="Default Camera" />
                  </div>
                }
              </div>
              <div className="inspection_main_cam">
                <p>CAM-2</p>
                {
                  images?.camera2 ? <Image
                    src={images.camera2 }
                    style={{ width: "100%", height: "calc(50vh - 125px)" }}
                  /> : 
                  <div className="inspection_main_cam_no_image"> 
                    <img src={ defualt_camera_icon} alt="Default Camera" />
                  </div>
                }
              </div>
            </div>
            <div className="inspection_main_cams">
              <div className="inspection_main_cam">
                <p>CAM-3</p>
                {
                  images?.camera3 ? <Image
                    src={images.camera3 }
                    style={{ width: "100%", height: "calc(50vh - 125px)" }}
                  /> : 
                  <div className="inspection_main_cam_no_image"> 
                    <img src={ defualt_camera_icon} alt="Default Camera" />
                  </div>
                }
              </div>
              <div className="inspection_main_analytics">
                <p className="inspection_main_analytics_head_text">
                  Inspections ({pastInspections?.data?.length ? pastInspections?.data[0]?.date.split(' ')[0] : new Date().toLocaleDateString('en-GB').replace(/\//g, '-')})
                </p>
                <div className="inspection_main_analytics_counts">
                  <Card
                    title="Total"
                    value={pastInspections?.summary?.total_inspections || 0}
                    parentClassName="inspection_main_analytics_counts_item inspection_main_analytics_counts_item_border_blue"
                    childClassName="inspection_main_analytics_counts_item_head inspection_main_analytics_counts_item_blue_text"
                    childClassName2="inspection_main_analytics_counts_item_value inspection_main_analytics_counts_item_blue_text"
                  />
                  <Card
                    title="OK"
                    value={pastInspections?.summary?.ok_inspections || 0}
                    parentClassName="inspection_main_analytics_counts_item inspection_main_analytics_counts_item_border_green"
                    childClassName="inspection_main_analytics_counts_item_head inspection_main_analytics_counts_item_green_text"
                    childClassName2="inspection_main_analytics_counts_item_value inspection_main_analytics_counts_item_green_text"
                  />
                  <Card
                    title="NG"
                    value={pastInspections?.summary?.ng_inspections || 0}
                    parentClassName="inspection_main_analytics_counts_item inspection_main_analytics_counts_item_border_red"
                    childClassName="inspection_main_analytics_counts_item_head inspection_main_analytics_counts_item_red_text"
                    childClassName2="inspection_main_analytics_counts_item_value inspection_main_analytics_counts_item_red_text"
                  />
                  <Card
                    title="Percent NG"
                    value={`${
                      pastInspections?.summary?.total_inspections
                        ? ((pastInspections.summary.ng_inspections / pastInspections.summary.total_inspections) * 100).toFixed(2)
                        : 0
                    }%`}
                    parentClassName="inspection_main_analytics_counts_item inspection_main_analytics_counts_item_border_dark_red"
                    childClassName="inspection_main_analytics_counts_item_head inspection_main_analytics_counts_item_dark_red_text"
                    childClassName2="inspection_main_analytics_counts_item_value inspection_main_analytics_counts_item_dark_red_text"
                  />
                </div>
                <p className="inspection_main_analytics_head_text">
                  Previous Inspections ({pastInspections?.data?.length || 0})
                </p>
                <div className="inspection_main_analytics_data">
                  <div className="inspection_main_analytics_data_item">
                    {data_headers.map((header, index) => (
                      <p
                        key={index}
                        className="inspection_main_analytics_data_item_text bold-text"
                      >
                        {header}
                      </p>
                    ))}
                  </div>
                  {pastInspections?.data?.map((item, index) => (
                    <div
                      className="inspection_main_analytics_data_item"
                      key={index}
                    >
                      <p
                        className={`inspection_main_analytics_data_item_text${
                          item?.inspection_result == "NG"
                            ? " ng_colored_bg"
                            : item?.inspection_result == "OK"
                            ? " ok_colored_bg"
                            : ""
                        }`}
                      >
                        {item?.customer_name}
                      </p>
                      <p
                        className={`inspection_main_analytics_data_item_text${
                          item?.inspection_result == "NG"
                            ? " ng_colored_bg"
                            : item?.inspection_result == "OK"
                            ? " ok_colored_bg"
                            : ""
                        }`}
                      >
                        {item?.model_number}
                      </p>
                      <p
                        className={`inspection_main_analytics_data_item_text${
                          item?.inspection_result == "NG"
                            ? " ng_colored_bg"
                            : item?.inspection_result == "OK"
                            ? " ok_colored_bg"
                            : ""
                        }`}
                      >
                        {item?.inspection_result}
                      </p>
                      <p
                        className={`inspection_main_analytics_data_item_text${
                          item?.inspection_result == "NG"
                            ? " ng_colored_bg"
                            : item?.inspection_result == "OK"
                            ? " ok_colored_bg"
                            : ""
                        }`}
                      >
                        {item?.date.split(' ')[1]}
                      </p>
                      <a
                        className={`inspection_main_analytics_data_item_text${
                          item?.inspection_result == "NG"
                            ? " ng_colored_bg"
                            : item?.inspection_result == "OK"
                            ? " ok_colored_bg"
                            : ""
                        }`}
                        style={{
                          fontWeight: "600",
                          textDecoration: "underline",
                          cursor: "pointer",
                          color: "#395dab",
                        }}
                        href={`/inspectionpagesoftware/${btoa(JSON.stringify(item))}`} target="_blank"
                      >
                        Details
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Image.PreviewGroup>
        <div className="inspection_main_status">
          <div className="inspection_main_status_child">
            <button
              type="button"
              className={
                inspectionStatus === "Start"
                  ? "inspection_main_status_button_on"
                  : "inspection_main_status_button_off"
              }
              onClick={handleInspectionStatus}
              id="inspection_main_status_button"
            >
              {inspectionStatus === "Start"
                ? "Stop Inspection"
                : "Start Inspection"}
            </button>
            <div className="inspection_main_status_metadata">
              <Card
                title="Customer Name"
                value={dataInputs?.customer_name || "--"}
                parentClassName="inspection_main_status_metadata_item"
                childClassName="inspection_main_status_metadata_item_head"
                childClassName2="inspection_main_status_metadata_item_text"
              />
              <Card
                title="Model Type"
                value={dataInputs?.model_type || "--"}
                parentClassName="inspection_main_status_metadata_item"
                childClassName="inspection_main_status_metadata_item_head"
                childClassName2="inspection_main_status_metadata_item_text"
              />
              <Card
                title="Model Number"
                value={dataInputs?.model_number || "--"}
                parentClassName="inspection_main_status_metadata_item"
                childClassName="inspection_main_status_metadata_item_head"
                childClassName2="inspection_main_status_metadata_item_text"
              />
              <button type="button" className="inspection_main_status_metadata_edit_button" disabled={dataCollection === true || inspectionStatus === "Start"} onClick={handleOpenDataPopUp} style={{backgroundColor: dataCollection || inspectionStatus === "Start" ? "#ccc": null }}>
                <p>Modify / Edit Recipe</p>
                <EditSvg />
              </button>
            </div>
            <div
              className={`inspection_main_status_result${
                inspectionResult?.overall_result === true
                  ? " background_ok"
                  : inspectionResult?.overall_result === false
                  ? " background_ng"
                  : " background_white"
              }`}
            >
              <Card
                title="Inspection Result"
                value={
                  inspectionResult?.overall_result === true
                    ? "OK"
                    : inspectionResult?.overall_result === false
                    ? "NG"
                    : "--"
                }
                parentClassName="inspection_main_status_result_item"
              />
            </div>
            <Card
              title="Machine State"
              value={machineState}
              parentClassName="inspection_main_machine_state"
            />
            <div className="inspection_main_hardware_status">
              <p className="inspection_main_hardware_status_head">Status</p>
              <Card
                title="PLC"
                value={plc}
                parentClassName="inspection_main_hardware_status_item"
                childClassName="inspection_main_hardware_status_item_title"
                childClassName2={plc === "Connected" ? "success_color_text" : plc === "Not Connected" ? "failed_color_text": ""}
              />
              <Card
                title="Camera Status"
                value="All Connected"
                parentClassName="inspection_main_hardware_status_item"
                childClassName="inspection_main_hardware_status_item_title"
                childClassName2="success_color_text"
              />
              <Card
                title="Power"
                value={power}
                parentClassName="inspection_main_hardware_status_item"
                childClassName="inspection_main_hardware_status_item_title"
              />
              <Card
                title="LIT"
                value={pastInspections?.lit?.date || '--'}
                parentClassName="inspection_main_hardware_status_item"
                childClassName="inspection_main_hardware_status_item_title"
              />
            </div>
            {user?.access === "Super Admin"  && <div className="inspection_main_data_collection_parent">
              <div className="inspection_main_data_collection">
              <p>Data Collection</p>
              <Switch
                checkedChildren="ON"
                unCheckedChildren="OFF"
                checked={dataCollection}
                onChange={handleDataCollection}
              />
              </div>
              {dataCollection && <><Card
                title="Customer Name"
                value={dataCollectionInputs?.customer_name || "--"}
                parentClassName="inspection_main_status_metadata_item"
                childClassName="inspection_main_status_metadata_item_head data_Collection_text"
                childClassName2="inspection_main_status_metadata_item_text data_Collection_text"
              />
              <Card
                title="Model Number"
                value={dataCollectionInputs?.model_number || "--"}
                parentClassName="inspection_main_status_metadata_item"
                childClassName="inspection_main_status_metadata_item_head data_Collection_text"
                childClassName2="inspection_main_status_metadata_item_text data_Collection_text"
              /> </> }
            </div>}
          </div>
          <SignoutButton handleFunc={handleLogout} title={user?.username} />
        </div>
      </div>
      <Popup
        popUp={dataPopUp}
        setPopUp={setDataPopUp}
        inputData={dataPopUptitle === "Data Collection Mode" ? dataCollectionInputs : dataPopUptitle === "Load Recipe"  ? dataInputs :  null}
        title={dataPopUptitle}
        handleKeyChange={handleSelectChange}
        handleCancel={handleCancel}
        handleClear={handleClear}
        handleLoad={handleLoadRecipe}
        handleSubmit={handleDisableDataCollection}
        customerNames={customerNames}
        modelTypes={modelTypes}
        modelNumbers={modelNumbers}
        masterData={masterData}
        inputErrors={dataPopUptitle === "Data Collection Mode" ? dataCollectionInputErrors : dataPopUptitle === "Load Recipe"  ? inputErrors :  null}
      />
      {dataPopUp && <div className="popup_overlay" />}
    </>
  );
}
