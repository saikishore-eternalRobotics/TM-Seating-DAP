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
from std_msgs.msg import Bool
import rospy
import threading
from include.yoloinferencelib import YoloInference
from sensor_msgs.msg import CompressedImage
from include.logicClass import LogicClass
from datetime import datetime
import time
from sandwich_logic import LogicClass



class InferenceNode():
    def __init__(self):
        
        rospy.init_node("inference_node", anonymous=True) 
        
        self.model_path = rospy.get_param("~model_path")
        self.confidence_threshold = rospy.get_param("~confidence_threshold", 0.5)
        self.image_size = rospy.get_param("~image_size", [640, 640])
        self.pos_plate_threshold = rospy.get_param("~pos_plate_threshold", 100)
        self.all_infernce_results = {}
        self.annotation_img_list = {}
        self.data_collection_flag = False
        self.inference_model = YoloInference(self.model_path)
        self.inference_model.setConfi(
                confidence_threshold=self.confidence_threshold,
                debug=False,
                image_size=self.image_size)
        
        self.confi_sub = rospy.Subscriber("gui/threshold", String, self.threshold_callback)
        self.raw_image_sub = rospy.Subscriber("camera/raw_image", CompressedImage, self.raw_image_callback,queue_size=3)
        self.master_recipe = rospy.Subscriber("/master_data",String, self.masterRecipeCallback)
        self.inference_pub = rospy.Publisher("/inspection_result", String, queue_size=10)
        self.inspection_result_pub = rospy.Publisher("plc/inspection_result",Bool,queue_size=2)
        self.data_collection_flag_sub = rospy.Subscriber("/data_collection",Bool,self.dataCollectionFlagCallback)
        
        self.camera1_image_pub = rospy.Publisher("/inference/camera1/annotatedImage", CompressedImage, queue_size=10)
        self.camera2_image_pub = rospy.Publisher("/inference/camera2/annotatedImage", CompressedImage, queue_size=10)
        self.camera3_image_pub = rospy.Publisher("/inference/camera3/annotatedImage", CompressedImage, queue_size=10)
        self.error_log_pub = rospy.Publisher("log/string",String,queue_size=20)

     
        # self.logic_class = LogicClass(self.pos_plate_threshold)
        self.logic_class = LogicClass(self.pos_plate_threshold)
        
        
        
    def masterRecipeCallback(self, msg):
        """Call back recieve the master recipe from GUI.

        Args:
            msg (string): Json string containing the master recipe.
        """
        if msg.data:
            try:
                master_recipe = json.loads(msg.data)
                self.logic_class.set_master_recipe(master_recipe)
                rospy.loginfo("Master recipe updated successfully.")
            except json.JSONDecodeError as e:
                time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                log_msg = {
                    "node_name":"Inference Node",
                    "time_stamp":time_string,
                    "function_name":"masterRecipeCallback",
                    "error_msg": str(f" {e}")
                }
                self.error_log_pub.publish(json.dumps(log_msg)) 
                # rospy.logerr(f"Failed to decode master recipe JSON: {e}")
        else:
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            log_msg = {
                "node_name":"Inference",
                "time_stamp":time_string,
                "function_name":"masterRecipeCallback",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 
            # rospy.logwarn("Received empty master recipe message.")
            
    def dataCollectionFlagCallback(self,msg):
        
        if msg.data == True:
            self.data_collection_flag = True
        else:
            self.data_collection_flag = False
            

    def threshold_callback(self, msg):
        """
        Callback function to update the confidence threshold.
        """
        try:
            self.confidence_threshold = float(msg.data)
            self.inference_model.setConfi(
                confidence_threshold=self.confidence_threshold,
                debug=False,
                image_size=self.image_size)
            rospy.loginfo(f"Updated confidence threshold: {self.confidence_threshold}")
        except ValueError:
            rospy.logerr("Invalid confidence threshold value received.")
            
    def imagePublisherfun(self,camera_id, annotation_img):
        """
        Publish the annotated image to the respective camera topic.
        """
        # try:
        compressed_msg = CompressedImage()
        compressed_msg.header.stamp = rospy.Time.now()
        compressed_msg.header.frame_id = camera_id
        compressed_msg.format = "png"
        success, encoded_image = cv2.imencode('.png', annotation_img)
        rospy.logwarn(f"Publishing annotated image for camera {camera_id} with shape: {annotation_img.shape}")
        
        if success:
            # b64_encoded = base64.b64encode(encoded_image)
            # encoded_image = b64_encoded
            rospy.logwarn(f"Encoded image size: {len(encoded_image)} bytes")
            compressed_msg.data = np.array(encoded_image).tobytes()
            if camera_id == "camera_1":
                print("kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk")
                self.camera1_image_pub.publish(compressed_msg)
            elif camera_id == "camera_2":
                self.camera2_image_pub.publish(compressed_msg)
            elif camera_id == "camera_3":
                self.camera3_image_pub.publish(compressed_msg)
        else:
            rospy.logerr("Failed to encode image")
        # except Exception as e:
        #     time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
        #     log_msg = {
        #         "node_name":"InferenceNode",
        #         "time_stamp":time_string,
        #         "function_name":"imagePublisherfun",
        #         "error_msg": str(f" {e}")
        #     }
        #     self.error_log_pub.publish(json.dumps(log_msg)) 

    def generate_inspection_id(self):
        """
        Generate a unique inspection ID with only date and time in milliseconds.
        Format: YYYYMMDDHHMMSSmmm
        Example: 20250610132745123
        """
        now = datetime.now()
        inspection_date = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")
        millis = int(round(time.time() * 1000)) % 1000
        return str(now.strftime("%Y%m%d%H%M%S") + f"{millis:03d}"), inspection_date


    def raw_image_callback(self, msg):
        """
        Callback function to handle raw image messages.
        """
    # try:
        # Decode the compressed image
        # try:
        print("iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii")
        np_arr = np.frombuffer(msg.data, np.uint8)
        image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        camera_id = msg.header.frame_id 
        if self.data_collection_flag:
            self.imagePublisherfun(camera_id, image)
            inspection_id,inspection_date = self.generate_inspection_id()
            matched_results = { 'overall_result': False, 'inspection_id': inspection_id,"inspection_date":inspection_date}
            self.inference_pub.publish(json.dumps(matched_results))
            print(matched_results)
            return
        # except Exception as e:
            
        #     time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
        #     log_msg = {
        #         "node_name":"Inference",
        #         "time_stamp":time_string,
        #         "function_name":"raw_image_Callback",
        #         "error_msg": str(f" {e}")
        #     }
        #     self.error_log_pub.publish(json.dumps(log_msg)) 
            
        print( "jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj")
        # try:
        results,annotation_img = self.inference_model.predict(image)
        print( "jjjjjjjjjjjjjjjj8888888888888888888888jjjjjjjjjjjjjjj")
        
        self.imagePublisherfun(camera_id, annotation_img)
        
        # self.annotation_img_list[camera_id] = annotation_img
        self.all_infernce_results[camera_id] = results
        print(f"Received image from camera {camera_id} with results: {len(results)}")
        # print(self.all_infernce_results)
        if len(self.all_infernce_results) == 3:
            # Perform box matching
            # print("length is three")
            matched_results,ok_ng_result = self.logic_class.check_all_param(self.all_infernce_results)
            inspection_id, inspection_date = self.generate_inspection_id()
            print(type(matched_results))
            matched_results["inspection_id"] = inspection_id
            matched_results["inspection_date"] = inspection_date
            print(matched_results)
            self.annotation_img_list.clear()
            self.all_infernce_results.clear()
            self.inspection_result_pub.publish(ok_ng_result)

            # Publish results
            self.inference_pub.publish(json.dumps(matched_results))
            # except Exception as e:
            #     rospy.logerr(f"Error processing raw image: {e}")
        # except Exception as e:
        #     time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
        #     log_msg = {
        #         "node_name":"Inference",
        #         "time_stamp":time_string,
        #         "function_name":"raw_image_callback 2",
        #         "error_msg": str(f" {e}")
        #     }
        #     self.error_log_pub.publish(json.dumps(log_msg)) 
    def shutdown(self):

        rospy.loginfo("Shutting down inference node")
        rospy.signal_shutdown("Shutting down inference node")

def main():
    inference = InferenceNode()
    rospy.on_shutdown(inference.shutdown)
    rospy.spin()


if __name__ == "__main__":
    main()
    