import cv2
import time

# Replace with your actual RTSP URL
RTSP_URL_1 = "rtsp://admin:Admin%23123@192.168.1.11:554/media/video1"
RTSP_URL_2 = "rtsp://admin:Admin%23123@192.168.1.13:554/media/video1"
RTSP_URL_3 = "rtsp://admin:Admin%23123@192.168.1.12:554/media/video1"


import cv2

# Replace these with your actual RTSP URLs
rtsp_urls = [
    "rtsp://admin:Admin%23123@192.168.1.11:554/media/video1",
    "rtsp://admin:Admin%23123@192.168.1.13:554/media/video1",
    "rtsp://admin:Admin%23123@192.168.1.12:554/media/video1"
]

# Open the video streams
caps = [cv2.VideoCapture(url) for url in rtsp_urls]

# Window names
window_names = ['Camera 1', 'Camera 2', 'Camera 3']

# Create display windows
for name in window_names:
    cv2.namedWindow(name, cv2.WINDOW_NORMAL)

while True:
    for i, cap in enumerate(caps):
        if cap.isOpened():
            ret, frame = cap.read()
            if ret:
                cv2.imshow(window_names[i], cv2.resize(frame,(640, 640)))
            else:
                print(f"Failed to read from camera {i+1}")
        else:
            print(f"Camera {i+1} not opened")

    # Press 'q' to exit
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

# Release resources
for cap in caps:
    cap.release()
cv2.destroyAllWindows()
cv2.re

