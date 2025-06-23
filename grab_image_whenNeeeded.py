import cv2

class RTSPCamera:
    def __init__(self, url):
        self.url = url
        self.cap = cv2.VideoCapture(self.url, cv2.CAP_GSTREAMER)
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)

    def grab_frame(self):
        if not self.cap.isOpened():
            print("❌ Stream not open")
            return None
        ret, frame = self.cap.read()
        if not ret:
            print("⚠️ Failed to grab frame")
            return None
        return frame

    def release(self):
        self.cap.release()



# Example usage
# cam = RTSPCamera("rtsp://admin:Admin%23123@192.168.1.13:554/media/video1")
gst_str = (
    'rtspsrc location=rtsp://admin:Admin%23123@192.168.1.13:554/media/video1 latency=0 ! '
    'rtph264depay ! h264parse ! avdec_h264 ! videoconvert ! appsink'
)
cam = RTSPCamera(gst_str)


# When needed
import time 
while True:
    frame = cam.grab_frame()
    if frame is not None:
        cv2.imshow("Frame on Demand", frame)
        cv2.waitKey(0)
        cv2.destroyAllWindows()
    time.sleep(4)
cam.release()
