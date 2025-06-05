#!/usr/bin/env python3
"""
 * @file plcNode.py
 * @author Jay Kumar Verma (jverma@eternalrobotics.com)
 * @brief  The PLCNode class is a ROS node that subscribes to sensor input, triggers image capture, and publishes OK/NG signal back to PLC.
 * @version 1.0.0
 * @date 2025-06-02
 * 
 * @copyright Copyright (c) 2024
"""
import sys, os
import cv2
import numpy as np
from std_msgs.msg import String, Bool, Empty
import json
import time
import threading
from std_msgs.msg import Bool
import rospy
import threading
from sensor_msgs.msg import CompressedImage
from include.cameralib import IPCamera
from include.cameraSimulationLib import SimulatedCamera
from std_msgs.msg import Header

class CameraNode:
    def __init__(self):
        rospy.init_node("camera_node", anonymous=True) # missing

        self.camera_id = rospy.get_param("~camera_id")
        self.simulation_mode = rospy.get_param("~simulation_mode")
        self.camera_port = rospy.get_param("~port")
        self.password = rospy.get_param("~password")
        self.camera_ip = rospy.get_param("~ip")
        self.id = rospy.get_param("~id")
        self.simulation_image_path = rospy.get_param("~simulation_image_base_path")

        print("Simulation Mode: ", self.simulation_mode)
        print("Camera Port: ", self.camera_port)
        print("Camera Password: ", self.password)
        print("Camera IP: ", self.camera_ip)
        print("Camera ID: ", self.id)
        print("Simulation Image Path: ", self.simulation_image_path)

        self.image_url = "http://"+str(self.camera_ip)+"/images/snapshot.jpg"
       
        if self.simulation_mode:
            self.simulation_camera = SimulatedCamera(self.simulation_image_path)
        else:
            self.ip_camera = IPCamera(self.image_url,self.id,self.password,self.camera_ip,self.camera_port)

        self.cam_capture_sub = rospy.Subscriber("plc/camera_capture",Bool,self.captureCallback)

        self.image_publisher = rospy.Publisher("camera/raw_image",CompressedImage,queue_size=5)
        self.grab_done_pub = rospy.Publisher("camera/grab_done", String, queue_size=10)
        self.camera_health_pub = rospy.Publisher("camera/health", String, queue_size=1)

        self.camera_health_thread = threading.Thread(target=self.connectivity_checker)
        self.camera_health_thread.daemon = True 
        self.camera_health_thread.start()

    def captureCallback(self,msg):
        print("captureCallback called with msg: ", msg.data)
        if msg.data:
            if self.simulation_mode:
                image = self.simulation_camera.grab_frame()
                
                # cv2.imshow("simulation_camera", image)
                # cv2.waitKey(1)
            else:
                image = self.ip_camera.captureImage()
            if image is not None:
                compressed_msg = CompressedImage()
                compressed_msg.header = Header()
                compressed_msg.header.stamp = rospy.Time.now()
                compressed_msg.header.frame_id = self.camera_id
                compressed_msg.format = "jpg"
                success, encoded_image = cv2.imencode('.jpg', image)

                if success:
                    print("encoded_image shape: ", encoded_image.shape)
                    compressed_msg.data = np.array(encoded_image).tobytes()
                    self.image_publisher.publish(compressed_msg)
                    self.grab_done_pub.publish(self.camera_id)

                else:
                    rospy.logerr("Failed to encode image")
                    return
    def connectivity_checker(self):
        """
        Check the connectivity of the camera.
        """
        rate = rospy.Rate(1/2)
        while not rospy.is_shutdown():

            if self.simulation_mode:
                self.camera_health_pub.publish(self.camera_id)

            else:

                if self.ip_camera.camera_concetivity():
                    self.camera_health_pub.publish(self.camera_id)

            
            rate.sleep()

def main():
    time.sleep(0.4)
    CameNode = CameraNode()
    rospy.on_shutdown(lambda: rospy.loginfo("Shutting down camera node..."))
    rospy.loginfo("Camera Node is running...")
    rospy.spin()


if __name__ == "__main__":
    main()




