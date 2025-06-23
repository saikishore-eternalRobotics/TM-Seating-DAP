from include.Box_mathcing import BoxMatching
class LogicClass:
    def __init__(self,pos_plate_threshold,):
        self.pos_plate_threshold = pos_plate_threshold
        self.boxmathcing = BoxMatching()
        self.is_horizontal = False 
        self.master_json = {}
    def set_master_recipe(self, json_data):
        """Store the master json data
        {"customer_name":"MSIL","model_type":"N150 Jumbo","model_number":"XYZ","cam_1_sandwich_count":3,"cam_2_sandwich_count":3,"cam_3_sandwich_count":3,"user":"V Guard"}
        """
        self.master_json = json_data
        if "N150 Jumbo" == self.master_json.get("model_type","N150 Jumbo"):
            self.is_horizontal = True
        else: 
            self.is_horizontal = False
        print(self.master_json)
    def check_all_param(self,all_dection):
        """Check 

        Args:
            all_dection (_type_): _description_
        """
        ok_ng_result = True
        final_result = {}
        mark_detection = []

        camera_1 = all_dection.get("camera_1", {})
        camera_2 = all_dection.get("camera_2", {})
        camera_3 = all_dection.get("camera_3", {})

        mark_detection.append(camera_1.get("marking_point"))
        mark_detection.append(camera_2.get("marking_point"))
        mark_detection.append(camera_3.get("marking_point"))

        # mark_result = self.check_marking_point(mark_detection)
        # final_result["marking_point"] = mark_result
        # ok_ng_result &= mark_result

        result_camera_1 = {}
        result_camera_1["pos_plate_separation"] = True
        ## separate the cell from camera_1
        cell_1, cell_2 = self.boxmathcing.cell_separator(camera_1)
        
        # getting the count and mathcing the master
        count_json = self.boxmathcing.count_all_labels(cell_1,cell_2,["sandwich"])  
        # print("DDDDDDDDDDDDDDDDDDDDDDDDDDDDD ")
        # print(count_json)      
        match_count,count_result = self.matchCounting(count_json, "cam1",["sandwich"])
        # print("fffffffffffffffffffffffffffffffff")
        # print(count_result)
        # print(match_count)
        ok_ng_result &= count_result
        result_camera_1["count"] = match_count

        # # Distance matching with threshold
        # pos_separation_result = self.boxmathcing.distance_btw_object(self.pos_plate_threshold,cell_1,key="sandwich")
        # ok_ng_result &= pos_separation_result
        # result_camera_1["pos_plate_separation"] &= pos_separation_result
        # pos_separation_result = self.boxmathcing.distance_btw_object(self.pos_plate_threshold,cell_2,key="sandwich")
        # ok_ng_result &= pos_separation_result
        # result_camera_1["pos_plate_separation"] &= pos_separation_result
        final_result["camera_1"] = result_camera_1

        result_camera_2 = {}
        result_camera_2["pos_plate_separation"] = True
        cell_1, cell_2 = self.boxmathcing.cell_separator(camera_2)
        
        count_json = self.boxmathcing.count_all_labels(cell_1,cell_2,["sandwich"])
        match_count,count_result = self.matchCounting(count_json, "cam2",["sandwich"])
        ok_ng_result &= count_result
        result_camera_2["count"] = match_count
        
        # pos_separation_result = self.boxmathcing.distance_btw_object(self.pos_plate_threshold,cell_1,key="sandwich")
        # ok_ng_result &= pos_separation_result
        # result_camera_2["pos_plate_separation"] = pos_separation_result
        # pos_separation_result = self.boxmathcing.distance_btw_object(self.pos_plate_threshold,cell_2,key="sandwich")
        # ok_ng_result &= pos_separation_result
        # result_camera_2["pos_plate_separation"] = pos_separation_result
        final_result["camera_2"] = result_camera_2

        result_camera_3 = {}   
        result_camera_3["pos_plate_separation"] = True 
        cell_1, cell_2 = self.boxmathcing.cell_separator(camera_3)
        count_json = self.boxmathcing.count_all_labels(cell_1,cell_2,["sandwich"])
        match_count,count_result = self.matchCounting(count_json, "cam3",["sandwich"])
        ok_ng_result &= count_result
        result_camera_3["count"] = match_count
        
        # pos_separation_result = self.boxmathcing.distance_btw_object(self.pos_plate_threshold,cell_1,key="sandwich")
        # ok_ng_result &= pos_separation_result
        # result_camera_3["pos_plate_separation"] = pos_separation_result
        # pos_separation_result = self.boxmathcing.distance_btw_object(self.pos_plate_threshold,cell_2,key="sandwich")
        # ok_ng_result &= pos_separation_result
        # result_camera_3["pos_plate_separation"] = pos_separation_result
        final_result["camera_3"] = result_camera_3
        
        
        final_result["overall_result"] = ok_ng_result

        return final_result, ok_ng_result
    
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
            master_count = mater__json.get(label, 0)
            print("eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee")
            print(infer_count,master_count)
            print("EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE")
            
            if master_count == infer_count:            
                return_json[label] = "ok"

            else:
                return_json[label] = "ng"
                final_result &= False
        return_json["final_result"] = final_result
        return return_json, final_result
    
    def check_marking_point(self,mark_detection,threshold=1000):
        """Check the marking point detection.

        Args:
            mark_detection (list): List of marking point detections from different cameras.

        Returns:
            bool: True if all marking points are detected, False otherwise.
        """
        if self.is_horizontal:
            key = "x"
        else:
            key = "y"
        overall_result = True
        flattened = [item for sublist in mark_detection for item in sublist]
        for i in range(len(flattened)-1):
            if  abs(flattened[i].get(key, 0) - flattened[i+1].get(key, 0)) > threshold:
                overall_result &= True
            else:
                overall_result &= False
        return overall_result




            




    