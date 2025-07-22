import dayjs from 'dayjs';
import { BatteriesSvg, OkSvg, NgSvg,  OverviewSvg, AnalyticsSvg, ReportsSvg, ConfigureSvg, DefectsSvg} from '../components/svgicons/SvgIcons.jsx';

export const variants = [
  {
    value: "A1",
    label: "A1",
  },
  {
    value: "B2",
    label: "B2",
  },
];

export const model_numbers = [
  {
    value: "ZEVC",
    label: "ZEVC",
  },
  {
    value: "123",
    label: "123",
  },
];

export const model_cases = [
  {
    value: "N150 Jumbo",
    label: "N150 Jumbo (Horizontal)",
  },
  {
    value: "IT 500",
    label: "IT 500 (Vertical)",
  },
];

export const data_headers = [
  "Customer",
  "Model Number",
  "Status",
  "Time",
  "Action"
];

export const result_data = [
  {
    model_number: "ZEVC",
    status: "OK",
    defects: 3,
    datetime: "2023-01-01 00:00:00",
  },
  {
    model_number: "ZEVC",
    status: "OK",
    defects: 3,
    datetime: "2023-01-01 00:00:00",
  },
  {
    model_number: "ZEVC",
    status: "NG",
    defects: 3,
    datetime: "2023-01-01 00:00:00",
  },
];

export const defect_data = [
  {key: "Defect Type", value: "Status",parentClassName:"inspection_main_cam_result_item",childClassName:"inspection_main_cam_result_item_cam bold-text",childClassName2:"inspection_main_cam_result_item_text bold-text"},
  {key: "Marking", value: "NG",parentClassName:"inspection_main_cam_result_item",childClassName:"inspection_main_cam_result_item_cam",childClassName2:"inspection_main_cam_result_item_text"},  
  {key: "Positive Plate Presence", value: "3 / 6",parentClassName:"inspection_main_cam_result_item",childClassName:"inspection_main_cam_result_item_cam",childClassName2:"inspection_main_cam_result_item_text"},
  {key: "Separator Presence", value: "4 / 6",parentClassName:"inspection_main_cam_result_item",childClassName:"inspection_main_cam_result_item_cam",childClassName2:"inspection_main_cam_result_item_text"},
]

export const hardware_data = [
    {key: "PLC", value: "Connected",parentClassName:"inspection_main_hardware_status_item",childClassName:"inspection_main_hardware_status_item_title"},
    {key: "Camera Status", value: "All Connected",parentClassName:"inspection_main_hardware_status_item",childClassName:"inspection_main_hardware_status_item_title"},
    {key: "Power", value: "AC mains",parentClassName:"inspection_main_hardware_status_item",childClassName:"inspection_main_hardware_status_item_title"},
    {key: "LIT", value: "26/05/2025 11:11:23",parentClassName:"inspection_main_hardware_status_item",childClassName:"inspection_main_hardware_status_item_title"},
]

export const inspection_sw_button_data = [
  {title:{"Load Recipe":"CANCEL" ,"Data Collection Mode":"CANCEL"}, className:"popup_main_body_button cancel_button"},
  {title:{"Load Recipe":"CLEAR" ,"Data Collection Mode":"CLEAR"}, className:"popup_main_body_button clear_button"},
  {title:{"Load Recipe":"LOAD RECIPE" ,"Data Collection Mode":"OK"}, className:"popup_main_body_button ok_button"}
]

 export const sidebar_data = [
    {name:"Overview",path:"overview",
      svg: <OverviewSvg />
    },
    {name:"Analytics",path:"analytics",
      svg: <AnalyticsSvg />
    },
    {name:"Reports",path:"reports",
      svg: <ReportsSvg />
    },
    {name:"Configure",path:"configure",
      svg:  <ConfigureSvg />
    },
  ]

export const shifts_data = [
  {
    label:"All Shifts",
    value:"All"
  },
  {
    label:"Shift A",
    value:"A"
  },
  {
    label:"Shift B",
    value:"B"
  },
  {
    label:"Shift C",
    value:"C"
  }
];

export const cards_data = [
  {
    title:"Total Batteries Inspected",
    value:'-',
    svg: <BatteriesSvg />,
    bgColor:"#dae3f5",
    key:"total_inspections"
  },
  {
    title:"OK Batteries",
    value:'-',
    svg: <OkSvg />,
    bgColor:"#d7f0e5",
    key:"ok_inspections"
  },
  {
    title:"NG Batteries",
    value:'-',
    svg: <NgSvg />,
    bgColor:"#ffddd6",
    key:"ng_inspections"
  },
  {
    title: "Defects",
    value:'-',
    svg: <DefectsSvg />,
    bgColor:"#ffeecc",
    key:"defects"
  }
]

export const inspection_headers = [
  "INSPECTION ID",
  "CUSTOMER NAME",
  "MODEL TYPE",
  "MODEL NUMBER",
  "DATE & TIME",
  "SHIFT",
  "STATUS",
  "ACTION"
]

export const pdf_file_headers = [
  "INSPECTION ID",
  "CUSTOMER NAME",
  "MODEL TYPE",
  "MODEL NUMBER",
  "DATE & TIME",
  "SHIFT",
  "STATUS"
]

export const csv_file_headers = [
  "INSPECTION ID",
  "CUSTOMER NAME",
  "MODEL TYPE",
  "MODEL NUMBER",
  "DATE & TIME",
  "SHIFT",
  "STATUS",
  "DEFECTS",
  "POLARITY MARKING",
  "ZIG ZAG PATTERN",
  "SEPARATOR PRESENCE"
]

export const inspection_data = [
  {
    inspection_id: "20250528180808223344",
    model_type: "N150 Jumbo",
    variant: "FE-CV",
    model_number: "F1234EVC",
    shift: "A",
    date_time: "2023-05-28 08:08:22",
    status:"OK",
    result:{
      "marking":"OK",
      "positive_plate_presence_actual":10,
      "separator_presence_actual":12,
      "positive_plate_presence_detected":10,
      "separator_presence_detected":12,
      "negative_plate_presence_actual":10,
      "negative_plate_presence_detected":10
    }
  },
    {
    inspection_id: "20250528180809223344",
    model_type: "IT 500",
    variant: "FE-CV",
    model_number: "F1234EVC",
    shift: "A",
    date_time: "2023-05-28 09:08:22",
    status:"NG",
    result:{
      "marking":"NG",
      "positive_plate_presence_actual":10,
      "separator_presence_actual":12,
      "positive_plate_presence_detected":10,
      "separator_presence_detected":12,
      "negative_plate_presence_actual":10,
      "negative_plate_presence_detected":10
    }
  }
]

export const rangePresets = [
    {
      label: 'Today',
      value: [dayjs().subtract(0, 'day').startOf('day'), dayjs().subtract(0, 'day').endOf('day')],
    },
    {
      label: 'Yesterday',
      value: [dayjs().subtract(1, 'day').startOf('day'), dayjs().subtract(1, 'day').endOf('day')],
    },
    {
      label: 'Day Before Yesterday',
      value: [dayjs().subtract(2, 'day').startOf('day'), dayjs().subtract(2, 'day').endOf('day')],
    },
    {
      label: 'This Week',
      value: [dayjs().startOf('week'), dayjs()],
    },
    {
      label: 'This Month',
      value: [dayjs().startOf('month'), dayjs()],
    },
    {
      label: 'Last 6 Months',
      value: [dayjs().subtract(6, 'month').startOf('month'), dayjs()],
    },
  ];

export  const limitDate = dayjs().subtract(44, 'day').startOf('day');

export  const limitedRangePresets = rangePresets.filter(preset => preset.value[0].isAfter(limitDate));

export function currentDate() { 
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  const currentDate = date.toISOString().slice(0, 10);
  return currentDate;
}

export const disabledDate = (current) => {
  return current && (current < limitDate || current > dayjs().endOf('day'));
};

export const model_summary_data = [
  {
    "model_type": "N150 Jumbo",
    "ok_inspections": 100,
    "ng_inspections": 100
  },
  {
    "model_type": "IT 500",
    "ok_inspections": 50,
    "ng_inspections": 50
  }
]

export const defects_data = {
  "Positive Plate Presence": 30,
  "Separator Presence": 20,
  "Marking": 15
};

export const daily_inspections_data = [
  {
    date: '2024-05-01',
    ok_inspections: 120,
    ng_inspections: 5
  },
  {
    date: '2024-05-02',
    ok_inspections: 150,
    ng_inspections: 3
  },
  {
    date: '2024-05-03',
    ok_inspections: 140,
    ng_inspections: 8
  },
];

export const variant_summary_data = [
  {
    "variant": "FE-CV",
    "ok_inspections": 100,
    "ng_inspections": 100
  },
  {
    "variant": "BE-CV",
    "ok_inspections": 100,
    "ng_inspections": 100
  },
  {
    "variant": "FE-CC",
    "ok_inspections": 100,
    "ng_inspections": 100
  }
]

export const variant_summary_chart_footer_legends = [
  {
    value: "OK Batteries",
    childClassName: "variant_summary_main_footer_item_div_child ok"
  },
  {
    value: "NG Batteries",
    childClassName: "variant_summary_main_footer_item_div_child ng"
  }
]

export const shifts_timings = [
  {
    title: "Shift A Timings",
    fromTime : "",
    toTime: "",
    id:1,
    label:"Shift - A",
    shift:"A"
  },
  {
    title: "Shift B Timings",
    fromTime : "",
    toTime: "",
    id:2,
    label:"Shift - B",
    shift:"B"
  },
  {
    title: "Shift C Timings",
    fromTime : "",
    toTime: "",
    id:3,
    label:"Shift - C",
    shift:"C"
  }
]

export const users_headers = [
  "ID",
  "Username",
  "Mail ID",
  "User Role",
  "Actions"
]

export const users_data = [
  {
    "username": "operator",
    "email": "operator@vguard.com",
    "access":"Super Admin"
  }
]

export const models_headers = [
  "ID",
  "Customer Name",
  "Model Type",
  "Model Number",
  "CAM - 1",
  "CAM - 2",
  "CAM - 3",
  "Actions"
]

export const models_data = [
  {
    "customer_name": "MSIL",
    "model_type":"IT 500",
    "model_number": "XYZ123",
    "cam_1_sandwich_count": 10,
    "cam_2_sandwich_count": 10,
    "cam_3_sandwich_count": 10
  }
]

export const dashboard_popup_buttons_data = [
  {
    title: {"Add User" :"Cancel", "Edit User":"Cancel","Delete Battery":"Cancel","Edit Shift Timings":"Cancel","Add Battery":"Cancel","Delete User":"Cancel","Edit Battery":"Cancel", "Disable Data Collection Mode and Exit":"Cancel","Disable Data Collection Mode and Logout":"Cancel"},
    className: {"Add User" :"popup_main_body_button dashboard_cancel_button", "Edit User":"popup_main_body_button dashboard_cancel_button","Delete Battery":"popup_main_body_button delete_cancel_button","Edit Shift Timings":"popup_main_body_button dashboard_cancel_button","Add Battery":"popup_main_body_button dashboard_cancel_button","Delete User":"popup_main_body_button delete_cancel_button","Edit Battery":"popup_main_body_button dashboard_cancel_button","Disable Data Collection Mode and Exit":"popup_main_body_button delete_cancel_button","Disable Data Collection Mode and Logout":"popup_main_body_button delete_cancel_button"}
  },
  {
    title: {"Add User" :"Save Changes", "Edit User":"Save Changes","Delete Battery":"Delete Battery","Edit Shift Timings":"Save Changes","Add Battery":"Add Battery","Delete User":"Delete User","Edit Battery":"Save Changes","Disable Data Collection Mode and Exit":"OK","Disable Data Collection Mode and Logout":"OK","Error":"OK","Warning":"OK"},
    className: {"Add User" :"popup_main_body_button dashboard_ok_button", "Edit User":"popup_main_body_button dashboard_ok_button","Delete Battery":"popup_main_body_button delete_ok_button","Edit Shift Timings":"popup_main_body_button dashboard_ok_button","Add Battery":"popup_main_body_button dashboard_ok_button","Delete User":"popup_main_body_button delete_ok_button","Edit Battery":"popup_main_body_button dashboard_ok_button","Disable Data Collection Mode and Exit":"popup_main_body_button delete_ok_button","Disable Data Collection Mode and Logout":"popup_main_body_button delete_ok_button","Error":"popup_main_body_button delete_ok_button","Warning":"popup_main_body_button delete_ok_button"}
  }
]

export const user_fields = [
  {
    name: "Username",
    type: "text",
    placeholder: "Enter Username",
    className: "popup_mani_body_inputs_input",
    inputClassName: "popup_main_body_inputs_input_field",
    key:"username"
  },
  {
    name: "Mail ID",
    type: "text",
    placeholder: "Enter Email ID",
    className: "popup_mani_body_inputs_input",
    inputClassName: "popup_main_body_inputs_input_field",
    key:"email"
  },
  {
    name: "Password",
    type: "text",
    placeholder: "Enter Password",
    className: "popup_mani_body_inputs_input",
    inputClassName: "popup_main_body_inputs_input_field",
    key:"password"
  },
    {
    name: "User Role",
    type: "select",
    placeholder: "Search or enter any User Role",
    className: "popup_mani_body_inputs_input",
    inputClassName: "popup_main_body_inputs_input_field",
    key:"access"
  }
]

export const user_roles = [
  {
    value: "Super Admin",
    label: "Super Admin"
  },
  {
    value: "Operator",
    label: "Operator"
  }
]

export const inspection_page_defect_details_headers = [
  "ID",
  "Defect Type",
  "Status"
]

export const inspection_page_defect_details_data = [
  {
    "defect_type": "Polarity Marking",
    "status": "",
    "key":"marking"
  },
  {
    "defect_type": "Polarity Checking",
    "status": "",
    "key":"pattern"
  },
  {
    "defect_type": "Separator Missing",
    "status": "",
    "key":"separator"
  }
]