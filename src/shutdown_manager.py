#!/usr/bin/env python3

import rospy
import subprocess
from std_msgs.msg import Bool

def shutdown_callback(msg):
    if msg.data:
        rospy.loginfo("Shutting down all ROS nodes...")
        subprocess.call("rosnode kill -a", shell=True)
        subprocess.call("killall -9 roslaunch", shell=True)

if __name__ == "__main__":
    rospy.init_node("shutdown_manager_node")
    rospy.Subscriber("/shutdown", Bool, shutdown_callback)
    rospy.spin()
