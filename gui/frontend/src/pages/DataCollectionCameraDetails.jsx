import { Image } from "antd";
import Navbar from "../components/navbar/Navbar";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import defualt_camera_icon from "../assets/images/default_camera_icon.png";

const DataCollectionCameraDetails = () => {
  const { state } = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();

  // Redirect ONLY if images is missing or invalid
  useEffect(() => {
    if (!state || !("images" in state) || !Array.isArray(state.images)) {
      navigate(-1, { replace: true });
    }
  }, [state, navigate]);

  if (!state || !("images" in state) || !Array.isArray(state.images)) {
    return null;
  }

  const { images, cameraName } = state;
  console.log(images);
  console.log(state)

  const displayImages =
    images.length>0
      ? images
      : Array.from({ length: 6 }).map(() => defualt_camera_icon);
  // console.log(displayImages);
  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 p-4">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">
            {cameraName || `Camera ${id}`} Images
          </h2>
          
        </div>

        {/* GRID + SLIDESHOW */}
        <Image.PreviewGroup>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayImages.map((src, index) => (
              <div
                key={index}
                className="bg-white rounded shadow p-2 hover:shadow-md transition"
              >
                <Image
                  src={src}
                  className="rounded object-contain"
                  preview={src !== defualt_camera_icon} // ⛔ no preview for dummy
                />
              </div>
            ))}
          </div>
        </Image.PreviewGroup>
      </div>
    </>
  );
};

export default DataCollectionCameraDetails;
