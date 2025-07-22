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
import random
import string
import threading
from std_msgs.msg import Bool
import rospy
import threading
from sensor_msgs.msg import CompressedImage
from include.cameralib import IPCamera
from include.cameraSimulationLib import SimulatedCamera
from std_msgs.msg import Header
from include.imageSaver import ImageSaver
from datetime import datetime

class CameraClass:
    def __init__(self,
                camera_id,
                simulation_mode ,
                camera_port,
                password,
                camera_ip ,
                id,
                simulation_image_path,
                data_collection_img_path,
                ng_image_save_path
                ):
        # rospy.init_node("camera_node", anonymous=True) # missing

        # self.camera_id = rospy.get_param("~camera_id")
        # self.simulation_mode = rospy.get_param("~simulation_mode")
        # self.camera_port = rospy.get_param("~port")
        # self.password = rospy.get_param("~password")
        # self.camera_ip = rospy.get_param("~ip")
        # self.id = rospy.get_param("~id")
        # self.simulation_image_path = rospy.get_param("~simulation_image_base_path")
        
        # self.data_collection_img_path  = rospy.get_param("data_collection_image_path", "/home/jay/catkin_ws/src/vguard/data/data_collection")
        # self.ng_image_save_path =  rospy.get_param("ng_image_save_path", "/home/jay/catkin_ws/src/vguard/data/NG_images_data")
        self.camera_id = camera_id
        self.simulation_mode = simulation_mode 
        self.camera_port = camera_port
        self.password = password
        self.camera_ip = camera_ip 
        self.id = id
        self.simulation_image_path = simulation_image_path
        self.data_collection_img_path = data_collection_img_path
        self.ng_image_save_path = ng_image_save_path
        
        os.makedirs(self.data_collection_img_path, exist_ok=True)
        os.makedirs(self.ng_image_save_path, exist_ok=True)
        
        self.data_collection_flag = False
        self.image_saving_path = self.ng_image_save_path

        print("Simulation Mode: ", self.simulation_mode)
        print("Camera Port: ", self.camera_port)
        print("Camera Password: ", self.password)
        print("Camera IP: ", self.camera_ip)
        print("Camera ID: ", self.id)
        print("Simulation Image Path: ", self.simulation_image_path)

        self.image_url = "http://"+str(self.camera_ip)+"/images/snapshot.jpg"
        
        self.model_name =  "default_model_number"
        self.variant_name = "default_model_type"
        self.customer_name = "default_customer"
       
        if self.simulation_mode:
            self.simulation_camera = SimulatedCamera(self.simulation_image_path)
        else:
            self.ip_camera = IPCamera(self.image_url,self.id,self.password,self.camera_ip,self.camera_port)
        
        
        
        # self.cam_capture_sub = rospy.Subscriber("plc/camera_capture",Bool,self.captureCallback)
        # self.data_collection_flag_sub = rospy.Subscriber("/data_collection",Bool,self.dataCollectionFlagCallback)
        # self.master_recipe = rospy.Subscriber("/master_data",String, self.masterRecipeCallback)
        
        #camera Health publisher 
        self.camera_1_health = rospy.Publisher("/camera_status_1",Bool,queue_size=5)
        self.camera_2_health = rospy.Publisher("/camera_status_2",Bool,queue_size=5)
        self.camera_3_health = rospy.Publisher("/camera_status_3",Bool,queue_size=5)
        self.error_log_pub = rospy.Publisher("log/string",String,queue_size=20)
        
        self.camera_health_publisher_dic = {
            "camera_1":self.camera_1_health,
            "camera_2":self.camera_2_health,
            "camera_3":self.camera_3_health
        }

        # self.image_publisher = rospy.Publisher("camera/raw_image",CompressedImage,queue_size=3)
        # self.grab_done_pub = rospy.Publisher("camera/grab_done", String, queue_size=10)
        # self.camera_health_pub = rospy.Publisher("camera/health", String, queue_size=1)
        
        
        self.image_path_publisher = rospy.Publisher("camera/image_path", String, queue_size=10)
        self.camera_health_thread = threading.Thread(target=self.connectivity_checker)
        self.camera_health_thread.daemon = True 
        self.camera_health_thread.start()
        
    def masterRecipeCallback(self, msg):
        """Call back recieve the master recipe from GUI.

        Args:
            msg (string): Json string containing the master recipe.
            {"customer_name":"MSIL","model_type":"N150 Jumbo","model_number":"XYZ","cam_1_sandwich_count":3,"cam_2_sandwich_count":3,"cam_3_sandwich_count":3,"user":"V Guard"}
        """
        if msg.data:
            try:
                master_recipe = json.loads(msg.data)
                # self.logic_class.set_master_recipe(master_recipe)
                self.model_name = master_recipe.get("model_number", "default_model_number")
                self.variant_name = master_recipe.get("model_type","default_model_type")
                self.customer_name = master_recipe.get("customer_name","default_customer")
                rospy.loginfo("Master recipe updated successfully.")
            except json.JSONDecodeError as e:
                rospy.logerr(f"Failed to decode master recipe JSON: {e}")
        else:
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"CameraNode",
                "time_stamp":time_string,
                "camera_id":self.camera_id,
                "function_name":"masterRecipeCallback",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 
            rospy.logwarn("Received empty master recipe message.")
        
    def dataCollectionFlagCallback(self,msg):
        
        if msg.data:
            print("Data Collection Flag is ON")
            self.data_collection_flag = True
            self.image_saving_path = self.data_collection_img_path
        else:
            print("Data Collection Flag is OFF")
            self.data_collection_flag = False
            self.image_saving_path = self.ng_image_save_path

    def captureCallback(self,msg):
        print("captureCallback called with msg: ", msg.data)
        try:
            if msg.data:
                
                if self.simulation_mode:
                    image = self.simulation_camera.grab_frame()                    
                else: 
                    image = self.ip_camera.captureImage()
                    
                self.saveImage(image)
                return image
        except Exception as e:
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"CameraNode",
                "time_stamp":time_string,
                "camera_id":self.camera_id,
                "function_name":"captureCallback",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 

    def uniqueId(self):
        """
        Generate a unique 16-character alphanumeric string using time and randomness.
        """
        millis = int(time.time() * 1000)
        random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        time_part = format(millis, 'x')[-10:]  # Last 10 hex digits of timestamp
        return (random_part + time_part).upper()
    
    def saveImage(self,image):
        try:
            print("in the image saving Function")
            # print(self.image_saving_path)
            image_name = self.uniqueId() + ".png"
            image_folder = os.path.join(self.image_saving_path,self.customer_name,self.model_name,self.variant_name,self.camera_id)
            os.makedirs(image_folder, exist_ok=True)
            image_path = os.path.join(image_folder, image_name)
            print(image_path)
            
            cv2.imwrite(image_path,image)
            print("after writing the image  ")
            
        
            self.image_path_publisher.publish(image_path)
            
        except Exception as e:
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"CameraNode",
                "time_stamp":time_string,
                "camera_id":self.camera_id,
                "function_name":"saveImage",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg))
            
    def connectivity_checker(self):
        """
        Check the connectivity of the camera.
        """
        rate = rospy.Rate(1/2)
        while not rospy.is_shutdown():
            try:

                if self.simulation_mode:
                    self.camera_health_publisher_dic[self.camera_id].publish(True)

                else:

                    if self.ip_camera.camera_concetivity():
                        self.camera_health_publisher_dic[self.camera_id].publish(True)
                    else:
                        self.camera_health_publisher_dic[self.camera_id].publish(False)
                        time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
                        log_msg = {
                            "node_name":"CameraNode",
                            "time_stamp":time_string,
                            "camera_id":self.camera_id,
                            "function_name":"connectivity_checker",
                            "error_msg": str(f" camera is disconnected not able to ping the ip  {self.camera_ip} ")
                        }
                        self.error_log_pub.publish(json.dumps(log_msg))
            except Exception as e:
                time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
                log_msg = {
                    "node_name":"CameraNode",
                    "time_stamp":time_string,
                    "camera_id":self.camera_id,
                    "function_name":"connectivity_checker",
                    "error_msg": str(f" {e}")
                }
                self.error_log_pub.publish(json.dumps(log_msg))

            
            rate.sleep()


def main():
    time.sleep(0.4)
    CameNode = CameraClass()
    rospy.on_shutdown(lambda: rospy.loginfo("Shutting down camera node..."))
    rospy.loginfo("Camera Node is running...")
    rospy.spin()


if __name__ == "__main__":
    # main()
    camera_object = CameraClass(           

        camera_id = "camera_1",
        simulation_mode = True,
        camera_port = 1.1 ,
        password = 12345,
        camera_ip = 12345465,
        id = "admin",
        simulation_image_path = "/home/jay/catkin_ws/src/vguard/data/simulation_images/camera_1/",          
        data_collection_img_path  = "/home/jay/catkin_ws/src/vguard/data/data_collection/",
        ng_image_save_path =  "/home/jay/catkin_ws/src/vguard/data/NG_images_data"
        )



