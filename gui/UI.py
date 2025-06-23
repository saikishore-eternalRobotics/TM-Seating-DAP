#!/usr/bin/env python3

import rospy
import os
import subprocess
import time   
def run_npm_start():
    rospy.loginfo("Starting npm start...")

    # Command to run npm start in a new terminal window or tab
    command = "gnome-terminal -- bash -c 'cd ~/catkin_ws/src/vguard/gui/frontend/ && npm run dev; exec bash'"
    subprocess.Popen(command, shell=True)
    time.sleep(0.5)
    command = "gnome-terminal -- bash -c 'firefox http://localhost:5173/login && exit; exec bash'"
    
    subprocess.Popen(command, shell=True)

if __name__ == '__main__':
    rospy.init_node('npm_start_node', anonymous=True)
    run_npm_start()
    rospy.spin()
