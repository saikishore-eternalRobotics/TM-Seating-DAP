def is_inside(reference_box, object_box):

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

def quartMarkmatcher(prediction, image_size =[1920, 1080]):
    #get the quart of the image in x y w h format 
    camera_keys= ["camera_1","camera_2","camera_3"]
    
    quart_width = image_size[0] // 2
    quart_height = image_size[1] // 2   
    top_left = (quart_width/2,quart_height/2,  quart_width, quart_height)
    top_right = (quart_width + quart_width/2, quart_height/2, quart_width, quart_height)
    bottom_left = (quart_width/2, quart_height + quart_height/2, quart_width, quart_height)
    bottom_right = (quart_width + quart_width/2, quart_height + quart_height/2, quart_width, quart_height)
    
    #made the recipe
    instance_battery_master = []
    for camera_id in camera_keys:
        print(camera_id)
        mark_detections = prediction[camera_id].get("marking_point", [])
        # if len(mark_detections) != 2:
        #     continue
        
        for markdetection in mark_detections:
            markdetection_box = (markdetection['x'], markdetection['y'], markdetection['w'], markdetection['h'])
        # one pair top left and bottom right
            print(is_inside(top_left, markdetection_box))
            if is_inside(top_left, markdetection_box) and "top_left" not in instance_battery_master:
                instance_battery_master.append("top_left")
            if is_inside(bottom_right, markdetection_box) and "bottom_right" not in instance_battery_master:
                instance_battery_master.append("bottom_right")
                
        if "top_left" in instance_battery_master and "bottom_right" in instance_battery_master:
            break
        print(instance_battery_master)
        
        instance_battery_master.clear()  
        for markdetection in mark_detections:
        # second pair top right and bottom left 
            markdetection_box = (markdetection['x'], markdetection['y'], markdetection['w'], markdetection['h'])
            print(is_inside(top_right, markdetection_box))
            if is_inside(top_right, markdetection_box) and "top_right" not in instance_battery_master:
                instance_battery_master.append("top_right")
            if is_inside(bottom_left, markdetection_box) and "bottom_left" not in instance_battery_master:
                instance_battery_master.append("bottom_left")
                
        if "top_right" in instance_battery_master and "bottom_left" in instance_battery_master:
            break
        
        instance_battery_master.clear()  
                
    print(instance_battery_master)     
    if len(instance_battery_master) < 2:
        instance_battery_master.clear()
        print("default instance_battery_master")
        instance_battery_master = ["top_left", "bottom_right"]
    
    ng_camera = []
    count = 0
    ng_cell = [1,2,3,4,5,6]
    print(instance_battery_master)
    for camera_id in camera_keys:    
        mark_detections = prediction[camera_id].get("marking_point", [])  
         
        if "top_left" in instance_battery_master and "bottom_right" in instance_battery_master:
            for markdetection in mark_detections:
                markdetection_box = (markdetection['x'], markdetection['y'], markdetection['w'], markdetection['h'])
                if is_inside(top_left, markdetection_box):
                    value = int(2 * count +1)
                    print(value)
                    if value in ng_cell:
                        ng_cell.remove(value)
                    
                if is_inside(bottom_right, markdetection_box):
                    value = int(2 * count +2)
                    if value in ng_cell:
                        ng_cell.remove(value)
                    
        if "top_right" in instance_battery_master and "bottom_left" in instance_battery_master:
            for markdetection in mark_detections:
                markdetection_box = (markdetection['x'], markdetection['y'], markdetection['w'], markdetection['h'])
                if is_inside(top_right, markdetection_box):
                    value = int(2 * count +2)
                    if value in ng_cell:
                        ng_cell.remove(value)
                        
                if is_inside(bottom_left, markdetection_box):
                    if count == 0:
                        print(markdetection_box)
                        print(bottom_left)
                    value = int(2 * count +1) 
                    print(value)
                    print(ng_cell)
                    print(count)
                    if value in ng_cell:
                        ng_cell.remove(value)
                
        count+=1   
        
    for cell in ng_cell:
        if cell == 1 or cell == 2:
            ng_camera.append("camera_1")
        elif cell == 3 or cell == 4:
            ng_camera.append("camera_2")
        elif cell == 5 or cell == 6:        
            ng_camera.append("camera_3")
    if len(ng_camera) == 0:
        return {"camera":ng_camera, "cell":ng_cell}, True
    else:
        return {"camera":ng_camera, "cell":ng_cell}, False
    
if __name__ == "__main__":
    # Example usage
    detection1 = {'cell': [{'x': 1023.7242431640625, 'y': 447.7568359375, 'w': 1071.564208984375, 'h': 239.30416870117188, 'conf': 0.9012248516082764}, {'x': 1042.590087890625, 'y': 899.548095703125, 'w': 1029.498046875, 'h': 236.4261474609375, 'conf': 0.864258885383606}], 'sub_cell': [{'x': 1044.52490234375, 'y': 437.8294677734375, 'w': 231.8607177734375, 'h': 224.87045288085938, 'conf': 0.8244665861129761}, {'x': 1048.4176025390625, 'y': 905.5449829101562, 'w': 211.00665283203125, 'h': 200.3203125, 'conf': 0.8815041184425354}], 'marking_point': [{'x': 1039.132080078125, 'y': 413.6430358886719, 'w': 224.6766357421875, 'h': 78.32647705078125, 'conf': 0.7743372321128845}, {'x': 1488.481689453125, 'y': 831.5087890625, 'w': 74.1536865234375, 'h': 57.95745849609375, 'conf': 0.48843270540237427}, {'x': 1503.309814453125, 'y': 430.4385070800781, 'w': 89.8765869140625, 'h': 69.83203125, 'conf': 0.7959033250808716}], 'sandwich': [{'x': 1046.395751953125, 'y': 950.802978515625, 'w': 205.45123291015625, 'h': 71.09033203125, 'conf': 0.7663790583610535}, {'x': 1048.857177734375, 'y': 865.9630737304688, 'w': 209.85125732421875, 'h': 102.4295654296875, 'conf': 0.7780378460884094}, {'x': 1049.4365234375, 'y': 498.36956787109375, 'w': 232.6600341796875, 'h': 83.57077026367188, 'conf': 0.667631208896637}]}

    detection2 = {'cell': [{'x': 1052.229248046875, 'y': 808.964599609375, 'w': 955.8583374023438, 'h': 222.85455322265625, 'conf': 0.8860213160514832}, {'x': 1056.919677734375, 'y': 369.56500244140625, 'w': 957.8670043945312, 'h': 225.36703491210938, 'conf': 0.9445821046829224}], 'sub_cell': [{'x': 1060.4354248046875, 'y': 360.99114990234375, 'w': 206.95477294921875, 'h': 196.86184692382812, 'conf': 0.9182535409927368}, {'x': 1062.971435546875, 'y': 807.5540771484375, 'w': 206.56689453125, 'h': 189.31353759765625, 'conf': 0.9178636074066162}], 'sandwich': [{'x': 1055.850341796875, 'y': 309.5592041015625, 'w': 202.5367431640625, 'h': 87.55380249023438, 'conf': 0.8962059617042542}, {'x': 1060.9317626953125, 'y': 390.3630065917969, 'w': 204.85211181640625, 'h': 72.293701171875, 'conf': 0.8800997138023376}, {'x': 1062.0784912109375, 'y': 848.6927490234375, 'w': 199.95770263671875, 'h': 75.8419189453125, 'conf': 0.8356415629386902}, {'x': 1062.3724365234375, 'y': 773.5638427734375, 'w': 203.60699462890625, 'h': 74.20166015625, 'conf': 0.8409492373466492}], 'marking_point': [{'x': 622.80859375, 'y': 767.1837158203125, 'w': 79.962890625, 'h': 55.398193359375, 'conf': 0.8742825984954834}, {'x': 652.3131103515625, 'y': 345.77294921875, 'w': 78.1827392578125, 'h': 44.40240478515625, 'conf': 0.8751415610313416}, {'x': 1484.092529296875, 'y': 821.90478515625, 'w': 71.8021240234375, 'h': 59.876220703125, 'conf': 0.42458856105804443}]}

    detection3 = {'sub_cell': [{'x': 970.72412109375, 'y': 802.545166015625, 'w': 202.745361328125, 'h': 201.48944091796875, 'conf': 0.9008167386054993}, {'x': 985.686279296875, 'y': 343.0000915527344, 'w': 226.45654296875, 'h': 210.68101501464844, 'conf': 0.8950828313827515}], 'cell': [{'x': 966.3938598632812, 'y': 809.0372924804688, 'w': 1012.4437255859375, 'h': 246.2728271484375, 'conf': 0.8022035360336304}, {'x': 967.0272216796875, 'y': 350.4525146484375, 'w': 1029.325439453125, 'h': 236.06707763671875, 'conf': 0.8720721006393433}], 'sandwich': [{'x': 971.359619140625, 'y': 846.7388305664062, 'w': 193.02459716796875, 'h': 97.107421875, 'conf': 0.7549378871917725}, {'x': 971.5821533203125, 'y': 757.3626708984375, 'w': 200.14080810546875, 'h': 93.107666015625, 'conf': 0.8719878196716309}, {'x': 986.93017578125, 'y': 388.208740234375, 'w': 216.88470458984375, 'h': 70.29391479492188, 'conf': 0.7673225402832031}], 'marking_point': [{'x': 1420.0970458984375, 'y': 346.46087646484375, 'w': 97.15625, 'h': 45.240142822265625, 'conf': 0.7922921180725098}]}

    
    camera_keys= ["camera_1","camera_2","camera_3"]
    object_deiction_dic = {"camera_1":detection1 ,"camera_2": detection2,"camera_3": detection3}
    count = 0

    image_size = [1920, 1080]  # Example image size
    matcher = quartMarkmatcher(object_deiction_dic,image_size )
    print(f"Is the object box inside the reference box? {matcher}")
    # count = 1
    # print(2 ** count +2)
    # value = is_inside((480.0, 810.0, 960, 540),(493.9497375488281, 782.7886962890625, 95.83636474609375, 62.49847412109375))
    # print(value)

    # detection1 = {'cell': [{'x': 746.4668579101562, 'y': 540.5552978515625, 'w': 268.489013671875, 'h': 786.8087768554688, 'conf': 0.9444153904914856}, {'x': 1195.783203125, 'y': 528.4317626953125, 'w': 276.947021484375, 'h': 795.6636352539062, 'conf': 0.9496363401412964}], 'sub_cell': [{'x': 755.7005615234375, 'y': 511.2158508300781, 'w': 229.52362060546875, 'h': 107.11895751953125, 'conf': 0.9165527820587158}, {'x': 1199.386474609375, 'y': 511.7419738769531, 'w': 239.2620849609375, 'h': 104.09234619140625, 'conf': 0.9049163460731506}], 'marking_point': [{'x': 759.86376953125, 'y': 205.93597412109375, 'w': 72.74017333984375, 'h': 43.65875244140625, 'conf': 0.8976184725761414}, {'x': 1214.09814453125, 'y': 820.5472412109375, 'w': 80.3701171875, 'h': 41.1298828125, 'conf': 0.8801284432411194}], 'sandwich': [{'x': 759.4886474609375, 'y': 507.79339599609375, 'w': 57.66888427734375, 'h': 90.60733032226562, 'conf': 0.7835000157356262}, {'x': 1193.1505126953125, 'y': 510.02838134765625, 'w': 59.547607421875, 'h': 84.85546875, 'conf': 0.45609962940216064}, {'x': 1259.635009765625, 'y': 512.883056640625, 'w': 52.6805419921875, 'h': 88.07736206054688, 'conf': 0.2831956446170807}]}

    # detection2 = {'cell': [{'x': 799.1015625, 'y': 480.2283935546875, 'w': 236.86968994140625, 'h': 742.412841796875, 'conf': 0.948320209980011}, {'x': 1211.490478515625, 'y': 482.8420715332031, 'w': 247.1480712890625, 'h': 750.4982299804688, 'conf': 0.9466874599456787}], 'sub_cell': [{'x': 803.2528076171875, 'y': 499.19976806640625, 'w': 220.862548828125, 'h': 109.58047485351562, 'conf': 0.8455915451049805}, {'x': 1210.761474609375, 'y': 493.9411926269531, 'w': 220.7640380859375, 'h': 99.12762451171875, 'conf': 0.8974435925483704}], 'marking_point': [{'x': 779.6790161132812, 'y': 752.6942138671875, 'w': 75.359619140625, 'h': 33.97265625, 'conf': 0.8742823600769043}], 'sandwich': [{'x': 745.7818603515625, 'y': 503.70953369140625, 'w': 52.46600341796875, 'h': 78.8956298828125, 'conf': 0.6415456533432007}, {'x': 810.3896484375, 'y': 498.1596374511719, 'w': 55.52783203125, 'h': 74.49688720703125, 'conf': 0.7371527552604675}, {'x': 1206.835205078125, 'y': 491.1180114746094, 'w': 51.3592529296875, 'h': 79.98858642578125, 'conf': 0.7298182249069214}, {'x': 1266.77294921875, 'y': 494.063232421875, 'w': 50.5455322265625, 'h': 75.5438232421875, 'conf': 0.5944269895553589}]}

    # detection3 = {'cell': [{'x': 710.31396484375, 'y': 477.344482421875, 'w': 255.78424072265625, 'h': 763.281982421875, 'conf': 0.9482868313789368}, {'x': 1155.475830078125, 'y': 477.3461608886719, 'w': 265.67791748046875, 'h': 785.2890014648438, 'conf': 0.9477238655090332}], 'sub_cell': [{'x': 713.7445678710938, 'y': 482.6287841796875, 'w': 230.4971923828125, 'h': 94.56600952148438, 'conf': 0.9180970788002014}, {'x': 1154.88623046875, 'y': 496.689208984375, 'w': 249.4500732421875, 'h': 91.98153686523438, 'conf': 0.8804695010185242}], 'marking_point': [{'x': 723.4252319335938, 'y': 791.3231201171875, 'w': 65.7652587890625, 'h': 36.862060546875, 'conf': 0.9140138626098633}, {'x': 1100.633544921875, 'y': 187.6420440673828, 'w': 79.225341796875, 'h': 42.31988525390625, 'conf': 0.8837063312530518}], 'sandwich': [{'x': 656.4056396484375, 'y': 481.72869873046875, 'w': 56.66180419921875, 'h': 80.6744384765625, 'conf': 0.8752050995826721}, {'x': 719.1156616210938, 'y': 480.1790771484375, 'w': 54.4881591796875, 'h': 71.9886474609375, 'conf': 0.8581218719482422}, {'x': 1140.882080078125, 'y': 496.282958984375, 'w': 56.0064697265625, 'h': 76.2471923828125, 'conf': 0.6798174381256104}]}
    
    # detection = {'sub_cell': [{'x': 938.538818359375, 'y': 310.2664489746094, 'w': 210.54083251953125, 'h': 208.0785675048828, 'conf': 0.9041690230369568}, {'x': 942.8717651367188, 'y': 768.5089111328125, 'w': 224.4832763671875, 'h': 207.5643310546875, 'conf': 0.9186335802078247}], 'cell': [{'x': 948.21826171875, 'y': 303.44317626953125, 'w': 1024.7275390625, 'h': 242.71206665039062, 'conf': 0.9147485494613647}, {'x': 949.5609130859375, 'y': 769.574462890625, 'w': 1025.1875, 'h': 231.27813720703125, 'conf': 0.859600841999054}],
    #              'sandwich': [{'x': 937.4200439453125, 'y': 350.2803039550781, 'w': 204.716796875, 'h': 69.43231201171875, 'conf': 0.8505793809890747}, {'x': 940.1317138671875, 'y': 712.116455078125, 'w': 224.66595458984375, 'h': 79.94842529296875, 'conf': 0.8900793194770813}, {'x': 940.3656005859375, 'y': 279.88677978515625, 'w': 208.90869140625, 'h': 76.67910766601562, 'conf': 0.3080744445323944}, {'x': 942.7152099609375, 'y': 794.4678955078125, 'w': 218.89453125, 'h': 78.702392578125, 'conf': 0.8649032711982727}], 
    #              'marking_point': [{'x': 493.9497375488281, 'y': 782.7886962890625, 'w': 95.83636474609375, 'h': 62.49847412109375, 'conf': 0.889980673789978},
    #                                {'x': 1382.662109375, 'y': 211.61764526367188, 'w': 74.969970703125, 'h': 54.814178466796875, 'conf': 0.8233444690704346}]}
    # detection1 = {'sub_cell': [{'x': 938.538818359375, 'y': 310.2664489746094, 'w': 210.54083251953125, 'h': 208.0785675048828, 'conf': 0.9041690230369568}, {'x': 942.8717651367188, 'y': 768.5089111328125, 'w': 224.4832763671875, 'h': 207.5643310546875, 'conf': 0.9186335802078247}], 'cell': [{'x': 948.21826171875, 'y': 303.44317626953125, 'w': 1024.7275390625, 'h': 242.71206665039062, 'conf': 0.9147485494613647}, {'x': 949.5609130859375, 'y': 769.574462890625, 'w': 1025.1875, 'h': 231.27813720703125, 'conf': 0.859600841999054}],
    #              'sandwich': [{'x': 937.4200439453125, 'y': 350.2803039550781, 'w': 204.716796875, 'h': 69.43231201171875, 'conf': 0.8505793809890747}, {'x': 940.1317138671875, 'y': 712.116455078125, 'w': 224.66595458984375, 'h': 79.94842529296875, 'conf': 0.8900793194770813}, {'x': 940.3656005859375, 'y': 279.88677978515625, 'w': 208.90869140625, 'h': 76.67910766601562, 'conf': 0.3080744445323944}, {'x': 942.7152099609375, 'y': 794.4678955078125, 'w': 218.89453125, 'h': 78.702392578125, 'conf': 0.8649032711982727}], 
    #              'marking_point': [{'x': 493.9497375488281, 'y': 782.7886962890625, 'w': 95.83636474609375, 'h': 62.49847412109375, 'conf': 0.889980673789978},
    #                                {'x': 1382.662109375, 'y': 211.61764526367188, 'w': 74.969970703125, 'h': 54.814178466796875, 'conf': 0.8233444690704346}]}
    # detection = {'sub_cell': [{'x': 938.538818359375, 'y': 310.2664489746094, 'w': 210.54083251953125, 'h': 208.0785675048828, 'conf': 0.9041690230369568}, {'x': 942.8717651367188, 'y': 768.5089111328125, 'w': 224.4832763671875, 'h': 207.5643310546875, 'conf': 0.9186335802078247}], 'cell': [{'x': 948.21826171875, 'y': 303.44317626953125, 'w': 1024.7275390625, 'h': 242.71206665039062, 'conf': 0.9147485494613647}, {'x': 949.5609130859375, 'y': 769.574462890625, 'w': 1025.1875, 'h': 231.27813720703125, 'conf': 0.859600841999054}],
    #              'sandwich': [{'x': 937.4200439453125, 'y': 350.2803039550781, 'w': 204.716796875, 'h': 69.43231201171875, 'conf': 0.8505793809890747}, {'x': 940.1317138671875, 'y': 712.116455078125, 'w': 224.66595458984375, 'h': 79.94842529296875, 'conf': 0.8900793194770813}, {'x': 940.3656005859375, 'y': 279.88677978515625, 'w': 208.90869140625, 'h': 76.67910766601562, 'conf': 0.3080744445323944}, {'x': 942.7152099609375, 'y': 794.4678955078125, 'w': 218.89453125, 'h': 78.702392578125, 'conf': 0.8649032711982727}], 
    #              'marking_point': [{'x': 493.9497375488281, 'y': 782.7886962890625, 'w': 95.83636474609375, 'h': 62.49847412109375, 'conf': 0.889980673789978},
    #                                {'x': 1382.662109375, 'y': 211.61764526367188, 'w': 74.969970703125, 'h': 54.814178466796875, 'conf': 0.8233444690704346}]}