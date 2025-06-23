
import gi
gi.require_version('Gst', '1.0')
from gi.repository import Gst

Gst.init(None)
# pipeline = Gst.parse_launch('rtspsrc location=rtsp://admin:Admin%23123@192.168.1.13:554/media/video1 ! decodebin ! videoconvert ! appsink name=sink')
pipeline = Gst.parse_launch(
    'rtspsrc location=rtsp://admin:Admin%23123@192.168.1.13:554/media/video1 latency=200 ! '
    'rtph264depay ! h264parse ! nvv4l2decoder ! nvvidconv ! video/x-raw, format=RGBA ! appsink name=sink'
)


sink = pipeline.get_by_name('sink')
pipeline.set_state(Gst.State.PLAYING)

sample = sink.emit('try-pull-sample', Gst.CLOCK_TIME_NONE)
if sample:
    buffer = sample.get_buffer()
    caps = sample.get_caps()
    # Extract frame bytes from buffer and decode accordingly
pipeline.set_state(Gst.State.NULL)
