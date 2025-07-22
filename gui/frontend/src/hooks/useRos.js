import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import 'roslib/build/roslib';

export default function useROS({ url = 'ws://localhost:9090', maxRetries = 5,baseRetryDelay = 3000} = {}) {
  const rosRef = useRef(null);
  const retryCount = useRef(0);
  const reconnectTimeout = useRef(null);
  const alreadySubscribed = useRef(false);
  const topicsRef = useRef([]);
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

  const connectToROS = async () => {
    if (!window.ROSLIB) {
      console.error('ROSLIB not available on window');
      return;
    }

    if (rosRef.current?.isConnected) {
      console.log('[ROS] Already connected');
      return;
    }

    if (retryCount.current >= maxRetries) {
      console.error(`[ROS] Max retries reached (${maxRetries}). Stopping attempts.`);
      setIsConnected(false);
      return;
    }

    const ros = new window.ROSLIB.Ros({ url });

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
      alreadySubscribed.current = false;
      const delay = Math.min(baseRetryDelay * 2 ** (retryCount.current - 1), 30000);
      console.warn(`[ROS] Connection closed. Retrying (${retryCount.current}/${maxRetries}) in ${delay / 1000}s...`);
      reconnectTimeout.current = setTimeout(connectToROS, delay);
    });
  };

  const subscribeToTopics = (ros) => {
    if (alreadySubscribed.current) return;
    alreadySubscribed.current = true;
    const makeTopic = (config, handler) => {
      const topic = new window.ROSLIB.Topic({ ros, ...config });
      topic.subscribe(handler);
      topicsRef.current.push(topic);
    };

    ['camera1', 'camera2', 'camera3'].forEach((cam) => {
      makeTopic({ name:  `/inference/${cam}/annotatedImage`, messageType: 'sensor_msgs/CompressedImage' }, (msg) => {
        const imgSrc =  `data:image/jpeg;base64,${msg?.data}`
        if (imgSrc) {
          setImages((prev) => ({ ...prev, [cam]: imgSrc }));
        }
      });
    });

    makeTopic({ name: '/inspection_result', messageType: 'std_msgs/String' }, (msg) => {
      try {
        setInspectionResult(JSON.parse(msg?.data));
      } catch (e) {
        console.error('Invalid JSON in /inspection_result:', e);
      }
    });

    makeTopic({ name: '/machine_state', messageType: 'std_msgs/String' }, (msg) => {
      setMachineState(msg?.data);
    });

    makeTopic({ name: '/plc', messageType: 'std_msgs/String' }, (msg) => {
      setPlc(msg?.data);
    });

    makeTopic({ name: '/camera_status_1', messageType: 'std_msgs/Bool' }, (msg) => {
      setCameraStatus1(msg?.data);
    });

    makeTopic({ name: '/camera_status_2', messageType: 'std_msgs/Bool' }, (msg) => {
      setCameraStatus2(msg?.data);
    });

    makeTopic({ name: '/camera_status_3', messageType: 'std_msgs/Bool' }, (msg) => {
      setCameraStatus3(msg?.data);
    });

    makeTopic({ name: '/power', messageType: 'std_msgs/String' }, (msg) => {
      setPower(msg?.data);
    });

    makeTopic({ name: '/info', messageType: 'std_msgs/String' }, (msg) => {
      notify(msg?.data);
    });

    makeTopic({ name: '/warning', messageType: 'std_msgs/String' }, (msg) => {
      setPopupData({ title: 'Warning', data: msg?.data });
    });

    makeTopic({ name: '/error', messageType: 'std_msgs/String' }, (msg) => {
      try {
        setPopupData({ title: 'Error', data: JSON.parse(msg?.data) });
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

    const topic = new window.ROSLIB.Topic({
      ros: rosRef.current,
      name: topicName,
      messageType,
    });

    const msg = typeof data === 'object'
      ? new window.ROSLIB.Message({ data: JSON.stringify(data) })
      : new window.ROSLIB.Message({ data });

    topic.publish(msg);
  };

  useEffect(() => {
    connectToROS();
    return () => {
      topicsRef.current.forEach((t) => t.unsubscribe());
      topicsRef.current = [];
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
