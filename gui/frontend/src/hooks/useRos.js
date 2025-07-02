import { useEffect, useRef, useState } from 'react';
import ROSLIB from 'roslib';
import { toast } from 'react-toastify';
export default function useROS({ url = 'ws://localhost:9090', maxRetries = 5,baseRetryDelay = 3000} = {}) {
  const rosRef = useRef(null);
  const retryCount = useRef(0);
  const reconnectTimeout = useRef(null);
  let alreadySubscribed = false;
  const [images, setImages] = useState({ camera1: null, camera2: null, camera3: null });
  const [inspectionResult, setInspectionResult] = useState(null);
  const [machineState, setMachineState] = useState('--');
  const [plc, setPlc] = useState('--');
  const [cameraStatus1, setCameraStatus1] = useState(false);
  const [cameraStatus2, setCameraStatus2] = useState(false);
  const [cameraStatus3, setCameraStatus3] = useState(false);
  const [power, setPower] = useState('--');

  const [isConnected, setIsConnected] = useState(false);

  const notify = (data) => toast(data); 
  const [popupData,setPopupData] = useState(null)

  const connectToROS = () => {
    if (retryCount.current >= maxRetries) {
      console.error(`[ROS] Max retries reached (${maxRetries}). Stopping attempts.`);
      setIsConnected(false);
      return;
    }
    const ros = new ROSLIB.Ros({ url });

    ros.on('connection', () => {
      console.log('[ROS] Connected');
      retryCount.current = 0;
      rosRef.current = ros;
      setIsConnected(true);
      subscribeToTopics(ros);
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
    if (alreadySubscribed) return;
    alreadySubscribed = true;
    ['camera1', 'camera2', 'camera3'].forEach((cam) => {
      new ROSLIB.Topic({
        ros,
        name: `/inference/${cam}/annotatedImage`,
        messageType: 'sensor_msgs/CompressedImage',
      }).subscribe((msg) => {
        const imgSrc =  `data:image/jpeg;base64,${msg?.data}`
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
        setInspectionResult(JSON.parse(msg.data));
      } catch (e) {
        console.error('Invalid JSON in /inspection_result:', e);
      }
    });

    new ROSLIB.Topic({ ros, name: '/machine_state', messageType: 'std_msgs/String' })
      .subscribe((msg) => setMachineState(msg.data));

    new ROSLIB.Topic({ ros, name: '/plc', messageType: 'std_msgs/String' })
      .subscribe((msg) => setPlc(msg.data));

    new ROSLIB.Topic({ ros, name: '/camera_status_1', messageType: 'std_msgs/Bool' })
      .subscribe((msg) => setCameraStatus1(msg.data));

    new ROSLIB.Topic({ ros, name: '/camera_status_2', messageType: 'std_msgs/Bool' })
      .subscribe((msg) => setCameraStatus2(msg.data));

    new ROSLIB.Topic({ ros, name: '/camera_status_3', messageType: 'std_msgs/Bool' })
      .subscribe((msg) => setCameraStatus3(msg.data));

    new ROSLIB.Topic({ ros, name: '/power', messageType: 'std_msgs/String' })
      .subscribe((msg) => setPower(msg.data));

    new ROSLIB.Topic({ ros, name: '/info', messageType: 'std_msgs/String' })
      .subscribe((msg) => {
        notify(msg?.data);
      });

    new ROSLIB.Topic({ ros, name: '/warning', messageType: 'std_msgs/String' })
      .subscribe((msg) => {
        setPopupData({title:"Warning",data:msg?.data})
      });

    new ROSLIB.Topic({ ros, name: '/error', messageType: 'std_msgs/String' })
      .subscribe((msg) => {
        try {
          setPopupData({title:"Error",data:JSON.parse(msg?.data)})
        } catch (e) {
          console.error('Invalid JSON in /error:', e);
        }
      });
  };

  const publishToTopic = (topicName, messageType, data) => {
    if (!rosRef.current?.isConnected) {
      console.warn('[ROS] Not connected, cannot publish');
      return;
    }

    const topic = new ROSLIB.Topic({
      ros: rosRef.current,
      name: topicName,
      messageType,
    });

    const msg = typeof data === 'object'
      ? new ROSLIB.Message({ data: JSON.stringify(data) })
      : new ROSLIB.Message({ data });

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

  return {
    isConnected,
    images,
    inspectionResult,
    setImages,
    setInspectionResult,
    machineState,
    plc,
    cameraStatus1,
    cameraStatus2,
    cameraStatus3,
    power,
    popupData,
    publishStartStop: (val) => publishToTopic('/inspection_command', 'std_msgs/String', val),
    publishDataCollection: (val) => publishToTopic('/data_collection', 'std_msgs/Bool', val),
    publishMasterData: (val) => publishToTopic('/master_data', 'std_msgs/String', val),
    publishDataCollectionData: (val) => publishToTopic('/data_collection_data', 'std_msgs/String', val),
    publishShutdown: (val) => publishToTopic('/shutdown', 'std_msgs/Bool', val)
  };
  
}
