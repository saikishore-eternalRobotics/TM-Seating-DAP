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
        cell_pair_coor =  tuple(data_json.get("cell_pair")[0].get(k) for k in coor_key)     
        object_inside_cell_pair = {} 
        
        for key, value in data_json.items():

            for box in value:
                temp_box = []


                box_coor = tuple(box.get(k) for k in key)
                if self.is_inside(cell_pair_coor, box_coor):
                    temp_box.append(box)


            object_inside_cell_pair[key] = temp_box

        return object_inside_cell_pair
        
                    
            
            