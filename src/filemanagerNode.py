#!/usr/bin/env python3
"""
 * @file filemanagerNode.py
 * @author Jay Kumar Verma (jverma@eternalrobotics.com)
 * @brief  The FileManagerNode class is a ROS node that manages file operations such as saving images, handling directories, uploading file  and managing file paths .
 * @version 1.0.0
 * @date 2025-06-02
 * @copyright Copyright (c) 2024
"""
from include.sharePointLib import SharePoint
import os
from include.dbHandler import DatabaseHandler
import rospy
import json
import time
import threading
from queue import Queue
from std_msgs.msg import Bool,String,Empty
from datetime import datetime



class FileManagerNode:
    def __init__(self):
        """
        Initialize the FileManagerNode with default parameters.
        """
        rospy.init_node("file_manager_node", anonymous=True) # missing
        

        self.data_collection_img_path  = rospy.get_param("data_collection_image_path", "/home/jay/catkin_ws/src/vguard/data/data_collection")
        self.ng_image_save_path =  rospy.get_param("ng_image_save_path", "/home/jay/catkin_ws/src/vguard/data/NG_images_data")
        self.inspection_result_base_path = rospy.get_param("~inspection_result_base_path", "/home/jay/catkin_ws/src/vguard/data/inspection_result")
        self.db_host = rospy.get_param("~db_host", "localhost")
        self.db_user = rospy.get_param("~db_user", "root")
        self.db_password = rospy.get_param("~db_password", "password")
        self.db_database = rospy.get_param("~db_database", "vguard_db")
        self.db_schema_file_path = rospy.get_param("~db_schema_file_path", "/home/jay/catkin_ws/src/vguard/db/schema.sql")
        
        os.makedirs(self.data_collection_img_path,exist_ok =True)
        os.makedirs(self.ng_image_save_path, exist_ok=True)
        os.makedirs(self.inspection_result_base_path, exist_ok=True)
        
        
        self.db_handler = DatabaseHandler(
            host=self.db_host,
            user=self.db_user,
            password=self.db_password,
            database=self.db_database,
            schema_file=self.db_schema_file_path,
        )
        self.data_collection_flag = False

        
        
        self.image_path_sub = rospy.Subscriber("camera/image_path", String, self.image_path_callback)
        self.master_recipe = rospy.Subscriber("/master_data",String, self.masterRecipeCallback)
        self.inspection_result_sub = rospy.Subscriber("/inspection_result", String, self.inspectionResultCallback)
        self.data_collection_flag_sub = rospy.Subscriber("/data_collection",Bool,self.dataCollectionFlagCallback)
        
        self.error_log_pub = rospy.Publisher("log/string",String,queue_size=20)
        # self.inference_pub = rospy.Publisher("/inspection_result", String, queue_size=10)
        
        self.mutex = threading.Lock()
        self.image_path_list = Queue()

        
    def dataCollectionFlagCallback(self,msg):
        
        if msg.data:
            print("Data Collection Flag is ON")
            self.data_collection_flag = True
            
        else:
            print("Data Collection Flag is OFF")
            self.data_collection_flag = False
        
    def image_path_callback(self, msg):
        """
        Callback function to handle incoming image paths.
        """
        
        if msg.data:
            with self.mutex:
                self.image_path_list.put(msg.data)
        else:
            rospy.logwarn("Received empty image path message.")
    def masterRecipeCallback(self, msg):
        """
        Callback function to handle master recipe data.
        """
        if msg.data:
            try:
                self.master_recipe_data = json.loads(msg.data)
            except Exception as e:
                rospy.logerr(f"Failed to decode master recipe JSON: {e}")
    def inspectionResultCallback(self, msg):
        """
        Callback function to handle inspection results.
        """
        if msg.data:
            try:
                inspection_result = json.loads(msg.data)
                self.process_inspection_result(inspection_result)
            except Exception as e:
                rospy.logerr(f"Failed to decode inspection result JSON: {e}")
    
                
    def process_inspection_result(self, inspection_result):
        """  Process the inspection result and save images to SharePoint, DB and local storage. 

        Args:
            inspection_result (Dictioary): A dictionary containing inspection results.
        """
        try:
            result = bool(inspection_result.get("overall_result", "False"))
            inspection_id  = inspection_result.get("inspection_id", "unknown")
            
            image_path_1 = ""
            image_path_2 = ""
            image_path_3 = ""
            
            # if result or not self.data_collection_flag:
            #     with self.mutex:
            #         image_path_1 = self.image_path_list.get()
            #         image_path_2 = self.image_path_list.get()
            #         image_path_3 = self.image_path_list.get()
                
            #     return
            
            if self.data_collection_flag:

                with self.mutex:
                    image_path_1 = self.image_path_list.get()
                    image_path_2 = self.image_path_list.get()
                    image_path_3 = self.image_path_list.get()
                # new_path_1 = os.path.join("/".join(image_path_1.split("/")[:-1]), f"{inspection_id}_1.png")
                # new_path_2 = os.path.join("/".join(image_path_2.split("/")[:-1]), f"{inspection_id}_2.png")
                # new_path_3 = os.path.join("/".join(image_path_3.split("/")[:-1]), f"{inspection_id}_3.png")
                
                # # rename images with inspection ID
                # os.rename(image_path_1, new_path_1)
                # os.rename(image_path_2, new_path_2)
                # os.rename(image_path_3, new_path_3)
                    dict_for_db = {
                        "inspection_id": inspection_id,
                        "file_path": new_path_1,
                    }
                    self.db_handler.insertData("share_point_upload", json.dumps(dict_for_db),self.db_schema_file_path)
                    dict_for_db = {
                        "inspection_id": inspection_id,
                        "file_path": new_path_2,
                    }
                    self.db_handler.insertData("share_point_upload", json.dumps(dict_for_db),self.db_schema_file_path)
                    dict_for_db = {
                        "inspection_id": inspection_id,
                        "file_path": new_path_3,
                    }
                    self.db_handler.insertData("share_point_upload", json.dumps(dict_for_db),self.db_schema_file_path)
            else:
            
                with self.mutex:
                    image_path_1 = self.image_path_list.get()
                    image_path_2 = self.image_path_list.get()
                    image_path_3 = self.image_path_list.get()
                    new_path_1 = os.path.join("/".join(image_path_1.split("/")[:-1]), f"{inspection_id}_1.png")
                    new_path_2 = os.path.join("/".join(image_path_2.split("/")[:-1]), f"{inspection_id}_2.png")
                    new_path_3 = os.path.join("/".join(image_path_3.split("/")[:-1]), f"{inspection_id}_3.png")
                    
                    # rename images with inspection ID
                    os.rename(image_path_1, new_path_1)
                    os.rename(image_path_2, new_path_2)
                    os.rename(image_path_3, new_path_3)
                    
                    
                    dict_for_db = {
                        "inspection_id": inspection_id,
                        "file_path": new_path_1,
                    }
                    self.db_handler.insertData("share_point_upload", json.dumps(dict_for_db),self.db_schema_file_path)
                   
                    dict_for_db = {
                        "inspection_id": inspection_id,
                        "file_path": new_path_2,
                    }
                    self.db_handler.insertData("share_point_upload", json.dumps(dict_for_db),self.db_schema_file_path)
                    dict_for_db = {
                        "inspection_id": inspection_id,
                        "file_path": new_path_3,
                    }
                    self.db_handler.insertData("share_point_upload", json.dumps(dict_for_db),self.db_schema_file_path)
                    
                    
                    result_json_path  = os.path.join(self.inspection_result_base_path, f"{inspection_id}.json")
                    self.write_json(inspection_result,result_json_path)
                    dict_for_db = {
                        "inspection_id": inspection_id,
                        "file_path": result_json_path,
                    }
                    self.db_handler.insertData("share_point_upload", json.dumps(dict_for_db),self.db_schema_file_path)
        except Exception as e:
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"fileMangerNode",
                "time_stamp":time_string,
                "function_name":"process_inspection_result",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 
        
    

    def write_json(self,data, filepath):
        """
        Writes the given data to a JSON file at the specified filepath.

        Args:
            data (dict or list): The data to write.
            filepath (str): Path to the output JSON file.
        """
        try:
            with open(filepath, 'w') as f:
                json.dump(data, f, indent=4)
        except Exception as e:
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"FileManagerNode",
                "time_stamp":time_string,
                "function_name":"write_json",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 
    # def upload_to_sharepoint(self):
def main():
    # time.sleep(0.)
    file_manger = FileManagerNode()
    rospy.on_shutdown(lambda: rospy.loginfo("Shutting down camera node..."))
    rospy.loginfo("Camera Node is running...")
    rospy.spin()


if __name__ == "__main__":
    main()
    


        
        
        
        
        
        
        
        
        