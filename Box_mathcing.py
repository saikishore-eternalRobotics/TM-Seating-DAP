# distance btw pos plate
# 

class BoxMatching:
    def __init__(self):
        pass
    def distance_btw_object(self,threshold,DetectionBox,key):
        """calculate the distance between two pos plates based on thershold of consequitive two box

        Args:
            is_plate_horizontal (bool): _description_
            DetectionBox (_type_): _description_
        """
        box_list = DetectionBox.get(key, [])
        for i in range(len(box_list) - 1):
            box_1 = box_list[i]
            box_2 = box_list[i + 1]

            distance = abs(box_1['x'] - box_2['x']) + abs(box_1['y'] - box_2['y'])

            if distance < threshold:
                return False
            else: 
                return True
                    
    def count_all_labels(self,cell_1, cell_2, label_list):
        """Count the occurrences of each label in two cells.

        Args:
            cell_1 (Dictionary): labels inside cell_1
            cell_2 (Dictionary): labels inside cell_2
            label_list (list): list of labels to count
        """
        label_count_json = {}
        for label in label_list:
            count_1 = len(cell_1.get(label, []))
            count_2 = len(cell_2.get(label, []))
            label_count_json[label] = count_1 + count_2
        
        return label_count_json
            

    def is_inside(reference_box, object_box):
        """
        Check if the object box is fully inside the reference box.

        Args:
            reference_box (tuple): (x_ref, y_ref, w_ref, h_ref) - the reference area.
            object_box (tuple): (x_obj, y_obj, w_obj, h_obj) - the object's bounding box.

        Returns:
            bool: True if object box is fully inside reference box, False otherwise.
        """
        x_ref, y_ref, w_ref, h_ref = reference_box
        x_obj, y_obj, w_obj, h_obj = object_box

        # Get corners
        ref_x1, ref_y1 = x_ref, y_ref
        ref_x2, ref_y2 = x_ref + w_ref, y_ref + h_ref

        obj_x1, obj_y1 = x_obj, y_obj
        obj_x2, obj_y2 = x_obj + w_obj, y_obj + h_obj

        # Check if object is completely inside the reference box
        return (
            obj_x1 >= ref_x1 and
            obj_y1 >= ref_y1 and
            obj_x2 <= ref_x2 and
            obj_y2 <= ref_y2
        )
    def cell_separator(self,data_json):
        """cell_separator function seprator the json data of whole image into two cell inference json

        Args:
            data_json (Dictioary): The json data contatin inference result of whole image 
        """
        coor_key = ['x', 'y', 'w', 'h']
        cell_1 = {}
        cell_2 = {}
        
        coor_cell_1 =  tuple(data_json.get("cell")[0].get(k) for k in coor_key)        
        coor_cell_2 =  tuple(data_json.get("cell")[1].get(k) for k in coor_key) 
        
        for key, value in data_json.items():

            for box in value:
                temp_box_1 = []
                temp_box_2 = []

                box_coor = tuple(box.get(k) for k in key)
                if self.is_inside(coor_cell_1, box_coor):
                    temp_box_1.append(box)

                elif self.is_inside(coor_cell_2, box_coor):
                    temp_box_2.append(box)
            cell_1[key] = temp_box_1
            cell_2[key] = temp_box_2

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
        
        
                    
            
            
