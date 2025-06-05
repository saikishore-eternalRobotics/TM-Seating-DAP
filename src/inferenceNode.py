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
from include.yoloinferencelib import YoloInference
from sensor_msgs.msg import CompressedImage
from include.Box_mathcing import BoxMatching
from logicClass import LogicClass


class InferenceNode():
    def __init__(self):
        
        rospy.init_node("inference_node", anonymous=True) 
        
        self.model_path = rospy.get_param("~model_path")
        self.confidence_threshold = rospy.get_param("~confidence_threshold", 0.5)
        self.image_size = rospy.get_param("~image_size", [640, 640])
        self.pos_plate_threshold = rospy.get_param("~pos_plate_threshold", 100)
        self.all_infernce_results = {}
        self.annotation_img_list = {}
        self.inference_model = YoloInference(self.model_path)
        self.inference_model.setConfi(
                confidence_threshold=self.confidence_threshold,
                debug=False,
                image_size=self.image_size)
        
        self.confi_sub = rospy.Subscriber("gui/threshold", String, self.threshold_callback)
        self.raw_image_sub = rospy.Subscriber("camera/raw_image", CompressedImage, self.raw_image_callback)
        self.master_recipe = rospy.Subscriber("gui/master_recipe",String, self.masterRecipeCallback)
        self.inference_pub = rospy.Publisher("inference/result", String, queue_size=10)
        
     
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
                rospy.logerr(f"Failed to decode master recipe JSON: {e}")
        else:
            rospy.logwarn("Received empty master recipe message.")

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

    def raw_image_callback(self, msg):
        """
        Callback function to handle raw image messages.
        """
        # try:
            # Decode the compressed image
        np_arr = np.frombuffer(msg.data, np.uint8)
        image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        camera_id = msg.header.frame_id 
        # Perform inference
        cv2.imwrite(f"/home/jay/catkin_ws/src/vguard/data/data_Collection/raw_image_{camera_id}.jpg", image)
        results,annotation_img = self.inference_model.predict(image)
        self.annotation_img_list[camera_id] = annotation_img
        self.all_infernce_results[camera_id] = results
        print(f"Received image from camera {camera_id} with results: {len(results)}")
        # print(self.all_infernce_results)
        if len(self.all_infernce_results) == 3:
            # Perform box matching
            print("length is three")
            matched_results = self.logic_class.check_all_param(self.all_infernce_results)
            print(matched_results)
            self.annotation_img_list.clear()
            self.all_infernce_results.clear()

            # Publish results
        #     # self.inference_pub.publish(json.dumps(matched_results))
        # except Exception as e:
        #     rospy.logerr(f"Error processing raw image: {e}")
    def shutdown(self):

        rospy.loginfo("Shutting down inference node")
        rospy.signal_shutdown("Shutting down inference node")

def main():
    inference = InferenceNode()
    rospy.on_shutdown(inference.shutdown)
    rospy.spin()


if __name__ == "__main__":
    main()
    