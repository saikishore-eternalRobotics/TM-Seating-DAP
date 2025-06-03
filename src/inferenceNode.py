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


class InferenceNode():
    def __init__(self):
        self.model_path = rospy.get_param("~model_path")
        self.confidence_threshold = rospy.get_param("~confidence_threshold", 0.5)
        self.image_size = rospy.get_param("~image_size", [640, 640])
        self.all_infernce_results = []
        self.confi_sub = rospy.Subscriber("gui/threshold", String, self.threshold_callback)
        self.inference_pub = rospy.Publisher("inference/result", String, queue_size=10)
        self.raw_image_sub = rospy.Subscriber("camera/raw_image", CompressedImage, self.raw_image_callback)

        

    def raw_image_callback(self, msg):
        """
        Callback function to handle raw image messages.
        """
        try:
            # Decode the compressed image
            np_arr = np.frombuffer(msg.data, np.uint8)
            image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
            camera_id = msg.header.frame_id = "camera_frame"
            # Perform inference
            results = self.inference_model(image)

            
            # Publish results
            self.inference_pub.publish(json.dumps(results))
        except Exception as e:
            rospy.logerr(f"Error processing raw image: {e}")