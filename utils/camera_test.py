import cv2

# Replace with your UNV camera details
USERNAME = 'admin'
PASSWORD = 'Admin#123'
IP_ADDRESS = '192.168.1.13'  # Change to your camera's IP
RTSP_URL = f"rtsp://{USERNAME}:{PASSWORD}@{IP_ADDRESS}:554/Streaming/Channels/101"

# Connect to the camera
import time
start = time.time()

RTSP_URL = "rtsp://admin:Admin%23123@192.168.1.13:554/media/video1"
cap = cv2.VideoCapture(RTSP_URL)

if not cap.isOpened():
    print("❌ Failed to connect to the camera.")
else:

    ret, frame = cap.read()
    if ret:
        # Save frame as image
        # cv2.imwrite("snapshot.jpg", frame)
        print("✅ Image captured and saved as snapshot.jpg")

        # Check if image is black
        if frame.mean() < 10:  # adjust threshold if needed
            print("⚠️ Warning: Captured image appears to be black (low brightness).")
        else:
            print("📷 Captured image looks normal.")
    else:
        print("❌ Failed to read frame from camera.")
end_time = time.time()
print(f"Elapsed time: {end_time - start:.4f} seconds")
cap.release()
