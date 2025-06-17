import axios from 'axios';

const hostname = window.location.hostname
const ip_address = import.meta.env.VITE_IP_ADDRESS
const backend_port = import.meta.env.VITE_BACKEND_PORT

export function LogoutApi() {
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/users/logout`,{},{withCredentials:true})
}

export function LoginApi(data) {
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/users/login`,data,{withCredentials:true})
}

export function AuthorizeApi(token) {
  return axios.get(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/users/myprofile`,{
    headers: {
      'x-token': token
    }
  })
}

export function RefreshTokenApi() {
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/users/refreshtoken`,{}, {
            withCredentials: true 
        });
}

export function OverviewTotalInspectionsApi(data) {
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/overview/totalinspections`, data)
}

export function OverviewRecentInspectionsApi(data) {
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/overview/recentinspections`, data)
}

export function AnalyticsTotalInspectionsApi(data) {
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/analytics/totalinspections`, data)
}

export function AnalyticsModelTypewiseInspectionsApi(data){
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/analytics/modeltypewiseinspections`, data)
}

export function AnalyticsVariantwiseInspectionsApi(data){
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/analytics/variantwiseinspections`, data)
}

export function AnalyticsDefectsApi(data){
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/analytics/defects`, data)
}

export function AnalyticsDailyInspectionsApi(data){
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/analytics/dailyinspections`, data)
}

export function ReportsInspectionsApi(data){
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/reports/`, data)
}

export function ImageCamApi(cam,id){
  return `http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/inspectionimages/${cam}/${id}`
}

export function InspectionResultApi(data){
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/inspection/`, data)
}

export function PastInspectionsApi (){
  return axios.get(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/inspection/pastinspections/`)
}

export function UploadImagesApi(data) {
  return axios.post(`http://${hostname || ip_address || 'localhost'}:${backend_port || 5000}/api/inspection/uploadimages/`,data);
}