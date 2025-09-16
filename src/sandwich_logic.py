from include.Box_mathcing import BoxMatching
from quard_logic import quartMarkmatcher
from include.cropped_btw_box import crop_between_boxes_custom
from include.remove_extra_marking import remove_extra_marking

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
        # data: "{\"customer_name\":\"VGuard\",\"model_type\":\"IT 500\",\"model_number\":\"vtggg\"\
        #   ,\"cam1\":{\"positive\":4,\"negative\":6,\"separator\":6},\"cam2\":{\"positive\"\
        #   :4,\"negative\":6,\"separator\":6},\"cam3\":{\"positive\":4,\"negative\":6,\"separator\"\
        #   :6}}"
        # ---
        self.master_json = json_data
        if "N150 Jumbo" == self.master_json.get("model_type","N150 Jumbo"):
            self.is_horizontal = False
        else: 
            self.is_horizontal = True
            
        for cam in ['cam1', 'cam2', 'cam3']:
            self.master_json[cam]['marking_point'] = "2"
            # self.master_json[cam][""]
            
        print(self.master_json)
    def check_all_param(self,all_detection,seprator_count_and_end):
        """Check 

        Args:
            all_dection (_type_): _description_
        """
        
        # Get the object which are inside the pair of cell 
        camera_keys= ["camera_1","camera_2","camera_3"]
        
        for camera_key in camera_keys:
            camera_detection = all_detection.get(camera_key,{})
            all_detection[camera_key] = self.boxmathcing.get_pair_cell_objects(camera_detection)    
        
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
            cell_1 = remove_extra_marking(cell_1)
            cell_2 = remove_extra_marking(cell_2)
            print("printing cell data")
            # print(cell_1)
            print("cell Data end")
            print(cell_1)
            cell_coordinate_lables.append(cell_1)
            # print(cell_coordinate_lables)
            cell_coordinate_lables.append(cell_2)
            
            
            # print(cell_1.get("marking_points",[]))
            
            mark_detection.append(cell_1.get("marking_point",[]))
            mark_detection.append(cell_2.get("marking_point",[]))
            
            # print("after the mark_detction line ")
            # getting the count and mathcing the master
            print(seprator_count_and_end[camera_keys[i]])
            seprator_cout_cell_1,seprator_cout_cell_2,end_are_same_cell_1, end_are_same_cell_2 = seprator_count_and_end[camera_keys[i]]
            
            count_json = self.boxmathcing.count_all_labels(cell_1,["sandwich","marking_point"])
            count_json["separator"] = seprator_cout_cell_1
            result_camera_["cell_1_count"] = count_json 
            match_count,count_result = self.matchCounting(count_json, inference_label_list[i],["separator"])
            count_result &= end_are_same_cell_1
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
            count_json["separator"] = seprator_cout_cell_2
            
            match_count,count_result = self.matchCounting(count_json, inference_label_list[i],["separator"])
            
            count_result &= end_are_same_cell_2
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
            # if label == "separator":
            #     master_count = master_count*2
                
            #     if int(master_count) == int(infer_count+2):            
            #         return_json[label] = "ok"
            #     elif int(master_count) == int(infer_count):
            #         return_json[label] = "ok"

            #     else:
            #         return_json[label] = "ng"
            #         final_result &= False
            # else:
                
            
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
            
if __name__ == "__main__":
    all_detection = {'camera_1': {'cell': [{'x': 1496.337158203125, 'y': 952.8525390625, 'w': 639.2615966796875, 'h': 1269.482177734375, 'conf': 0.964107096195221}, {'x': 2191.72314453125, 'y': 951.3341064453125, 'w': 711.591064453125, 'h': 1255.771484375, 'conf': 0.9640734195709229}], 'pair_cell': [{'x': 1862.4365234375, 'y': 948.5780029296875, 'w': 1447.59375, 'h': 1307.626220703125, 'conf': 0.9486590623855591}], 'sandwich': [{'x': 1407.5615234375, 'y': 929.2139282226562, 'w': 80.0771484375, 'h': 172.09716796875, 'conf': 0.8833178281784058}, {'x': 1504.735107421875, 'y': 929.3533935546875, 'w': 84.6162109375, 'h': 173.33074951171875, 'conf': 0.8816415071487427}, {'x': 1606.107666015625, 'y': 929.3074951171875, 'w': 84.515625, 'h': 172.1253662109375, 'conf': 0.8691142201423645}, {'x': 2102.90234375, 'y': 914.859130859375, 'w': 78.315673828125, 'h': 193.013671875, 'conf': 0.8905127644538879}, {'x': 2201.43603515625, 'y': 914.7427368164062, 'w': 85.4697265625, 'h': 194.05224609375, 'conf': 0.8839107155799866}, {'x': 2304.113037109375, 'y': 914.1619873046875, 'w': 81.6240234375, 'h': 192.62969970703125, 'conf': 0.8802827000617981}], 'sub_cell': [{'x': 1513.2513427734375, 'y': 924.2955322265625, 'w': 460.555908203125, 'h': 240.59326171875, 'conf': 0.8889935612678528}, {'x': 2200.115478515625, 'y': 921.5941772460938, 'w': 457.9576416015625, 'h': 256.2974853515625, 'conf': 0.8798151612281799}], 'marking_point': [{'x': 1511.045654296875, 'y': 433.7033996582031, 'w': 114.8677978515625, 'h': 71.02313232421875, 'conf': 0.8456856608390808}, {'x': 2231.923828125, 'y': 1417.9259033203125, 'w': 139.65234375, 'h': 80.810302734375, 'conf': 0.800620436668396}]}, 'camera_2': {'cell': [{'x': 1624.065673828125, 'y': 879.0885009765625, 'w': 605.4981689453125, 'h': 1213.332763671875, 'conf': 0.9654551148414612}, {'x': 2269.597412109375, 'y': 877.6116333007812, 'w': 614.203125, 'h': 1198.6947021484375, 'conf': 0.9620634317398071}], 'pair_cell': [{'x': 1951.1751708984375, 'y': 871.8306884765625, 'w': 1363.713623046875, 'h': 1251.079345703125, 'conf': 0.9529435038566589}], 'sub_cell': [{'x': 1632.146484375, 'y': 878.2172241210938, 'w': 427.1690673828125, 'h': 284.4140625, 'conf': 0.8724786043167114}, {'x': 2256.107421875, 'y': 890.6207885742188, 'w': 433.304443359375, 'h': 242.9520263671875, 'conf': 0.8853221535682678}], 'sandwich': [{'x': 1519.479248046875, 'y': 876.8161010742188, 'w': 86.3536376953125, 'h': 230.6514892578125, 'conf': 0.8533223867416382}, {'x': 1619.012939453125, 'y': 878.5535888671875, 'w': 83.25, 'h': 233.64697265625, 'conf': 0.853072464466095}, {'x': 1714.4747314453125, 'y': 878.993408203125, 'w': 76.988525390625, 'h': 235.15283203125, 'conf': 0.8441344499588013}, {'x': 2162.97021484375, 'y': 883.5386352539062, 'w': 77.858642578125, 'h': 197.6414794921875, 'conf': 0.8604732155799866}, {'x': 2257.69970703125, 'y': 884.2825927734375, 'w': 82.521728515625, 'h': 197.78466796875, 'conf': 0.8559220433235168}, {'x': 2354.2822265625, 'y': 885.55078125, 'w': 81.5361328125, 'h': 196.2938232421875, 'conf': 0.8487538695335388}], 'marking_point': [{'x': 1620.6513671875, 'y': 449.7427062988281, 'w': 155.056640625, 'h': 66.04046630859375, 'conf': 0.8293063640594482}, {'x': 2251.057373046875, 'y': 1321.0201416015625, 'w': 121.39013671875, 'h': 63.932861328125, 'conf': 0.8042610883712769}]}, 'camera_3': {'cell': [{'x': 1470.2574462890625, 'y': 865.0442504882812, 'w': 662.337890625, 'h': 1284.4251708984375, 'conf': 0.9595057964324951}, {'x': 2167.44482421875, 'y': 860.4705810546875, 'w': 662.809326171875, 'h': 1281.406005859375, 'conf': 0.9583068490028381}], 'pair_cell': [{'x': 1827.79736328125, 'y': 863.1995239257812, 'w': 1473.169921875, 'h': 1362.9339599609375, 'conf': 0.9404664635658264}], 'sub_cell': [{'x': 1467.660888671875, 'y': 899.431640625, 'w': 464.21875, 'h': 264.00335693359375, 'conf': 0.9033112525939941}, {'x': 2152.0087890625, 'y': 899.0087890625, 'w': 464.2159423828125, 'h': 267.049072265625, 'conf': 0.8831984400749207}], 'sandwich': [{'x': 1358.19970703125, 'y': 890.5643920898438, 'w': 77.87939453125, 'h': 192.6317138671875, 'conf': 0.873556911945343}, {'x': 1457.3599853515625, 'y': 890.8192138671875, 'w': 76.279541015625, 'h': 193.88616943359375, 'conf': 0.8787707686424255}, {'x': 1564.295166015625, 'y': 893.8839111328125, 'w': 76.1129150390625, 'h': 195.1329345703125, 'conf': 0.8443475961685181}, {'x': 2057.883056640625, 'y': 889.910888671875, 'w': 76.3255615234375, 'h': 191.259033203125, 'conf': 0.8766061663627625}, {'x': 2161.33154296875, 'y': 889.7590942382812, 'w': 75.1064453125, 'h': 190.84130859375, 'conf': 0.8497903943061829}, {'x': 2269.2958984375, 'y': 891.1259765625, 'w': 71.8154296875, 'h': 187.0791015625, 'conf': 0.814038097858429}], 'marking_point': [{'x': 1385.1507568359375, 'y': 401.6950378417969, 'w': 134.24267578125, 'h': 76.594482421875, 'conf': 0.8258224725723267}, {'x': 2210.0712890625, 'y': 1404.7486572265625, 'w': 142.943359375, 'h': 103.656005859375, 'conf': 0.8602244853973389}, {'x': 2235.730224609375, 'y': 413.0840148925781, 'w': 208.90869140625, 'h': 103.02410888671875, 'conf': 0.6758235096931458}]}}
    master_copy  = {'customer_name': 'Vguard', 'model_type': 'N150 Jumbo', 'model_number': 'vj145', 'cam1': {'sandwich': 6, 'marking_point': '2'}, 'cam2': {'sandwich': 6, 'marking_point': '2'}, 'cam3': {'sandwich': 6, 'marking_point': '2'}}
    logic_clas  = LogicClass(1000,1000,1001)
    logic_clas.set_master_recipe(master_copy)
    result = logic_clas.check_all_param(all_detection)
    print(result)

                




            




    