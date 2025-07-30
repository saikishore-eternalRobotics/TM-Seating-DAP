import cv2 
import os
import numpy
import sys
sys.path.append("/home/jay/catkin_ws/src/vguard/src/include")
# from yoloinferencelib import YoloInference
from Box_mathcing import BoxMatching
from crop_btw_boxes import crop_between_boxes_custom
def getCroppedImageBtwSanwich(img,detection,is_horizontal,model):
        boxmathcing = BoxMatching()

        cell_1, cell_2 = boxmathcing.cell_separator(data_json = detection,is_horizontal=is_horizontal)
        # print(cell_1)
        sandwich_json = cell_1.get("sandwich",[])
        one_seprator_count_cell_1 = 0
        one_seprator_count_cell_2 = 0
        # print(sandwich_json)
        if len(sandwich_json) >0:
            crops = crop_between_boxes_custom(img,sandwich_json)
            # count_2 =0
            # print(len(crops))
            
            for i, crop in enumerate(crops):
                result = model.predict(crop)
                if result.get("class_name","two") == "one":
                    one_seprator_count_cell_1+=1
                
            sandwich_json = cell_2.get("sandwich",[])
            crops = crop_between_boxes_custom(img,sandwich_json)
            
            for i, crop in enumerate(crops):
                result = model.predict(crop)
                if result.get("class_name","two") == "one":
                    one_seprator_count_cell_2+=1
    
        return (one_seprator_count_cell_1,one_seprator_count_cell_2)

# if __name__ == "__main__":
#     boxmathcing = BoxMatching()
#     yolo = YoloInference("/home/jayv/Documents/model_training/vguard/train/all_data/runs/train/all_data_model14/weights/best.pt")
#     yolo.setConfi()
#     folder_path = "/home/jayv/Documents/model_training/vguard/train/all_data/images"
#     cropped_img_saving_path = "/home/jayv/Documents/model_training/vguard/train/classifier_model_train"
    

#     count_ = 0 
#     # try:
#     for file in os.listdir(folder_path):
#         try:
#             number = str(numpy.random.randint(1,20000000000000))
#             images_path = os.path.join(folder_path,file)
#             img = cv2.imread(images_path)
#             predictions, annotated_img = yolo.predict(img, conf=0.5, iou=0.45, classes=None, show_labels=True, show_conf=True)
#             cell_1, cell_2 = boxmathcing.cell_separator(data_json = predictions,is_horizontal=True)
#             # print(cell_1)
#             sandwich_json = cell_1.get("sandwich",[])
#             print(sandwich_json)
#             crops = crop_between_boxes_custom(img,sandwich_json)
#             count_2 =0
#             print(len(crops))
#             for i, crop in enumerate(crops):
#                 cv2.imwrite(f"{cropped_img_saving_path}/crop_{number}_{count_}_{i}.png", crop)
#                 count_2 = i 
#             sandwich_json = cell_2.get("sandwich",[])
#             crops = crop_between_boxes_custom(img,sandwich_json)
#             for i, crop in enumerate(crops):
#                 count_2 += i + 1
#                 cv2.imwrite(f"{cropped_img_saving_path}/crop_{number}_{count_}_{i}.png", crop)
#                 print(f"{cropped_img_saving_path}/crop_{count_}_{i}.png")
#             count_+=1
#         except Exception as e : 
#             print(str(e))
#             pass