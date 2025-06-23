# Replace this path with the actual path to your external device
# file_path = 'E:/example_folder/myfile.txt'  # Windows
# file_path = '/Volumes/MyUSB/myfile.txt'  # macOS
file_path = '/media/eternal/Seagate Expansion Drive/test_jay/myfile44.txt'  # Linux

# Make sure the directory exists or create it
import os

os.makedirs(os.path.dirname(file_path), exist_ok=True)
# os.m
# Write text to the file
with open(file_path, 'w') as file:
    file.write("Hello from Python!\nThis is saved on an external drive.")