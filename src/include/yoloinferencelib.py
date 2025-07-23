#!/usr/bin/env python3
"""
 * @file yolov8InferenceHandler.py
 * @author Jay Kumar Verma (jverma@eternalrobotics.com)
 * @brief  The YoloV8InferenceHandler class is a wrapper for the YOLO model, providing methods to initialize the model, perform predictions
 * @version 1.0.0
 * @date 
 * 
 * @copyright Copyright (c) 2024
"""
import cv2
from ultralytics import YOLO
import math
import time
import numpy as np
import torch
from ultralytics import YOLO
from plotting_function import plotFunction

class YoloInference:
    def __init__(self,model_path:str):
        self.model_path = model_path
        self.model = YOLO(self.model_path)
        self.debug = False
        img = cv2.imread("/home/eternal/catkin_ws/src/vguard/data/NG_images_data/default_model/default_model/camera_1/1O8ZPZ977E0D0B62.png")
        predictions, annotated_img = self.predict(img, conf=0.25, iou=0.45, classes=None, show_labels=True, show_conf=True)
        print(predictions)
    # def setConfi(self,
    #     names_file_path="",
    #     network_type ="pt",
    #     confidence_threshold=0.2,
    #     iou_threshold=0.45,
    #     device=0,
    #     normalize_bbox=False,   
    #     debug=False,
    #     image_size=[640,640]):
    def setConfi(self,
                names_file_path="",
                confidence_threshold=0.2,
                iou_threshold=0.45,
                device=0,
                normalize_bbox=False,
                debug=False,
                image_size=[640, 640]):
        """
        Configures the YOLO model and sets parameters.

        Args:
            names_file_path (str): Path to file containing class names (optional).
            network_type (str): Model weight file path or model name (e.g., 'yolov8n.pt').
            confidence_threshold (float): Confidence score threshold for detection.
            iou_threshold (float): IoU threshold for NMS.
            device (int or str): Device to run the model on (e.g., 0, 'cuda:0', 'cpu').
            normalize_bbox (bool): Whether to normalize bounding boxes to [0,1].
            debug (bool): Enable debug print statements.
            image_size (list): Inference image size [width, height].
        """

        # Load model
        # self.model = YOLO(network_type)

        # Set device
        if self.model_path.endswith('.pt'):
            self.model.to(device)
        else:
            print("Skipping device assignment since model is not a PyTorch model.")
        

        # Set prediction settings
        self.model.conf = confidence_threshold
        self.model.iou = iou_threshold

        # Optional class names loading
        if names_file_path:
            with open(names_file_path, 'r') as f:
                self.names = [line.strip() for line in f.readlines()]
        else:
            self.names = self.model.names  # use default

        # Save additional configs
        self.normalize_bbox = normalize_bbox
        self.debug = debug
        self.image_size = image_size

        if self.debug:
            print(f"Device: {device}")
            print(f"Confidence threshold: {confidence_threshold}")
            print(f"IoU threshold: {iou_threshold}")
            print(f"Image size: {image_size}")
            print(f"Normalize bbox: {normalize_bbox}")
            print(f"Classes: {self.names}")
        

    def predict(self,image,conf = 0.5,iou =0.8,classes = [1,2,3],show_labels = True ,show_conf=True,apply_param = False):
        if apply_param:
        #    print("%sample 1$")
           results =  self.model.predict(image,conf=conf,iou=iou,classes=classes,show_labels=show_labels,show_conf=show_conf)
        #    print("%sample 25$")

        else:
            
            # cv2.imshow("test",image )
            # cv2.imwrite("/home/eternal/catkin_ws/src/vguard/json_file/image.png",image)
            # cv2.waitKey(0)
            results = self.model.predict(image)
            # print("%sample 14$")
        

 
        annotated_img = results[0].plot(labels=False,probs=False)
        # annotated_img = plotFunction(results)
        # cv2.imwrite("/home/eternal/catkin_ws/src/vguard/json_file/annotated_img.png",annotated_img)
        predictions = {}
        results = results[0]
        bboxes = results.boxes.xywh.to("cpu").numpy().tolist()
        confs = results.boxes.conf.to("cpu").numpy().tolist()
        classes = results.boxes.cls.to("cpu").numpy().tolist()
        names = results.names

        for cls, bbox, conf in zip(classes, bboxes, confs):
            if self.debug:
                print(f"cls, bbox, conf = {cls}, {bbox}, {conf}")
            name = f"{names[int(cls)]}"
            # if self.normalize_bbox == True:
            if self.debug:
                print(f"bbox normalized = {bbox}")
            item = {
                "x": float(bbox[0]),
                "y": float(bbox[1]),
                "w": float(bbox[2]),
                "h": float(bbox[3]),
                "conf": float(conf),
            }
            if name in predictions.keys():
                predictions[name].append(item)
            else:
                predictions[name] = [item]

            for key, val in predictions.items():

                val.sort(key=lambda x: x["x"])


        return predictions, annotated_img

def convert_ultralytics_pt_to_engine(pt_path, input_size=640, device='cuda'):
    """
    Converts a YOLOv8/YOLOv5 .pt model to TensorRT .engine format.

    Args:
        pt_path (str): Path to the YOLO .pt model file.
        input_size (int): Input image size (default: 640).
        device (str): Device to use ('cuda' or 'cpu').
    """
    # Load the YOLO model
    model = YOLO(pt_path)

    # Export to TensorRT
    model.export(
        format='engine',
        imgsz=input_size,
        device=device  # 'cuda' for GPU, 'cpu' for CPU
    )
    print(f"[INFO] Successfully exported to TensorRT engine format.")

if __name__ == "__main__":
    yolo = YoloInference("/home/jay/catkin_ws/src/vguard/nn/box/best.engine")
    # yolo.setConfi()
    # path_engine = convert_ultralytics_pt_to_engine("/home/jay/catkin_ws/src/vguard/nn/box/sandiwich_network.pt")
    # print(f"Engine file created at: {path_engine}")
    # while True:

    img = cv2.imread("/home/jay/catkin_ws/src/vguard/data/simulation_images/vertical/camera_1/Untitled design.png")
    predictions, annotated_img = yolo.predict(img, conf=0.25, iou=0.45, classes=None, show_labels=True, show_conf=True)
    print(predictions)
    cv2.imshow("Annotated Image", annotated_img)
    cv2.waitKey(0)
    cv2.destroyAllWindows()
    


