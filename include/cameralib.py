import cv2
import threading
import time
#!/usr/bin/env python3
"""
 * @file dbHandler.py
 * @author Jay Kumar Verma (jverma@eternalrobotics.com)
 * @brief IPCamera is lib for ip camera grabing images form rtsp links.
 * @version 1.0.0
 * @date 2025-05-27
 * 
 * @copyright Copyright (c) 2024
"""

class IPCamera:
    def __init__(self, rtsp_url, reconnect_interval=5):
        self.rtsp_url = rtsp_url
        self.reconnect_interval = reconnect_interval
        self.cap = None
        self.is_connected = False
        self.lock = threading.Lock()

    def connect(self):
        """Attempt to connect to the RTSP camera."""
        self.disconnect()  # Cleanup any previous session
        self.cap = cv2.VideoCapture(self.rtsp_url)

        # Check if connection is successful
        if self.cap.isOpened():
            self.is_connected = True
            print("[INFO] Camera connected.")
        else:
            self.is_connected = False
            print("[ERROR] Failed to connect to camera.")

    def disconnect(self):
        """Release the camera if connected."""
        with self.lock:
            if self.cap:
                self.cap.release()
                self.cap = None
            self.is_connected = False

    def reconnect(self):
        """Try reconnecting the camera."""
        print("[INFO] Attempting to reconnect...")
        self.connect()

    def grab_frame(self):
        """Grab a frame if connected."""
        with self.lock:
            if self.cap and self.is_connected:
                ret, frame = self.cap.read()
                if ret:
                    return frame
                else:
                    print("[WARNING] Failed to grab frame. Reconnecting...")
                    self.reconnect()
        return None

    def __del__(self):
        """Destructor to clean up."""
        self.disconnect()


if __name__ == "__main__":
    camera = IPCamera("rtsp://admin:eternaler4444@192.168.29.185:554/cam/realmonitor?")

    camera.connect()

    while True:
        frame = camera.grab_frame()
        if frame is not None:
            cv2.imshow("RTSP Stream", frame)
        if cv2.waitKey(1) == 27:
            break  # Exit on ESC

    cv2.destroyAllWindows()
