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
from CameraClass import CameraClass
from include.crop_image_btw_sandwitch import getCroppedImageBtwSanwich
from include.yoloClassification import Classifier


class InferenceNode():
    def __init__(self):
        
        rospy.init_node("inference_node", anonymous=True) 
        
        self.camera_id_list = ["camera_1","camera_2","camera_3"]
        self.camera_object_list = self.cameraObjectInitialization()
         
        
        
        self.model_path = rospy.get_param("~model_path")
        self.confidence_threshold = rospy.get_param("~confidence_threshold", 0.5)
        self.image_size = rospy.get_param("~image_size", [640, 640])
        self.pos_plate_threshold = rospy.get_param("~pos_plate_threshold", 100)
        self.horizonatal_battery_mark_threshold = rospy.get_param("~horizontal_mark",650)
        self.vertical_battery_mark_threshold = rospy.get_param("~vertical_mark",400)
        self.seprator_model_path = rospy.get_param("~seprator_model_path")
        self.seprator_model_confidence_threshold = rospy.get_param("~seprator_model_confidence_threshold", 0.4)
        self.all_infernce_results = {}
        self.annotation_img_list = {}
        self.seprator_count_and_end = {}
        self.data_collection_flag = False
        self.is_horizontal = False
        self.inference_model = YoloInference(self.model_path)
        self.inference_model.setConfi(
                confidence_threshold=self.confidence_threshold,
                debug=False,
                image_size=self.image_size)
        self.seprator_model = YoloInference(self.seprator_model_path)
        self.seprator_model.setConfi(
        confidence_threshold=self.seprator_model_confidence_threshold,
        debug=False,
        image_size=640)
        
        model_path = "/home/jay/Videos/classifier_training_segregation/runs/classify/train15/weights/best.pt"
        self.classifier_model = Classifier(model_path=model_path)
        
        self.confi_sub = rospy.Subscriber("gui/threshold", String, self.threshold_callback)
        # self.raw_image_sub = rospy.Subscriber("camera/raw_image", CompressedImage, self.raw_image_callback,queue_size=3)
        self.master_recipe = rospy.Subscriber("/master_data",String, self.masterRecipeCallback)
        self.inference_pub = rospy.Publisher("/inspection_result", String, queue_size=10)
        self.inspection_result_pub = rospy.Publisher("plc/inspection_result",Bool,queue_size=2)
        self.data_collection_flag_sub = rospy.Subscriber("/data_collection",Bool,self.dataCollectionFlagCallback)
        
        self.cam_capture_sub = rospy.Subscriber("plc/camera_capture",Bool,self.captureCallback)
        # self.data_collection_flag_sub = rospy.Subscriber("/data_collection",Bool,self.dataCollectionFlagCallback)
        self.master_recipe = rospy.Subscriber("/data_collection_data",String, self.masterRecipeCallback)
        
        self.camera1_image_pub = rospy.Publisher("/inference/camera1/annotatedImage", CompressedImage, queue_size=10)
        self.camera2_image_pub = rospy.Publisher("/inference/camera2/annotatedImage", CompressedImage, queue_size=10)
        self.camera3_image_pub = rospy.Publisher("/inference/camera3/annotatedImage", CompressedImage, queue_size=10)
        self.machine_state_pub = rospy.Publisher("/machine_state",String,queue_size=10)
        self.error_log_pub = rospy.Publisher("log/string",String,queue_size=20)
        self.grab_done_pub = rospy.Publisher("camera/grab_done", String, queue_size=10)

        self.logic_class = LogicClass(self.pos_plate_threshold,self.horizonatal_battery_mark_threshold,self.vertical_battery_mark_threshold)
        # self.camera_confidence = {
        #     "camera_1" :{"iou":0.3,"conf":0.35},
        #     "camera_2" :{"iou":0.3,"conf":0.4},
        #     "camera_3" :{"iou":0.35,"conf":0.4}
        # }
        self.conf = 0.35 
        self.iou = 0.5
        
    def captureCallback(self,msg):
        
        for camera_id in self.camera_id_list:
            image = self.camera_object_list[camera_id].captureCallback(msg)
            # cv2.imwrite("/home/eternal/catkin_ws/src/vguard/src/include/cameraNodeimage.png",image)
            h_img, w_img = image.shape[:2]
            self.raw_image_callback(image,camera_id)
            time.sleep(.200)
            self.grab_done_pub.publish(camera_id)
        
            
            
    def dataCollectionFlagCallback(self,msg):
        print("data collection flag recived")
        print(msg.data)
        if msg.data:
            self.data_collection_flag = True
            for camera_id in self.camera_id_list:
                self.camera_object_list[camera_id].dataCollectionFlagCallback(msg)
        else:
            self.data_collection_flag = False
     
    def masterRecipeCallback(self, msg):
        """Call back recieve the master recipe from GUI.

        Args:
            msg (string): Json string containing the master recipe.
            
        """
        # data: "{\"customer_name\":\"VGuard\",\"model_type\":\"IT 500\",\"model_number\":\"vtggg\"\
        #   ,\"cam1\":{\"positive\":4,\"negative\":6,\"separator\":6},\"cam2\":{\"positive\"\
        #   :4,\"negative\":6,\"separator\":6},\"cam3\":{\"positive\":4,\"negative\":6,\"separator\"\
        #   :6}}"
# ---
        # time.sleep(0.300)
        if msg.data:
            for camera_id in self.camera_id_list:
                self.camera_object_list[camera_id].masterRecipeCallback(msg)
        
        if msg.data and not self.data_collection_flag:
            try:
                master_recipe = json.loads(msg.data)
                self.logic_class.set_master_recipe(master_recipe)
                
                if "N150 Jumbo" == master_recipe.get("model_type","N150 Jumbo"):
                    self.is_horizontal = False
                    self.conf = 0.20
                    self.iou = 0.5
                else: 
                    self.is_horizontal = True
                    self.conf = 0.35 
                    self.iou = 0.5
                
                rospy.loginfo("Master recipe updated successfully.")
                self.machine_state_pub.publish("Recipe Loaded")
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
                "error_msg": str(f" error in master recipe json ")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 
            # rospy.logwarn("Received empty master recipe message.")
            
    # def dataCollectionFlagCallback(self,msg):
        
    #     if msg.data == True:
    #         self.data_collection_flag = True
    #     else:
    #         self.data_collection_flag = False
        
            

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
        compressed_msg.format = "jpg"
        success, encoded_image = cv2.imencode('.jpg', annotation_img)
        rospy.logwarn(f"Publishing annotated image for camera {camera_id} with shape: {annotation_img.shape}")
        
        if success:
            # b64_encoded = base64.b64encode(encoded_image)
            # encoded_image = b64_encoded
            rospy.logwarn(f"Encoded image size: {len(encoded_image)} bytes")
            compressed_msg.data = np.array(encoded_image).tobytes()
            if camera_id == "camera_1":
                # print("kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk")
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


    def raw_image_callback(self, image,camera_id):
        """
        Callback function to handle raw image messages.
        """
        try:
            # Decode the compressed image
            # try:
            # print("iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii")
            # np_arr = np.frombuffer(msg.data, np.uint8)
            # image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
            # camera_id = msg.header.frame_id 
            if self.data_collection_flag:
                rotated = cv2.rotate(image, cv2.ROTATE_90_COUNTERCLOCKWISE)
                self.imagePublisherfun(camera_id, rotated)
                inspection_id,inspection_date = self.generate_inspection_id()
                matched_results = { 'overall_result': False, 'inspection_id': inspection_id,"inspection_date":inspection_date}
                self.inference_pub.publish(json.dumps(matched_results))
                self.inspection_result_pub.publish(True)
                print(matched_results)
                return
        except Exception as e:
            
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"Inference",
                "time_stamp":time_string,
                "function_name":"raw_image_Callback",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 
            
        print( "jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj")
        # try:
        # print("image shape ", str(np.shape(image)))
        # in crop_between_boxes_custom
        h_img, w_img = image.shape[:2]
        results,annotation_img = self.inference_model.predict(image,param=True)
        self.machine_state_pub.publish("Inference")
        self.seprator_count_and_end[camera_id] = getCroppedImageBtwSanwich(image,results,self.is_horizontal,self.seprator_model,conf=self.conf,iou = self.iou)

        self.annotation_img_list[camera_id] = annotation_img
        self.all_infernce_results[camera_id] = results
        print(f"Received image from camera {camera_id} with results: {len(results)}")
        # print(self.all_infernce_results)
        if len(self.all_infernce_results) == 3:
            print("inside_for loop")
            self.machine_state_pub.publish("Evaluting")
            matched_results,ok_ng_result,data_to_plot = self.logic_class.check_all_param(self.all_infernce_results,self.seprator_count_and_end)
            print("inspection in done EEEEEEEEEEEEEEEE")
            
            print(data_to_plot)
            self.plotBoxImage(data_to_plot)
            print("plotting  the box is done ")
            
            inspection_id, inspection_date = self.generate_inspection_id()
            print(type(matched_results))
            
            matched_results["inspection_id"] = inspection_id
            matched_results["inspection_date"] = inspection_date
            
            print(matched_results)
            self.annotation_img_list.clear()
            self.all_infernce_results.clear()
            self.inspection_result_pub.publish(ok_ng_result)
            self.machine_state_pub.publish("Result")
            self.seprator_count_and_end = {}

            # Publish results
            self.inference_pub.publish(json.dumps(matched_results))
            
           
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

    def plotBoxImage(self,plot_labels):
        """plot labels will plot the labels in Red color in annotated image

        Args:
            plot_labels (Tupple): ([( 1,{x,y,w,h}),...]),["camera_1",..])
        """
        
        cell_list , camera_list = plot_labels
        if len(cell_list) > 0:
            for cell in cell_list:
                print(cell)
                cell_number, cell_coordinate = cell
                
                if cell_number == 1 or cell_number == 2:
                    image = self.annotation_img_list[self.camera_id_list[0]]
                    
                    x = cell_coordinate.get("x",0)
                    y = cell_coordinate.get("y",0)
                    w = cell_coordinate.get("w",0)
                    h = cell_coordinate.get("h",0)
                    red_color = (0, 0, 255)  # BGR format for red
                    top_left = (int(x - w / 2), int(y - h / 2))
                    bottom_right = (int(x + w / 2), int(y + h / 2))
                    cv2.rectangle(image, top_left, bottom_right, red_color, 4)
                    self.annotation_img_list[self.camera_id_list[0]] = image
                elif cell_number == 3 or cell_number == 4:
                    image = self.annotation_img_list[self.camera_id_list[1]]
                    x = cell_coordinate.get("x",0)
                    y = cell_coordinate.get("y",0)
                    w = cell_coordinate.get("w",0)
                    h = cell_coordinate.get("h",0)
                    red_color = (0, 0, 255)  # BGR format for red
                    top_left = (int(x - w / 2), int(y - h / 2))
                    bottom_right = (int(x + w / 2), int(y + h / 2))
                    cv2.rectangle(image, top_left, bottom_right, red_color, 4)
                    # cv2.imwrite(f"/home/eternal/catkin_ws/src/vguard/utils/index_1_image.jpg",image)
                    
                    self.annotation_img_list[self.camera_id_list[1]] = image
                else:
                    image = self.annotation_img_list[self.camera_id_list[2]]
                    x = cell_coordinate.get("x",0)
                    y = cell_coordinate.get("y",0)
                    w = cell_coordinate.get("w",0)
                    h = cell_coordinate.get("h",0)
                    red_color = (0, 0, 255)  # BGR format for red
                    top_left = (int(x - w / 2), int(y - h / 2))
                    bottom_right = (int(x + w / 2), int(y + h / 2))
                    cv2.rectangle(image, top_left, bottom_right, red_color, 4)
                    self.annotation_img_list[self.camera_id_list[2]] = image
            
        for i in range(3):
            image = self.annotation_img_list[self.camera_id_list[i]]
            # cv2.imwrite(f"/home/eternal/catkin_ws/src/vguard/src/include/image_before_rotation{i}_.jpg",image)  
            
            (h, w) = image.shape[:2]
            center = (w // 2, h // 2)
            if self.is_horizontal:
                rotated = cv2.rotate(image, cv2.ROTATE_90_COUNTERCLOCKWISE)
                # angle = 90
            else:
                rotated = cv2.rotate(image, cv2.ROTATE_90_COUNTERCLOCKWISE)
                
                # angle = -90
            
            # cv2.imwrite(f"/home/eternal/catkin_ws/src/vguard/src/include/image_After_rotation{i}_.jpg",rotated)  
            self.imagePublisherfun(self.camera_id_list[i], rotated)
            
            
    def cameraObjectInitialization(self):
        
        # camera Node configuration _id
        # camera_id_list = ["camera_node_3_","camera_node_2_","camera_node_1_"] 
        camera_object_list = {}   
        for camera_id in self.camera_id_list:
            # "camera_1","camera_2","camera_3 
            if camera_id == "camera_1":
               camera_id_la = "camera_node_1_"
               
            elif camera_id == "camera_2":
                camera_id_la = "camera_node_2_"
                
            else:
                camera_id_la = "camera_node_3_"
                
            camera_object = CameraClass(   
                    camera_id = rospy.get_param(f"~{camera_id_la}camera_id"),
                    simulation_mode = rospy.get_param(f"~{camera_id_la}simulation_mode"),
                    camera_port = rospy.get_param(f"~{camera_id_la}port"),
                    password = rospy.get_param(f"~{camera_id_la}password"),
                    camera_ip = rospy.get_param(f"~{camera_id_la}ip"),
                    id = rospy.get_param(f"~{camera_id_la}id"),
                    simulation_image_path = rospy.get_param(f"~{camera_id_la}simulation_image_base_path")  ,          
                    data_collection_img_path  = rospy.get_param("data_collection_image_path", "/home/jay/catkin_ws/src/vguard/data/data_collection"),
                    ng_image_save_path =  rospy.get_param("ng_image_save_path", "/home/jay/catkin_ws/src/vguard/data/NG_images_data")
                    )
            
            
            camera_object_list[camera_id] = camera_object
            
        ############################################################################################
        return camera_object_list
    

def main():
    inference = InferenceNode()
    rospy.on_shutdown(inference.shutdown)
    rospy.spin()


if __name__ == "__main__":
    main()
    