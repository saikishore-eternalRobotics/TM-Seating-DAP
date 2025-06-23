import gi
gi.require_version('Gst', '1.0')
from gi.repository import Gst

import numpy as np
import cv2

Gst.init(None)

def grab_gst_frame(rtsp_url, width, height):
    pipeline_desc = (
        f"rtspsrc location={rtsp_url} latency=100 ! "
        "rtph264depay ! h264parse ! avdec_h264 ! videoconvert ! "
        f"video/x-raw,format=RGB,width={width},height={height} ! appsink name=sink"
    )

    pipeline = Gst.parse_launch(pipeline_desc)
    sink = pipeline.get_by_name("sink")
    sink.set_property("emit-signals", True)
    sink.set_property("sync", False)

    pipeline.set_state(Gst.State.PLAYING)

    # Pull one frame
    sample = sink.emit("try-pull-sample", Gst.SECOND * 5)

    if sample:
        buffer = sample.get_buffer()
        result, map_info = buffer.map(Gst.MapFlags.READ)
        if result:
            frame_bytes = map_info.data
            frame = np.frombuffer(frame_bytes, dtype=np.uint8).reshape((height, width, 3))
            buffer.unmap(map_info)
            pipeline.set_state(Gst.State.NULL)
            return frame
        buffer.unmap(map_info)

    pipeline.set_state(Gst.State.NULL)
    print("⚠️ Failed to grab frame")
    return None

# Usage
rtsp_url = "rtsp://admin:Admin%23123@192.168.1.13:554/media/video1"
frame = grab_gst_frame(rtsp_url, width=1920, height=1080)

if frame is not None:
    cv2.imshow("Frame from GStreamer", frame)
    cv2.waitKey(0)
    cv2.destroyAllWindows()
