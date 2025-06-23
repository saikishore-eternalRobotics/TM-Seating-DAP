import ffmpeg
import numpy as np

rtsp_url = 'rtsp://admin:Admin%23123@192.168.1.13:554/media/video1'

out, _ = (
    ffmpeg
    .input(rtsp_url, rtsp_transport='tcp')
    .output('pipe:', vframes=1, format='rawvideo', pix_fmt='rgb24')
    .run(capture_stdout=True, capture_stderr=True)
)

width = 3072
height = 1728
frame = np.frombuffer(out, np.uint8).reshape([height, width, 3])
print("Frame shape:", frame.shape)
