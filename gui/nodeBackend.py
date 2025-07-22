#!/usr/bin/env python3

import rospy
import subprocess
import os
import signal
from std_msgs.msg import Bool

class BackendManager:
    def __init__(self):
        self.backend_process = None
        self.port = 5000

        rospy.Subscriber("/shutdown", Bool, self.stop_backend_callback)
        self.run_backend()

    def find_and_kill_process_on_port(self, port):
        find_command = f"lsof -i :{port} -t"
        process = subprocess.Popen(find_command, shell=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        pid, _ = process.communicate()

        if pid:
            pid_str = pid.strip().decode('utf-8')
            rospy.loginfo(f"Port {port} is in use by PID {pid_str}. Killing process...")
            subprocess.Popen(f"kill -9 {pid_str}", shell=True)
        else:
            rospy.loginfo(f"Port {port} is not in use.")

    def run_backend(self):
        rospy.loginfo("Starting backend server...")

        self.find_and_kill_process_on_port(self.port)

        self.backend_process = subprocess.Popen(
            "npm run dev",  
            cwd=os.path.expanduser("~/catkin_ws/src/vguard/gui/backend"),
            shell=True,
            preexec_fn=os.setsid  # important to manage the whole process group
        )

        rospy.loginfo(f"Backend started with PID: {self.backend_process.pid}")

    def stop_backend_callback(self, msg):
        if msg.data and self.backend_process and self.backend_process.poll() is None:
            rospy.loginfo("Stopping backend process...")
            try:
                os.killpg(os.getpgid(self.backend_process.pid), signal.SIGTERM)
                self.backend_process.wait()
                rospy.loginfo("Backend stopped.")
            except Exception as e:
                rospy.logwarn(f"Error while stopping backend: {e}")
        else:
            rospy.logwarn("Backend process not running or already stopped.")

        # Shut down ROS node
        rospy.signal_shutdown("Backend shutdown requested.")

if __name__ == '__main__':
    rospy.init_node('node_server_node', anonymous=True)
    BackendManager()
    rospy.spin()
