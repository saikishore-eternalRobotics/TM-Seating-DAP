#!/usr/bin/env python3
"""
 * @file imageSaver.py
 * @author Sanyam Bhawsar (sanyam@eternalrobotics.com)
 * @author Jay Kumar Verma (jverma@eternalrobotics.com)
 * @brief The ImageSaver class provides methods to save images to a directory.
 * @version 1.0.0
 * @date 2024-04-30
 * 
 * @copyright Copyright (c) 2024
"""

import cv2
import os
import datetime
import numpy as np
import base64
# webp annotated image
 
# png raw image

class ImageSaver:
    def __init__(self, save_path="images", image_prefix="", image_suffix=".png"):
        """
        Initialize the ImageSaver with optional parameters.

        Args:
            image_prefix (str): The prefix to be added to the filename (optional).
            image_suffix (str): The file extension of the image (optional, default is ".png").
            save_path (str): The directory where the image should be saved (optional, default is "images").
        """
        self.image_prefix = image_prefix
        self.image_suffix = image_suffix
        self.save_path = save_path
        
    def save(self,image ,name,frame_id,data_time,camera_id,is_cv2_format = True):
        """
        Save the image to the specified directory with the given name and metadata.

        Args:
            image: The image data to be saved.
            name (str): The name to be included in the filename.
            frame_id (int): The ID of the frame associated with the image.
            camera_id (str): The ID of the camera the image belongs to.
            is_cv2_format (bool): Flag indicating if the image is in cv2 format (default is True).

        Returns:
            str: The path where the image is saved.
        """
        try:
            if not is_cv2_format:
                image = self.getBase64TOpencv(image)
            path_to_save = os.path.join(self.save_path+data_time)
            path_to_save = os.path.join(path_to_save ,camera_id)

                
            if not os.path.exists(path_to_save):
                os.makedirs(path_to_save,exist_ok = True)
                    
            now = datetime.datetime.now()             
            time_stamp = now.strftime("%Y-%m-%d") + "_" + now.strftime("%H-%M-%S")
            file_path =  self.image_prefix + str(frame_id) +'_'+ str(name)+'_'+str(time_stamp)+self.image_suffix
            path_to_save = os.path.join(path_to_save, file_path) 
            image_copy = image.copy()
            cv2.imwrite(path_to_save,image_copy)
            
            return path_to_save
        except Exception as e:
            print(f"Error saving image: {e}")
            return " "
            
    def getBase64TOpencv(self, base64_str):
        """
        Decode a base64 string and convert it into an OpenCV image.

        Args:
            base64_str (str): The base64 encoded string representing the image.

        Returns:
            numpy.ndarray: The decoded OpenCV image.

        """
        img_data = base64.b64decode(base64_str)
        np_arr = np.frombuffer(img_data, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        return img

if __name__ == "__main__":
    save_path = "db/Inference_Image/"
    image_saver = ImageSaver(image_suffix=".webp", save_path=save_path)
    image = cv2.imread("images/data_set/set_03/top/e6d1a70c-IMG_20240624_131621.jpg")
    image_saver.save(image,name="test",frame_id=1,camera_id="top",is_cv2_format=True)