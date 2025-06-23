import cv2
import time

# Replace with your actual RTSP URL
RTSP_URL = "rtsp://admin:Admin%23123@192.168.1.11:554/media/video1"

# Open the RTSP stream
cap = cv2.VideoCapture(RTSP_URL)

if not cap.isOpened():
    print("❌ Failed to open RTSP stream.")
    exit(1)

print("✅ RTSP stream opened. Press 'q' to quit.")

# Initialize timing
prev_time = time.time()
frame_count = 0

while True:
    # 
    ret, frame = cap.read()

    if not ret:
        print(" Failed to grab frame")
        break

    # Count frames
    frame_count += 1
    current_time = time.time()

    # Update FPS every second
    if current_time - prev_time >= 1.0:
        fps = frame_count / (current_time - prev_time)
        prev_time = current_time
        frame_count = 0
    else:
        fps = None
    print(fps)
    # Draw FPS on frame
    if fps is not None:
        cv2.putText(frame, f"FPS: {fps:.2f}", (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)

    # Display the frame
    # cv2.imshow("RTSP Stream", cv2.resize(frame,None, fx=0.5, fy=0.5))
    cv2.imshow("RTSP Stream",cv2.resize(frame,(640,640)))

    # Exit on 'q'
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

# Clean up
cap.release()
cv2.destroyAllWindows()
# cv2.resize
