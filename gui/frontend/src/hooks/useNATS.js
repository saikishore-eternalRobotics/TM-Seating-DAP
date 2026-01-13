import { useEffect, useRef, useState } from "react";
import { connect, StringCodec, JSONCodec } from "nats.ws";
import { toast } from "react-toastify";

const useNATS =({url = "ws://localhost:9222", maxRetries = 5, baseRetryDelay = 3000} = {}) =>{
    
    const ncRef = useRef(null);
    const retryCount = useRef(0);
    const reconnectTimeout = useRef(null);
    const subsRef = useRef([]);

    const sc = StringCodec();
    const jc = JSONCodec();

    const [isConnected, setIsConnected] = useState(false);

    const [images, setImages] = useState({
        camera1: [],
        camera2: [],
        camera3: [],
        camera4: [],
        camera5: [],
    });


    const [inspectionResult, setInspectionResult] = useState(null);
    const [machineState, setMachineState] = useState("--");
    const [plc, setPlc] = useState("--");
    const [cameraStatus1, setCameraStatus1] = useState(false);
    const [cameraStatus2, setCameraStatus2] = useState(false);
    const [cameraStatus3, setCameraStatus3] = useState(false);
    const [cameraStatus4, setCameraStatus4] = useState(false);
    const [cameraStatus5, setCameraStatus5] = useState(false);

    const [power, setPower] = useState("--");
    const [popupData, setPopupData] = useState(null);

    const notify = (data) => toast(data);

    const connectToNATS = async () => {
        if (retryCount.current >= maxRetries) {
        console.error("[NATS] Max retries reached");
        setIsConnected(false);
        return;
        }

        try {
        const nc = await connect({
            servers: url,
            reconnect: true,
            maxReconnectAttempts: maxRetries,
        });

        ncRef.current = nc;
        retryCount.current = 0;
        setIsConnected(true);

        console.log("[NATS] Connected");
        subscribeToSubjects(nc);
        } catch (err) {
        retryCount.current += 1;
        const delay = Math.min(
            baseRetryDelay * 2 ** (retryCount.current - 1),
            30000
        );
        console.error("[NATS] Connection failed. Retrying...", err);
        reconnectTimeout.current = setTimeout(connectToNATS, delay);
        }
    };

    const subscribeToSubjects = (nc) => {
        const subscribe = async (subject, handler, decoder = sc) => {
        const sub = nc.subscribe(subject);
        subsRef.current.push(sub);

        (async () => {
            for await (const msg of sub) {
            handler(decoder.decode(msg.data));
            }
        })();
        };

        // Cameras
        ["camera1", "camera2", "camera3", "camera4", "camera5"].forEach((cam) => {
        subscribe(`inference.${cam}.annotatedImage`, (data) => {
            setImages(prev => ({
                ...prev,
                camera1: [...prev.camera1, newImageBase64],
                camera2: [...prev.camera2, newImageBase64],
                camera3: [...prev.camera3, newImageBase64],
                camera4: [...prev.camera4, newImageBase64],
                camera5: [...prev.camera5, newImageBase64],
            }));

        });
        });

        subscribe("inspection.result", (data) => {
        try {
            setInspectionResult(JSON.parse(data));
        } catch (e) {
            console.error("Invalid JSON inspection.result");
        }
        });

        subscribe("machine.state", setMachineState);
        subscribe("plc.state", setPlc);
        subscribe("power.state", setPower);

        subscribe("camera.status.1", (d) => setCameraStatus1(d === "true"));
        subscribe("camera.status.2", (d) => setCameraStatus2(d === "true"));
        subscribe("camera.status.3", (d) => setCameraStatus3(d === "true"));
        subscribe("camera.status.4", (d) => setCameraStatus4(d === "true"));
        subscribe("camera.status.5", (d) => setCameraStatus5(d === "true"));

        subscribe("info", notify);
        subscribe("warning", (d) => setPopupData({ title: popupData, data: d }));

        subscribe("error", (d) => {
        try {
            setPopupData({ title: "Error", data: JSON.parse(d) });
        } catch {
            setPopupData({ title: "Error", data: d });
        }
        });
    };

    const publish = (subject, payload) => {
        if (!ncRef.current) {
        console.warn("[NATS] Not connected");
        return;
        }

        const data =
        typeof payload === "object"
            ? jc.encode(payload)
            : sc.encode(String(payload));

        ncRef.current.publish(subject, data);
    };

    useEffect(() => {
        connectToNATS();

        return () => {
        subsRef.current.forEach((s) => s.unsubscribe());
        subsRef.current = [];
        ncRef.current?.close();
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
        cameraStatus4,
        cameraStatus5,
        power,
        popupData,

        publishStartStop: (val) =>
        publish("inspection.command", val),

        publishDataCollection: (val) =>
        publish("data.collection", val),

        publishMasterData: (val) =>
        publish("master.data", val),

        publishDataCollectionData: (val) =>
        publish("data.collection.data", val),

        publishShutdown: (val) =>
        publish("system.shutdown", val),
    };
}

export default useNATS;