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
import threading
from std_msgs.msg import Bool,String,Empty


class FileManagerNode:
    def __init__(self):
        """
        Initialize the FileManagerNode with default parameters.
        """
        self.sharepoint_key = rospy.get_param("~sharepoint_key", "")
        self.sharepoint_lib_name = rospy.get_param("~sharepoint_lib_name", "Shared Documents")
        self.data_collection_img_path  = rospy.get_param("data_collection_image_path", "/home/jay/catkin_ws/src/vguard/data/data_collection")
        self.ng_image_save_path =  rospy.get_param("ng_image_save_path", "/home/jay/catkin_ws/src/vguard/data/NG_images_data")
        self.db_host = rospy.get_param("~db_host", "localhost")
        self.db_user = rospy.get_param("~db_user", "root")
        self.db_password = rospy.get_param("~db_password", "password")
        self.db_database = rospy.get_param("~db_database", "vguard_db")
        self.db_schema_file_path = rospy.get_param("~db_schema_file_path", "/home/jay/catkin_ws/src/vguard/db/schema.sql")
        
        self.db_handler = DatabaseHandler()
        self.sharepoint = SharePoint(self.sharepoint_key, self.sharepoint_lib_name)
        
        
        self.image_path_sub = rospy.Subscriber("camera/image_path", String, self.image_path_callback)
        self.master_recipe = rospy.Subscriber("/master_data",String, self.masterRecipeCallback)
        self.inspection_result_sub = rospy.Subscriber("/inspection_result", String, self.inspectionResultCallback)
        self.data_collection_flag_sub = rospy.Subscriber("/data_collection",Bool,self.dataCollectionFlagCallback)
        # self.inference_pub = rospy.Publisher("/inspection_result", String, queue_size=10)
        
        self.mutex = threading.Lock()
        self.image_path_list = []
        
        self.db_handler = DatabaseHandler(
            host=self.db_host,
            user=self.db_user,
            password=self.db_password,
            database=self.db_database,
            schema_file=self.db_schema_file_path,
        )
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
            insert_data = {}
        self.db_handler.insertData
    
        
        
        
        
        
        
        
        
        