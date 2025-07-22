from include.Box_mathcing import BoxMatching
from quard_logic import quartMarkmatcher
class LogicClass:
    def __init__(self,pos_plate_threshold,horizontal_mark_threshold,vertical_mark_threshold):
        self.pos_plate_threshold = pos_plate_threshold
        self.is_horizontal_mark_threshold = horizontal_mark_threshold
        self.is_veritical_mark_threshold = vertical_mark_threshold
        self.boxmathcing = BoxMatching()
        self.is_horizontal = False 
        self.master_json = {}
        self.all_detection = {}
        # what to Draw 
        # {
        #     "camera" :"camera1",
        #     # "cell" : "cell Number",
        #     "coordinate_list":[{x,y,w,h}]
            
        # }
        
    def set_master_recipe(self, json_data):
        """Store the master json data
        {"customer_name":"MSIL","model_type":"N150 Jumbo","model_number":"XYZ","cam_1_sandwich_count":3,"cam_2_sandwich_count":3,"cam_3_sandwich_count":3,"user":"V Guard"}
        """
        self.master_json = json_data
        if "N150 Jumbo" == self.master_json.get("model_type","N150 Jumbo"):
            self.is_horizontal = True
        else: 
            self.is_horizontal = False
            
        for cam in ['cam1', 'cam2', 'cam3']:
            self.master_json[cam]['marking_point'] = "2"
            
        print(self.master_json)
    def check_all_param(self,all_detection):
        """Check 

        Args:
            all_dection (_type_): _description_
        """
        
        # Get the object which are inside the pair of cell 
        camera_keys= ["camera_1","camera_2","camera_3"]
        
        # for camera_key in camera_keys:
        #     camera_detection = all_detection.get(camera_keys,{})
        #     all_detection[camera_keys[i]] = self.boxmathcing.get_pair_cell_objects(camera_detection)    
        
        labels_to_plot = []
        ok_ng_result = True
        final_result = {}
        mark_detection = []
        self.all_detection = all_detection

        cell_coordinate_lables = []
        inference_label_list = ["cam1","cam2","cam2"]
        
        plot_camera = []
        cell_ng = []
        for i in range(3):
            
            result_camera_ = {}
            camera_result = True
            result_camera_["separator_missing"] = True
            result_camera_["polarity_marking"] = True
            camera_ = all_detection.get(camera_keys[i])
            ## separate the cell from camera_1
            cell_1, cell_2 = self.boxmathcing.cell_separator(camera_,self.is_horizontal)
            print("printing cell data")
            # print(cell_1)
            
            cell_coordinate_lables.append(cell_1)
            # print(cell_coordinate_lables)
            cell_coordinate_lables.append(cell_2)
            
            # print(cell_1.get("marking_points",[]))
            
            mark_detection.append(cell_1.get("marking_point",[]))
            mark_detection.append(cell_2.get("marking_point",[]))
            
            # print("after the mark_detction line ")
            # getting the count and mathcing the master
            count_json = self.boxmathcing.count_all_labels(cell_1,["sandwich","marking_point"])
            result_camera_["cell_1_count"] = count_json 
            match_count,count_result = self.matchCounting(count_json, inference_label_list[i],["sandwich"])
            result_camera_["separator_missing"] &= count_result 
            camera_result &= count_result
            if not count_result:
                cell_ng.append(i*2 + 1 )
                           
            match_count,count_result = self.matchCounting(count_json, inference_label_list[i],["marking_point"])
            result_camera_["polarity_marking"] &= count_result 
            camera_result &= count_result
            if not count_result:
                cell_ng.append(i*2 + 2 )
            
            count_json = self.boxmathcing.count_all_labels(cell_2,["sandwich","marking_point"])
            match_count,count_result = self.matchCounting(count_json, inference_label_list[i],["sandwich"])
            result_camera_["cell_2_count"] = count_json
            result_camera_["separator_missing"] &= count_result 
            camera_result &= count_result
            if not count_result:
                cell_ng.append(i*2 + 1 )
            
            match_count,count_result = self.matchCounting(count_json, inference_label_list[i],["marking_point"])
            result_camera_["polarity_marking"] &= count_result 
            camera_result &= count_result
            if not count_result:
                cell_ng.append(i*2 + 2 )
            

            
            result_camera_["final_result"]  = camera_result
            
            # print("count json ",count_json)
            
            if not camera_result:
                plot_camera.append(camera_keys[i])       
            
            ok_ng_result &= camera_result
            final_result[camera_keys[i]] = result_camera_
            
        print("finish the for loop ")
        # print(cell_coordinate_lables)
        labels_to_plot.append({"camera":plot_camera})
        # print(mark_detection)
        # for point in mark_detection:
        #     print(point)
        # mark_result,plot_dic = self.check_marking_point(mark_detection)
        plot_dic , mark_result = quartMarkmatcher(all_detection)
        print(cell_ng)
        print(plot_dic["cell"])
        for cell_number in cell_ng:
            plot_dic["cell"].append(cell_number)
            
        for camera_id_temp in plot_dic["camera"]:
            final_result[camera_id_temp]["final_result"] &=False
            final_result[camera_id_temp]["zig_zag"]  = False
             

        print(f"zig zag checking is done {mark_result} ")
        labels_to_plot.append(plot_dic)
        # print("added to labels")
        final_result["Zig_Zag_pattern"] = mark_result
        ok_ng_result &= mark_result
        final_result["overall_result"] = ok_ng_result 
        # print(" second last line of logic function ")
        tupple_coordinate = self.plotLabels(labels_to_plot,cell_coordinate_lables)
        
        return final_result, ok_ng_result ,tupple_coordinate
    
    def matchCounting(self, count_json,camera_id,label):
        """Count the number of pos plates and separators in two cells.

        Args:
            cell_1 (dict): Labels inside cell 1.
            cell_2 (dict): Labels inside cell 2.

        Returns:
            dict: Count of pos plates and separators in both cells.
        """
        return_json = {}
        final_result = True
        label_list = label
        mater__json = self.master_json.get(camera_id, {})
        for label in label_list:
            infer_count = count_json.get(label, 0)
            master_count = int(mater__json.get(label, 0))/2
            # print("eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee")
            print(label)
            print(infer_count,master_count)
            # print("EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE")
            
            if int(master_count) == int(infer_count):            
                return_json[label] = "ok"

            else:
                return_json[label] = "ng"
                final_result &= False
        return_json["final_result"] = final_result
        print("match count json",return_json)
        return return_json, final_result
    
    def check_marking_point(self,mark_detection,threshold=1000):
        """Check the marking point detection.

        Args:
            mark_detection (list): List of marking point detections from different cameras.
            #vertical thresold  = 400
            #horizontal threshold = 1000

        Returns:
            bool: True if all marking points are detected, False otherwise.
        """
        try:
            if self.is_horizontal:
                key = "x"
                threshold = self.is_horizontal_mark_threshold
            else:
                key = "y"
                threshold = self.is_veritical_mark_threshold
            
            overall_result = True
            flattened = [item for sublist in mark_detection for item in sublist]
            
            for i in range(0,len(flattened) -1  ,2):
                
                if key == "x":
                    if flattened[i].get("y",0) > flattened[i+1].get("y",0):
                        (flattened[i],flattened[i+1]) = (flattened[i+1],flattened[i])
                else:
                    if flattened[i].get("x") < flattened[i+1].get("x"):
                        (flattened[i],flattened[i+1]) = (flattened[i+1],flattened[i])
            
            cell = []
            camera = []
            # plot_flag = False
        
            for i in range(len(flattened)-1):
                if  abs(flattened[i].get(key, 0) - flattened[i+1].get(key, 0)) > threshold:
                    overall_result &= True
                    
                else:
                    overall_result &= False
                    # plot_flag = not plot_flag
                    if True:
                        # cell.append(i+1)
                        if i+2 > 6:
                            cell.append(6)
                        else:
                            cell.append(i + 2 )
                        
                        if i ==0 :
                            camera.append("camera_1")
                        if i == 1 :
                            camera.append("camera_2")
                            # camera.append("camera_1")
                            
                        if i == 2 :
                            
                            camera.append("camera_2")
                            
                        if i == 3 :
                            # camera.append("camera_2")
                            camera.append("camera_3")
                            
                        if i == 4 :
                            camera.append("camera_3")
                        
            camera = list(set(camera))
            cell = list(set(cell))
        except Exception as e:
            print(e)
                            
        return overall_result,{"camera": camera, "cell":cell}
    
    def plotLabels(self,plot_labels,cell_coordinate_label):
        """plot labels will plot the labels in Red color in annotated image

        Args:
            plot_labels (list): [{camera:["camera_1"]},{"camera":["camera_1","camera_2"],cell:[1,2,3]}]
        """
        
        plotting_coordinate = []
        camera = []
        cell = []
        for dic_p in plot_labels:
            camera += dic_p.get("camera",[])
            cell += dic_p.get("cell",[])
        
        cell = list(set(cell))
        camera = list(set(camera))
        
        for cell_number in cell:
            print(cell_number)
            # print(cell_coordinate_label[cell_number-1]["cell"][0])

            try:
                plotting_coordinate.append((cell_number,cell_coordinate_label[cell_number-1]["cell"][0]))
            except Exception as e:
                plotting_coordinate.append((cell_number,{"x": 100,"y": 100,"w": 100,"h": 100}))       
        
        return (plotting_coordinate , camera)
            
        

                




            




    