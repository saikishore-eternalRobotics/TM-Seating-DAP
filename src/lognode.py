#!/usr/bin/env python3
"""
 * @file lognode.py
 * @author Jay Kumar Verma (jverma@eternalrobotics.com)
 * @brief  The lognode.py is created to get the log.
 * @version 1.0.0
 * @date 2025-06-02
 * 
 * @copyright Copyright (c) 2024
"""
import rospy 
import json
from std_msgs.msg import String, Bool, Empty
import time 
from datetime import datetime
import os

class LogNode:
    def __init__(self):
        
        rospy.init_node("log_node", anonymous=True) # missing
        self.log_path = rospy.get_param("log_folder","/home/jay/catkin_ws/src/vguard/logs/")
        os.makedirs(self.log_path, exist_ok=True)  
        self.log_str_sub = rospy.Subscriber("log/string",String,self.logwriterCallback,queue_size=20)
        # os.mkdir(self.log_path,)
         
    def logwriterCallback(self,msg):
        
        if msg.data:
            
            time_string = datetime.now().strftime("%Y-%m-%d %H_%M_%S_%f")[:-3] + ".json"
            file_path = os.path.join(self.log_path,time_string)            
            self.write_json(msg.data,file_path)

    def write_json(self,data, file_path):
        """
        Write a dictionary to a JSON file.

        Args:
            data (dict): The data to write.
            file_path (str): The path to the output JSON file.
        """
        with open(file_path, 'w') as json_file:
            json.dump(data, json_file, indent=4)
            
def main():
    time.sleep(0.4)
    lognode = LogNode()
    rospy.on_shutdown(lambda: rospy.loginfo("Shutting down camera node..."))
    rospy.loginfo("Camera Node is running...")
    rospy.spin()


if __name__ == "__main__":
    main()


            