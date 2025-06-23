import cv2

cap = cv2.VideoCapture('rtsp://admin:Admin%23123@192.168.1.12:554/media/video1')
cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)


if not cap.isOpened():
    print("Error: Cannot open stream")
    exit()

while True:
    ret, frame = cap.read()
    if not ret:
        print("Failed to grab frame")
        break
    cv2.imshow('Frame', cv2.resize(frame,(640,640)))

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
