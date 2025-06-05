#!/usr/bin/env python3
"""
 * @file dbHandler.py
 * @author Jay Kumar Verma (jverma@eternalrobotics.com)
 * @brief cameraSimulationLib is simulation camera lib that will give the images of folder
 * @version 1.0.0
 * @date 2025-05-27
 * 
 * @copyright Copyright (c) 2024
"""
import os
import cv2
import threading
import glob


class SimulatedCamera:
    def __init__(self, image_folder):
        self.image_folder = image_folder
        self.image_paths = []
        self.current_index = 0
        self.is_connected = False
        self.lock = threading.Lock()
        self.connect()  # Automatically connect on initialization

    def connect(self):
        """Load images from folder and initialize state."""
        self.disconnect()  # Cleanup before reconnect

        if not os.path.isdir(self.image_folder):
            print("[ERROR] Folder not found.")
            self.is_connected = False
            return

        self.image_paths = sorted(glob.glob(os.path.join(self.image_folder, "*.*")))
        if self.image_paths:
            self.is_connected = True
            self.current_index = 0
            print(f"[INFO] Loaded {len(self.image_paths)} images for simulation.")
        else:
            print("[ERROR] No images found in folder.")
            self.is_connected = False

    def disconnect(self):
        """Reset the image list and index."""
        with self.lock:
            self.image_paths = []
            self.current_index = 0
            self.is_connected = False

    def reconnect(self):
        """Reload images from the folder."""
        print("[INFO] Reconnecting simulated camera...")
        self.connect()

    def grab_frame(self,):
        """Return the next image from the folder."""
        with self.lock:
            print("image path: ", self.image_paths)
            if self.is_connected and self.image_paths:
                print("[INFO] Grabbing frame from simulated camera...")
                img_path = self.image_paths[self.current_index]
                frame = cv2.imread(img_path)

                # Move to next image (loop if needed)
                self.current_index = (self.current_index + 1) % len(self.image_paths)
                return frame
            else:
                print("[WARNING] Simulation camera not connected or no images.")
                return None

    def __del__(self):
        self.disconnect()
if __name__ == "__main__":
    camera = SimulatedCamera("/home/jay/catkin_ws/src/vguard/data/simulation_images/camera_1")
    camera.connect()

    while True:
        frame = camera.grab_frame()
        if frame is not None:
            cv2.imshow("Simulated Camera", frame)
        if cv2.waitKey(0) == 27:  # Press ESC to quit
            break

    cv2.destroyAllWindows()
