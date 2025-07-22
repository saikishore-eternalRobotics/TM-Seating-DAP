#!/usr/bin/env python3

import rospy
import subprocess
import os
import signal
from std_msgs.msg import Bool

class FrontendManager:
    def __init__(self):
        self.frontend_process = None
        self.firefox_process = None
        rospy.Subscriber("/shutdown", Bool, self.stop_frontend_callback)
        self.start_frontend()

    def start_frontend(self):
        rospy.loginfo("Starting frontend (headless)...")

        # Start npm run dev
        # self.frontend_process = subprocess.Popen(
        #     "npm run dev",
        #     cwd=os.path.expanduser("~/catkin_ws/src/vguard/gui/frontend"),
        #     shell=True,
        #     preexec_fn=os.setsid
        # )

        # rospy.loginfo(f"Frontend started with PID: {self.frontend_process.pid}")

        # Start Firefox
        self.firefox_process = subprocess.Popen(
            ["firefox", "http://localhost:5000/login"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            preexec_fn=os.setsid
        )
        rospy.loginfo(f"Firefox started with PID: {self.firefox_process.pid}")

    def stop_frontend_callback(self, msg):
        if msg.data:
            # Kill frontend process
            # if self.frontend_process and self.frontend_process.poll() is None:
            #     rospy.loginfo("Stopping frontend server...")
            #     # os.killpg(os.getpgid(self.frontend_process.pid), signal.SIGTERM)
            #     # self.frontend_process.wait()
            #     rospy.loginfo("Frontend server terminated.")
            # else:
            #     rospy.logwarn("Frontend server not running.")

            # Kill Firefox
            if self.firefox_process and self.firefox_process.poll() is None:
                rospy.loginfo("Closing Firefox...")
                os.killpg(os.getpgid(self.firefox_process.pid), signal.SIGTERM)
                self.firefox_process.wait()
                rospy.loginfo("Firefox closed.")
            else:
                rospy.logwarn("Firefox was not running or already closed.")

            # Shut down the ROS node
            rospy.signal_shutdown("Frontend and browser shutdown requested.")

if __name__ == "__main__":
    rospy.init_node("frontend_manager_node")
    FrontendManager()
    rospy.spin()
