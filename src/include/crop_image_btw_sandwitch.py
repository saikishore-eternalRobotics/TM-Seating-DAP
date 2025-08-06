import cv2 
import os
import numpy
import sys
sys.path.append("/home/jay/catkin_ws/src/vguard/src/include")
from yoloinferencelib import YoloInference
from Box_mathcing import BoxMatching
from crop_btw_boxes import crop_between_boxes_custom
from nms_classwise import cross_class_nms
def getCroppedImageBtwSanwich(img,detection,is_horizontal,model):
        boxmathcing = BoxMatching()

        cell_1, cell_2 = boxmathcing.cell_separator(data_json = detection,is_horizontal=is_horizontal)
        # print(cell_1)
        sandwich_json = cell_1.get("sub_cell",[])
        seprator_count_cell_1 = 0
        seprator_count_cell_2 = 0
        same_end_cell_2 = True
        same_end_cell_1 = True
        print(sandwich_json)
        if len(sandwich_json) >0:
            crops = crop_single_box(img,sandwich_json[0])
            # count_2 =0
            print(len(crops))
            
            for i, crop in enumerate(crops):
                result,annoated_image = model.predict(crop,param=True)
                print(result)
                cv2.imwrite(f"/home/jay/catkin_ws/src/vguard/launch/annotated_img.png",annoated_image)
                # print(result)
                result = cross_class_nms(result,"end_with_seprator","end_with_negative")
                result = limit_class_predictions_by_conf(result, "end_with_seprator", 1)
                result = limit_class_predictions_by_conf(result, "end_with_negative", 1)
                count_json = count_class_predictions(result)
                print("endddddddddddddddddddddddddddddddddddddddddddddddddd result")
                # print(result)
                seprator_count_cell_1 = count_json.get("separator",0)
                end_with_negative_count = count_json.get("end_with_negative",0)
                end_with_seprator_count = count_json.get("end_with_seprator",0)
                if end_with_negative_count > 0 and end_with_seprator_count > 0:
                    same_end_cell_1 = False
                
        sandwich_json = cell_2.get("sub_cell",[])
        
        if len(sandwich_json) > 0:
            crops = crop_single_box(img,sandwich_json[0])
            
            for i, crop in enumerate(crops):
                result,annoated_image = model.predict(crop,param=True)
                result = cross_class_nms(result,"end_with_seprator","end_with_negative")
                result = limit_class_predictions_by_conf(result, "end_with_seprator", 1)
                result = limit_class_predictions_by_conf(result, "end_with_negative", 1)
                seprator_count_cell_2 = count_class_predictions(result).get("seprator",0)
                count_json = count_class_predictions(result)
                seprator_count_cell_2 = count_json.get("separator",0)
                end_with_negative_count = count_json.get("end_with_negative",0)
                end_with_seprator_count = count_json.get("end_with_seprator",0)
                if end_with_negative_count > 0 and end_with_seprator_count > 0:
                    same_end_cell_2 = False
                    
    
        return (seprator_count_cell_1,seprator_count_cell_2 , same_end_cell_1, same_end_cell_2)
    
def limit_class_predictions_by_conf(predictions, class_name, max_boxes):
    """
    Keep top-N confident boxes for a specific class in the predictions dict.

    Args:
        predictions (dict): Original prediction dictionary.
        class_name (str): The class name whose boxes to limit.
        max_boxes (int): Number of boxes to retain based on confidence.

    Returns:
        dict: Modified prediction dictionary with limited boxes for given class.
    """
    if class_name not in predictions:
        print(f"Class '{class_name}' not found in predictions.")
        return predictions

    boxes = predictions[class_name]
    
    # Sort by confidence in descending order
    sorted_boxes = sorted(boxes, key=lambda b: b['conf'], reverse=True)
    
    # Keep only top-N boxes
    predictions[class_name] = sorted_boxes[:max_boxes]
    
    return predictions

def count_class_predictions(predictions):
    """
    Count the number of predictions (boxes) for each class.

    Args:
        predictions (dict): Dictionary with class names as keys and list of box dicts as values.

    Returns:
        dict: A dictionary with class names as keys and count of predictions as values.
    """
    return {class_name: len(boxes) for class_name, boxes in predictions.items()}
import cv2
import numpy as np

def crop_single_box(image, box):
    """
    Crops a single box from the image using absolute (non-normalized) coordinates.

    Args:
        image (np.ndarray): Input image.
        box (dict): A dictionary with keys 'x', 'y', 'w', 'h' (center x, center y, width, height).

    Returns:
        Cropped image region (np.ndarray), or None if the box is invalid.
    """
    h_img, w_img = image.shape[:2]

    x1 = int(box['x'] - box['w'] / 2)
    y1 = int(box['y'] - box['h'] / 2)
    x2 = int(box['x'] + box['w'] / 2)
    y2 = int(box['y'] + box['h'] / 2)

    # Clip to image boundaries
    x1 = max(0, x1)
    y1 = max(0, y1)
    x2 = min(w_img, x2)
    y2 = min(h_img, y2)

    # Return None if box is invalid
    if x2 <= x1 or y2 <= y1:
        return None

    return [image[y1:y2, x1:x2]]




if __name__ == "__main__":
    # boxmathcing = BoxMatching()
    yolo = YoloInference("nn/box/seprator_count.pt")
    yolo.setConfi()
    # predictions = {'camera_1': {'separator_missing': False, 'polarity_marking': False, 'cell_1_count': {'sandwich': 0, 'marking_point': 0}, 'cell_2_count': {'sandwich': 0, 'marking_point': 0}, 'final_result': False, 'zig_zag': False}, 'camera_2': {'separator_missing': False, 'polarity_marking': False, 'cell_1_count': {'sandwich': 0, 'marking_point': 0}, 'cell_2_count': {'sandwich': 0, 'marking_point': 0}, 'final_result': False, 'zig_zag': False}, 'camera_3': {'separator_missing': False, 'polarity_marking': False, 'cell_1_count': {'sandwich': 0, 'marking_point': 0}, 'cell_2_count': {'sandwich': 0, 'marking_point': 0}, 'final_result': False, 'zig_zag': False}, 'Zig_Zag_pattern': False, 'overall_result': False, 'inspection_id': '20250806105121790', 'inspection_date': '2025-08-06 10:51:21.789872'}
    predictions = {'cell': [{'x': 734.9849853515625, 'y': 621.3770141601562, 'w': 299.15887451171875, 'h': 778.6047973632812, 'conf': 0.9484922885894775}, {'x': 1173.2513427734375, 'y': 603.2830200195312, 'w': 289.458251953125, 'h': 756.2347412109375, 'conf': 0.949699342250824}], 'marking_point': [{'x': 787.1456909179688, 'y': 909.9728393554688, 'w': 71.592041015625, 'h': 39.0072021484375, 'conf': 0.8959504961967468}, {'x': 1149.5501708984375, 'y': 286.3277893066406, 'w': 70.854248046875, 'h': 48.91461181640625, 'conf': 0.9144474864006042}], 'sub_cell': [{'x': 736.3138427734375, 'y': 568.5719604492188, 'w': 237.109130859375, 'h': 106.219482421875, 'conf': 0.7877117991447449}, {'x': 1179.23046875, 'y': 572.5805053710938, 'w': 233.9532470703125, 'h': 94.0279541015625, 'conf': 0.7685933113098145}], 'sandwich': [{'x': 1169.2398681640625, 'y': 562.9417724609375, 'w': 47.792724609375, 'h': 62.56494140625, 'conf': 0.5704084634780884}]}
    image_path = "/home/jay/catkin_ws/src/vguard/data/simulation_images/camera_3/Untitled design.png"
    img = cv2.imread(image_path)
    yolo.setConfi(
        confidence_threshold=0.4,
        debug=False,
        image_size=640)
    results = getCroppedImageBtwSanwich(img,predictions,is_horizontal=True,model = yolo)
    print(results)