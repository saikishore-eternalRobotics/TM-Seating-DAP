import { useEffect, useRef, useState } from 'react';
import ROSLIB from 'roslib';

export default function useROS({
  url = 'ws://localhost:9090',
  maxRetries = 5,
  baseRetryDelay = 3000,
} = {}) {
  const rosRef = useRef(null);
  const retryCount = useRef(0);
  const reconnectTimeout = useRef(null);

  const [images, setImages] = useState({ camera1: null, camera2: null, camera3: null });
  const [inspectionResult, setInspectionResult] = useState(null);
  const [machineState, setMachineState] = useState(JSON.parse(localStorage?.getItem('machineState')) || '--');
  const [plc,setPlc] = useState(JSON.parse(localStorage?.getItem('plc')) || '--');
  const [cameraStatus1,setCameraStatus1] = useState(JSON.parse(localStorage.getItem('cameraStatus1')) || null)
  const [cameraStatus2,setCameraStatus2] = useState(JSON.parse(localStorage.getItem('cameraStatus2')) || null)
  const [cameraStatus3,setCameraStatus3] = useState(JSON.parse(localStorage.getItem('cameraStatus3')) || null)

  const [power,setPower] = useState(JSON.parse(localStorage.getItem('power')) || '--')
    

  const [isConnected, setIsConnected] = useState(false);

  const convertRosImageMessage = (msg) => {
    const { data, format } = msg;

    if (format === 'jpeg' || format === 'png') {
        return `data:image/${format};base64,${data}`;
    }

    console.warn('Unsupported image encoding:', encoding);
    return null;
    };

  const connectToROS = () => {
    if (retryCount.current >= maxRetries) {
      console.error(`[ROS] Max retries reached (${maxRetries}). Stopping attempts.`);
      setIsConnected(false);
      return;
    }

    const ros = new ROSLIB.Ros({ url });

    ros.on('connection', () => {
      console.log('[ROS] Connected!');
      retryCount.current = 0;
      rosRef.current = ros;
      setIsConnected(true);
      subscribeToTopics(rosInstance);
    });

    ros.on('error', (err) => {
      console.error('[ROS] Error:', err);
    });

    ros.on('close', () => {
      setIsConnected(false);
      retryCount.current += 1;
      const delay = Math.min(baseRetryDelay * 2 ** (retryCount.current - 1), 30000);
      console.warn(`[ROS] Connection closed. Retrying (${retryCount.current}/${maxRetries}) in ${delay / 1000}s...`);

      reconnectTimeout.current = setTimeout(connectToROS, delay);
    });
  };

   const subscribeToTopics = (ros) => {
    ['camera1', 'camera2', 'camera3'].forEach((cam) => {
      new ROSLIB.Topic({
        ros,
        name: `/inference/${cam}/annotatedImage`,
        messageType: 'sensor_msgs/CompressedImage',
      }).subscribe((msg) => {
        const imgSrc = convertRosImageMessage(msg);  
        if (imgSrc) {
            setImages((prev) => ({ ...prev, [cam]: imgSrc }));
        }
      });
    });

    new ROSLIB.Topic({
      ros,
      name: '/inspection_result',
      messageType: 'std_msgs/String',
    }).subscribe((msg) => {
      try {
        console.log(JSON.parse(msg.data));
        setInspectionResult(JSON.parse(msg.data));
      } catch (e) {
        console.error('Invalid JSON in /inspection_result:', e);
      }
    });

    new ROSLIB.Topic({
      ros,
      name: '/machine_state',
      messageType: 'std_msgs/String',
    }).subscribe((msg) => {
      setMachineState(msg.data);
      localStorage.setItem('machineState', JSON.stringify(msg.data));
    });

    new ROSLIB.Topic({
      ros,
      name: '/plc',
      messageType: 'std_msgs/String',
    }).subscribe((msg) => {
        setPlc(msg.data);
        localStorage.setItem('plc', JSON.stringify(msg.data));
    });

    new ROSLIB.Topic({
      ros,
      name: '/camera_status_1',
      messageType: 'std_msgs/String',
    }).subscribe((msg) => {
      setCameraStatus1(msg.data);
      localStorage.setItem('cameraStatus1', JSON.stringify(msg.data));
    });

    new ROSLIB.Topic({
      ros,
      name: '/camera_status_2',
      messageType: 'std_msgs/String',
    }).subscribe((msg) => {
      setCameraStatus2(msg.data);
      localStorage.setItem('cameraStatus2', JSON.stringify(msg.data));
    });

    new ROSLIB.Topic({
      ros,
      name: '/camera_status_3',
      messageType: 'std_msgs/String',
    }).subscribe((msg) => {
      setCameraStatus3(msg.data);
      localStorage.setItem('cameraStatus3', JSON.stringify(msg.data));
    });


    new ROSLIB.Topic({
      ros,
      name: '/power',
      messageType: 'std_msgs/String',
    }).subscribe((msg) => {
      setPower(msg.data);
      localStorage.setItem('power', JSON.stringify(msg.data));
    });
  };

  const publishToTopic = (topicName, messageType, data) => {
    console.log(data);
    
    if (!rosRef.current?.isConnected) {
      console.warn('[ROS] Not connected, cannot publish');
      return;
    }

    const topic = new ROSLIB.Topic({
      ros: rosRef.current,
      name: topicName,
      messageType,
    });

    let msg;
    if (typeof data === 'object') {
      msg = new ROSLIB.Message({ data: JSON.stringify(data) });
    } else {
      msg = new ROSLIB.Message({ data });
    }

    topic.publish(msg);
  };

  useEffect(() => {
    connectToROS();

    return () => {
      if (rosRef.current) {
        rosRef.current.close();
        rosRef.current = null;
      }
      clearTimeout(reconnectTimeout.current);
    };
  }, []);

  const publishStartStop = (inspectionState) => publishToTopic('/inspection_command', 'std_msgs/String', inspectionState);
  const publishDataCollection = (dataCollectionState) => publishToTopic('/data_collection', 'std_msgs/Bool', dataCollectionState);
  const publishMasterData = (masterData) => publishToTopic('/master_data', 'std_msgs/String', masterData);
  const publishDataCollectionData = (dataCollectionData) => publishToTopic('/data_collection_data', 'std_msgs/String', dataCollectionData);

  return {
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
  };
}
