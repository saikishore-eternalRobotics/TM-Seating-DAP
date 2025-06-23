# /snap/bin/ffmpeg -rtsp_transport tcp -i "rtsp://admin:Admin%23123@192.168.1.13:554/media/video1" -frames:v 1 snapshot.jpg

# import gi
# gi.require_version('Gst', '1.0')
# from gi.repository import Gst

# Gst.init(None)
# pipeline = Gst.parse_launch('rtspsrc location=rtsp://admin:Admin%23123@192.168.1.13:554/media/video1 ! decodebin ! videoconvert ! appsink name=sink')

# sink = pipeline.get_by_name('sink')
# pipeline.set_state(Gst.State.PLAYING)

# sample = sink.emit('try-pull-sample', Gst.CLOCK_TIME_NONE)
# if sample:
#     buffer = sample.get_buffer()
#     caps = sample.get_caps()
#     # Extract frame bytes from buffer and decode accordingly
# pipeline.set_state(Gst.State.NULL)

import av
import time 
start = time.time()
container = av.open('rtsp://admin:Admin%23123@192.168.1.13:554/media/video1')
end = time.time()
print(f"Elapsed time: {end - start:.4f} seconds")
# while True:
for frame in container.decode(video=0):
    img = frame.to_image()  # PIL Image
    img.show()
    break  # grab only one frame
