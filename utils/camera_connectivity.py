import cv2

rtsp_url = 'rtsp://admin:Admin%23123@192.168.1.13:554/media/video1'

cap = cv2.VideoCapture(rtsp_url)
while True:
    if not cap.isOpened():
        print("Failed to connect to camera stream")
    else:
        ret, frame = cap.read()
        if ret:
            print("Connection OK, frame grabbed!")
            # frame is a numpy array, you can process or display it
            # e.g. cv2.imshow("Frame", frame); cv2.waitKey(0)
        else:
            print("Connected but failed to grab a frame")

cap.release()
