# distance btw pos plate
# 

class BoxMatching:
    def __init__(self):
        pass
    def distance_btw_object(self,threshold,cell_json,key):
        """calculate the distance between two pos plates based on thershold of consequitive two box

        Args:
            is_plate_horizontal (bool): _description_
            cell_json (_type_): _description_
        """
        final_result = True
        box_list = cell_json.get(key, [])
        if len(box_list) >=2:
            for i in range(len(box_list) - 1):
                
                box_1 = box_list[i]
                box_2 = box_list[i + 1]

                distance = abs(box_1['x'] - box_2['x']) + abs(box_1['y'] - box_2['y'])

                if distance > threshold:
                    final_result &= False
                else: 
                    final_result &= True
            return final_result
        else:
            return False
            
                    
    def count_all_labels(self,cell, label_list):
        """Count the occurrences of each label in two cells.

        Args:
            cell_1 (Dictionary): labels inside cell_1
            cell_2 (Dictionary): labels inside cell_2
            label_list (list): list of labels to count
        """
        label_count_json = {}
        # print("IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIcount_all_labels")
        # print(cell_1,cell_2)
        for label in label_list:
            count_1 = len(cell.get(label, []))
            # print(count_1)
            

            # print(count_2)
            label_count_json[label] = count_1 
        
        return label_count_json
            

    def is_inside(self,reference_box, object_box):

        """
        Check if the center of the small box is inside the big box.
        Assumes YOLO format: (center_x, center_y, width, height)

        Args:
            big_box (tuple): (cx, cy, w, h) of the big box
            small_box (tuple): (cx, cy, w, h) of the small box

        Returns:
            bool: True if center of small box is inside big box
        """
        bx, by, bw, bh = reference_box
        sx, sy, sw, sh = object_box

        # Convert big box to corner coordinates
        big_left   = bx - bw / 2
        big_right  = bx + bw / 2
        big_top    = by - bh / 2
        big_bottom = by + bh / 2

        # small box center is (sx, sy)
        return (big_left <= sx <= big_right) and (big_top <= sy <= big_bottom)
    
    def cell_separator(self,data_json,is_horizontal):
        """cell_separator function seprator the json data of whole image into two cell inference json

        Args:
            data_json (Dictioary): The json data contatin inference result of whole image 
        """
        coor_key = ['x', 'y', 'w', 'h']
        cell_1 = {}
        cell_2 = {}
        try:
            coor_cell_1 =  tuple(data_json.get("cell")[0].get(k) for k in coor_key)        
            coor_cell_2 =  tuple(data_json.get("cell")[1].get(k) for k in coor_key) 
            # print(coor_cell_1,coor_cell_2)
            
            
            for key, value in data_json.items():

                temp_box_1 = []
                temp_box_2 = []
                for box in value:
                    # print(box)

                    box_coor = tuple(box.get(k) for k in coor_key)
                    # print(box_coor)
                    # print(self.is_inside(coor_cell_1, box_coor))
                    if self.is_inside(coor_cell_1, box_coor):
                        temp_box_1.append(box)
                        # print("box_1")

                    elif self.is_inside(coor_cell_2, box_coor):
                        temp_box_2.append(box)
                        # print("box_2")
                        
                cell_1[key] = temp_box_1
                cell_2[key] = temp_box_2
        except Exception as e:
            print(str(e))
            return {} ,{}
        if is_horizontal:
            if coor_cell_1[1] > coor_cell_2[1]:
                cell_2, cell_1 = cell_1, cell_2
                
        else:
            if coor_cell_1[0] > coor_cell_2[0]:
                cell_2, cell_1 = cell_1, cell_2
                
        return cell_1, cell_2 
       
    def get_pair_cell_objects(self,data_json):
        """ This function will give the objects which are present inside pair of cells

        Args:
            data_json (_type_): json {"cell": [{"x": 0, "y": 0, "w": 100, "h": 100}, {"x": 100, "y": 0, "w": 100, "h": 100}], ...}
        """
        coor_key = ['x', 'y', 'w', 'h']
        cell_pair_coor =  tuple(data_json.get("pair_cell",[])[0].get(k) for k in coor_key)     
        object_inside_cell_pair = {} 
        # print(data_json)
        
        for key, value in data_json.items():

            temp_box = []
            for box in value:


                box_coor = tuple(box.get(k) for k in coor_key)
                if self.is_inside(cell_pair_coor, box_coor):
                    temp_box.append(box)
                # if key == "sandwich":
                #     # print(temp_box)


            object_inside_cell_pair[key] = temp_box

        return object_inside_cell_pair
if __name__ == "__main__":
    data_json = {'cell': [{'x': 727.328125, 'y': 599.7068481445312, 'w': 395.29266357421875, 'h': 806.2482299804688, 'conf': 0.9747758507728577}, {'x': 1164.1666259765625, 'y': 585.73095703125, 'w': 443.53662109375, 'h': 793.6731567382812, 'conf': 0.9775131344795227}], 'pair_cell': [{'x': 957.2933349609375, 'y': 597.4641723632812, 'w': 898.3864135742188, 'h': 836.6468505859375, 'conf': 0.9679430723190308}], 'sub_cell': [{'x': 744.89013671875, 'y': 566.4759521484375, 'w': 288.81451416015625, 'h': 173.57540893554688, 'conf': 0.8465816378593445}, {'x': 1169.525390625, 'y': 568.711181640625, 'w': 294.356689453125, 'h': 169.79278564453125, 'conf': 0.8988445997238159}], 'sandwich': [{'x': 679.6677856445312, 'y': 568.8634643554688, 'w': 48.9730224609375, 'h': 115.6776123046875, 'conf': 0.5431607365608215}, {'x': 750.68408203125, 'y': 569.2291259765625, 'w': 61.73406982421875, 'h': 112.6849365234375, 'conf': 0.504199206829071}, {'x': 810.2020263671875, 'y': 569.8470458984375, 'w': 40.75543212890625, 'h': 110.98223876953125, 'conf': 0.4608663320541382}, {'x': 1102.7353515625, 'y': 573.7298583984375, 'w': 41.2547607421875, 'h': 112.5435791015625, 'conf': 0.8096329569816589}, {'x': 1166.7286376953125, 'y': 570.3955688476562, 'w': 59.286865234375, 'h': 123.20687866210938, 'conf': 0.8140273094177246}, {'x': 1233.03271484375, 'y': 570.030029296875, 'w': 53.55029296875, 'h': 124.7548828125, 'conf': 0.8708615303039551}]}
    box_matcher = BoxMatching()
    result = box_matcher.get_pair_cell_objects(data_json)    
    print(result)
            