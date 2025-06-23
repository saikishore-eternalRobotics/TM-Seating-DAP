import time
import numpy as np
import cv2
import sys
from gi.repository import Gst, GLib

# Initialize GStreamer
Gst.init(None)

# --- MODIFY THESE ---
RTSP_URL = "rtsp://admin:Admin%23123@192.168.1.13:554/media/video1"
WIDTH = 1920   # set to your stream's width
HEIGHT = 1080  # set to your stream's height

import time
import numpy as np
import cv2
import sys
import gi

gi.require_version('Gst', '1.0')
from gi.repository import Gst, GLib

# Initialize GStreamer
Gst.init(None)

# --- MODIFY THESE ---
RTSP_URL = "rtsp://admin:Admin%23123@192.168.1.13:554/media/video1"
WIDTH = 1920   # set to your stream's width
HEIGHT = 1080  # set to your stream's height

# Use proper f-string formatting
pipeline_description = (
    f'rtspsrc location="{RTSP_URL}" latency=200 ! '
    'rtph264depay ! h264parse ! nvv4l2decoder ! '
    f'nvvidconv ! video/x-raw, format=RGBA, width={WIDTH}, height={HEIGHT} ! appsink name=sink'
)

pipeline = Gst.parse_launch(pipeline_description)
sink = pipeline.get_by_name("sink")


# Start the pipeline
ret = pipeline.set_state(Gst.State.PLAYING)
if ret == Gst.StateChangeReturn.FAILURE:
    print("❌ Failed to start pipeline")
    sys.exit(1)

# Wait for pipeline to be ready
bus = pipeline.get_bus()
msg = bus.timed_pop_filtered(10 * Gst.SECOND, Gst.MessageType.ERROR | Gst.MessageType.ASYNC_DONE)
if msg:
    if msg.type == Gst.MessageType.ERROR:
        err, debug = msg.parse_error()
        print(f"❌ GStreamer error: {err}, debug: {debug}")
        pipeline.set_state(Gst.State.NULL)
        sys.exit(1)

# Measure frame grab time
start = time.perf_counter()

# Try pulling a frame (wait up to 5 seconds)
sample = sink.emit("try-pull-sample", 5 * Gst.SECOND)

if sample:
    buffer = sample.get_buffer()
    result, map_info = buffer.map(Gst.MapFlags.READ)
    if result:
        frame_bytes = map_info.data
        # Convert to numpy array and reshape
        frame = np.frombuffer(frame_bytes, dtype=np.uint8).reshape((HEIGHT, WIDTH, 4))  # RGBA
        buffer.unmap(map_info)

        # Convert RGBA to BGR for OpenCV display
        bgr_frame = cv2.cvtColor(frame, cv2.COLOR_RGBA2BGR)
        cv2.imshow("RTSP Frame", bgr_frame)
        cv2.waitKey(0)
    else:
        print("❌ Failed to map buffer")
else:
    print("❌ No frame received from stream")

end = time.perf_counter()
print(f"✅ Frame grab time: {end - start:.4f} seconds")

# Clean up
pipeline.set_state(Gst.State.NULL)
cv2.destroyAllWindows()
