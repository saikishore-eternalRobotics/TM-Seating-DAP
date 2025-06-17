#!/usr/bin/env python3

import rospy
import subprocess

def find_and_kill_process_on_port(port):
    # Find the process using the specified port
    find_command = f"lsof -i :{port} -t"
    process = subprocess.Popen(find_command, shell=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    pid, error = process.communicate()

    if pid:
        rospy.loginfo(f"Port {port} is in use by PID {pid.strip().decode('utf-8')}. Killing process...")
        # Kill the process
        kill_command = f"kill -9 {pid.strip().decode('utf-8')}"
        subprocess.Popen(kill_command, shell=True)
    else:
        rospy.loginfo(f"Port {port} is not in use.")

def run_node_server():
    rospy.loginfo("Starting node server...")

    # Port to be used
    port = 5000

    # Check and kill any process using the port
    find_and_kill_process_on_port(port)

    # Command to run node server.js in a new terminal window or tab
    command = "gnome-terminal -- bash -c 'cd ~/catkin_ws/src/vguard/gui/backend && npm run dev ; exec bash'"
    subprocess.Popen(command, shell=True)

if __name__ == '__main__':
    rospy.init_node('node_server_node', anonymous=True)
    run_node_server()
    rospy.spin()
