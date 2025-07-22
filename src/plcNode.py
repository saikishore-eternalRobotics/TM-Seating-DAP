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
from std_msgs.msg import String, Bool, Empty
import json
import time
import threading
from datetime import datetime
from std_msgs.msg import Bool
import rospy
from include.modbusPlcComm import ModbusClient
import include.PLC_REG as PLC_Reg
import threading

class PlcNode():
    

    def __init__(self):
        
        rospy.init_node("plc_node", anonymous=True) # missing
        self.ip = rospy.get_param("~ip")
        self.port = rospy.get_param("~port")
        self.simultation_mode = rospy.get_param("~simulation_mode", True)
        self.modbus_client  = None
        self.connect_to_plc(self.ip, self.port)

        self.start_inspection = False
        self.image_captured = False
        self.camera_key = ["camera_1", "camera_2", "camera_3"]
        self.camera_grab_done = 0

        self.gui_start = rospy.Subscriber("/inspection_command", String, self.gui_start_callback)
        self.inspection_result = rospy.Subscriber("plc/inspection_result", Bool, self.inspection_result_callback)
        self.camera_grab_done_sub = rospy.Subscriber("camera/grab_done", String, self.camera_grab_done_callback)
        self.error_pub = rospy.Publisher("/error", String, queue_size=10)
        # reset_all_data_pub = rospy.Publisher("/reset_all_data", Bool, queue_size=10)


        self.logger = rospy.Publisher("plc/logger", String, queue_size=10)
        self.camera_capture_pub  = rospy.Publisher("plc/camera_capture", Bool, queue_size=10)
        self.plc_health = rospy.Publisher("/plc",String,queue_size=4)
        self.power_supply_pub = rospy.Publisher("/power",String,queue_size=4)
        
        self.error_log_pub = rospy.Publisher("log/string",String,queue_size=20)
        self.machine_state_pub = rospy.Publisher("/machine_state",String,queue_size=10)
        
        self.processing_thread = threading.Thread(target=self.processing_loop)
        self.processing_thread.daemon = True
        self.processing_thread.start()
        self.grabbing = False
        self.health_thread = threading.Thread(target=self.systemHealthcheck)
        self.health_thread.daemon = True
        self.health_thread.start()

    def camera_grab_done_callback(self,msg):
        """
        Callback function for the camera grab done message.
        
        Args:
            msg (String): Message indicating the camera grab status.
        """
        if msg.data in self.camera_key:
            self.camera_grab_done += 1
            rospy.loginfo(f"Camera {msg.data} has completed image capture. Total cameras captured: {self.camera_grab_done}")
            if self.camera_grab_done == len(self.camera_key):
                rospy.loginfo("All cameras have completed image capture.")
                if not self.simultation_mode:
                    # Write to PLC to indicate that all cameras have captured images
                    self.modbus_client.writeHoldingRegister(PLC_Reg.CAM_TRIGGER_ACK, 1)
                    time.sleep(0.010)
                    self.modbus_client.writeHoldingRegister(PLC_Reg.CAM_GRAB_DONE_REG, 1)
                    
                    rospy.loginfo("PLC camera capture done signal sent.")
                self.camera_capture_trigger = 0
                self.grabbing = False
                self.camera_grab_done = 0 
        else:
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"plc Node",
                "time_stamp":time_string,
                "error_msg":str(f"got the none msg in camera grab done {msg.data}")
            }
            self.error_log_pub.publish(json.dumps(log_msg))     

    def connect_to_plc(self,ip, port):
        """
        Connect to the PLC using Modbus TCP.
        
        Args:
            ip (str): IP address of the PLC.
            port (int): Port number of the PLC.
        
        Returns:
            bool: True if connection is successful, False otherwise.
        """
        try:
            if not self.simultation_mode:
                self.modbus_client = ModbusClient(ip, port)
                # return True
        except Exception as e:
            
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"plc Node",
                "time_stamp":time_string,
                "function_name":"connect_to_plc",
                "error_msg": str(f" {e}")
            }
            
            self.error_log_pub.publish(json.dumps(log_msg)) 
            # rospy.logerr(f"Failed to connect to PLC at {ip}:{port} - {e}")
            # return False
            
    def gui_start_callback(self, msg):
        """
        Callback function for the GUI start inspection message.
        """
        try:
            if msg.data == "start":

                rospy.loginfo("Received start inspection signal from GUI.")
                self.start_inspection = True
                if not self.simultation_mode:
                    # Write to PLC to start inspection
                    self.modbus_client.writeHoldingRegister(PLC_Reg.START_INSPECTION_REG, 1)
                    rospy.loginfo("PLC inspection started.")
                else:
                    rospy.loginfo("Simulation mode: PLC inspection started.")
            else:
                if not self.simultation_mode:
                    # Write to PLC to start inspection
                    self.modbus_client.writeHoldingRegister(PLC_Reg.START_INSPECTION_REG, 0)
                    rospy.loginfo("PLC inspection started.")
                else:
                    rospy.loginfo("Simulation mode: PLC inspection started.")
                rospy.loginfo("Received stop inspection signal from GUI.")
                self.start_inspection= False
        except Exception as e :
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"plc Node",
                "time_stamp":time_string,
                "function_name":"gui_start_callback",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 
            # rospy.logerr(str(e))

    def inspection_result_callback(self, msg):
        """ Callback write ok or ng signal to plc Resgister

        Args:
            msg (Bool): ok true and ng false 
        """
        try:
            if msg.data:
                if not self.simultation_mode:
                    rospy.loginfo("Received inspection result from PLC.")
                    rospy.loginfo("Received OK signal from inspection result.")
                    self.modbus_client.writeHoldingRegister(PLC_Reg.RESULT_REG, 1)
                else:
                    rospy.loginfo("Simulation mode: Received OK signal from inspection result.")
            else:
                if not self.simultation_mode:
                    rospy.loginfo("Received NG signal from inspection result.")
                    self.modbus_client.writeHoldingRegister(PLC_Reg.RESULT_REG, 2)
                else:
                    rospy.loginfo("Simulation mode: Received NG signal from inspection result.")
                self.machine_state_pub.publish("Waiting for Next Battery")
        except Exception as e:
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"plc Node",
                "time_stamp":time_string,
                "function_name":"inpspection_result_callback",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 

    def emergencyFromPLC(self):
        """
        Check for emergency stop signal from PLC.
        
        Returns:
            bool: True if emergency stop is triggered, False otherwise.
        """
        try:
            if not self.simultation_mode:
                emergency_signal = self.modbus_client.readHoldingRegister(PLC_Reg.EMERGENCY_REG)
                if emergency_signal !=0:
                    pass
                    # rospy.loginfo("Emergency stop signal received from PLC.")
                    # rospy.logerr()
                    # return True
            # return False
        except Exception as e:
            time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            log_msg = {
                "node_name":"plc Node",
                "time_stamp":time_string,
                "function_name":"emergencyFromPlc",
                "error_msg": str(f" {e}")
            }
            self.error_log_pub.publish(json.dumps(log_msg)) 
    
    def processing_loop(self):
        """
        Main processing loop that checks for start inspection signal and captures images.
        """
        rate  = rospy.Rate(30)
        while not rospy.is_shutdown():
            rospy.loginfo_throttle(5,"inside the process loop ")
            #check for emergency from plc 
            self.emergencyFromPLC()
            try:
            
                if self.start_inspection:
                    if not self.simultation_mode:
                        # rospy.loginfo("start inspection has been started")
                        self.camera_capture_trigger = self.modbus_client.readHoldingRegister(PLC_Reg.CAM_CAPTURE_REG)
                        if  int(self.camera_capture_trigger) == 1 and self.grabbing == False:
                            rospy.loginfo("Camera capture signal received from PLC.")
                            self.camera_capture_pub.publish(True)
                            self.machine_state_pub.publish("Grabbing Image")
                            self.grabbing = True
                    else:
                        rospy.loginfo("Simulation mode: Camera capture signal received from PLC.")
                        self.camera_capture_pub.publish(True)
                        time.sleep(5)
            except Exception as e:
                time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
                log_msg = {
                    "node_name":"plc Node",
                    "time_stamp":time_string,
                    "function_name":"processing_loop",
                    "error_msg": str(f" {e}")
                }
                self.error_log_pub.publish(json.dumps(log_msg)) 
            rate.sleep()
            
      

    def systemHealthcheck(self):
        """check the system Health of plc camera 
            plc byreading health register if it was 1 then system is healthy also 
            Also check the camera health by three flag if flag are true then camera is healthy
            Publish the health status to the logger topic.and also to health topic 

        """
        rate = rospy.Rate(1/5)
        while not rospy.is_shutdown():
            try:
                health_json = {}
                if not self.simultation_mode:
                        health_status = self.modbus_client.readHoldingRegister(PLC_Reg.HEALTH_REG)
                        if health_status == 1:
                            self.plc_health.publish("Connected")
                            self.modbus_client.writeHoldingRegister(PLC_Reg.HEALTH_REG,0)   
                        else:
                            self.plc_health.publish("Disconnected")
                            
                        power_supply = self.modbus_client.readHoldingRegister(PLC_Reg.POWER_SUPPLY)
                        
                        if int(power_supply) == 1:
                            
                            self.power_supply_pub.publish("UPS")
                        else:
                            self.power_supply_pub.publish("MAIN")
                            
                        
                else:
                    
                        self.plc_health.publish("connected")
                        self.power_supply_pub.publish("MAIN")
                        
            except Exception as e:
                time_string = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
                log_msg = {
                    "node_name":"plc Node",
                    "time_stamp":time_string,
                    "function_name":"systemHealthcheck",
                    "error_msg": str(f" {e}")
                }
                self.error_log_pub.publish(json.dumps(log_msg)) 


            # health_json["camera_one"] = self.camera_health_1
            # health_json["camera_two"] = self.camera_health_2  
            # health_json["camera_three"] = self.camera_health_3 
            rate.sleep()
                        

                        
                            
def main():
    plc_node = PlcNode()
    rospy.spin()


if __name__ == "__main__":
    main()
