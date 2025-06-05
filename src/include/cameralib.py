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
import cv2
import threading
import time
import subprocess
import platform
import requests
from requests.auth import HTTPDigestAuth
import cv2
import numpy as np
import time

class IPCamera:
    def __init__(self,url,id,password,ip,port):
        self.image_url = url
        self.ip = ip
        self.port = port
        self.id = id
        self.password = password
        self.camera_connect()
    def ping_ip(self,ip_address, count=1, timeout=1000):
        """
        Ping an IP address to check connectivity.

        Args:
            ip_address (str): The IP address to ping.
            count (int): Number of echo requests to send.
            timeout (int): Timeout in milliseconds for each request.

        Returns:
            bool: True if ping is successful, False otherwise.
        """
        param_count = '-n' if platform.system().lower() == 'windows' else '-c'
        param_timeout = '-w' if platform.system().lower() == 'windows' else '-W'

        try:
            result = subprocess.run(
                ['ping', param_count, str(count), param_timeout, str(timeout), ip_address],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            return result.returncode == 0
        except Exception as e:
            print(f"Error: {e}")
            return False
    def camera_connect(self):

        return self.ping_ip(self.ip,count=1,timeout=200)
    
    def camera_concetivity(self):

        return self.ping_ip(self.ip,count=1,timeout=200)
    def captureImage(self):

        response = requests.get(self.image_url, auth=HTTPDigestAuth(self.id, self.password))
        # print(type(response.content))
        img_array = np.frombuffer(response.content, np.uint8)
        image_cv2 = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        return image_cv2
if __name__ =="__main__":
    url = "http://192.168.1.13:85/images/snapshot.jpg"
    ip = "192.168.1.13"
    port = "85"
    id = "admin"
    password = "Admin#123"
    camera_obj = IPCamera(url,id,password,ip,port)

    while True:
        if camera_obj.camera_concetivity():
            print("camera is connected")
            image_cv2 = camera_obj.captureImage()
            cv2.imshow("Camera Snapshot", image_cv2)
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        else:
            print("camera is not connected")
        time.sleep(2)
                
    cv2.destroyAllWindows()
        
