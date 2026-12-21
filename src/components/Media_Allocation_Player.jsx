import React from "react";
import Modal from "./Modal";
import ReactPlayer from "react-player";

const Media_Player = ({
  mediaDisplay,
  setModalPlayerOpen,
  modalPlayerOpen,
  setMediaDisplay,
  setMainModal,
  main_modal,
}) => {
  // Parse ContentProperties JSON string to object
  const contentProperties = mediaDisplay.ContentProperties
    ? JSON.parse(mediaDisplay.ContentProperties)
    : "";
  const width = contentProperties.width
    ? parseInt(contentProperties.width)
    : 200;
  const height = contentProperties.height
    ? parseInt(contentProperties.height)
    : 100;

  const isHorizontal = width > height;
  const size = mediaDisplay.ContentProperties
    ? parseFloat(JSON.parse(mediaDisplay.ContentProperties).size).toFixed(2)
    : "0";

  const handleClose = () => {
    setModalPlayerOpen(!modalPlayerOpen);
    setMediaDisplay([]);
    setMainModal(!main_modal);
  };

  return (
    <Modal
      level={3}
      title={`Media : ${
        mediaDisplay.ContentName ? mediaDisplay.ContentName : "No Media Name ..."
      }`}
      subtitle={`Media Size : ${size} MB`}
      onClose={handleClose}
    >
      <div className="h-full flex items-center justify-center">
        {mediaDisplay.ContentTypeName === "Image" ? (
          <img
            className="block mx-auto max-w-full max-h-[55vh] object-contain rounded-2xl"
            src={mediaDisplay.ContentSource}
            alt={mediaDisplay.ContentName}
          />
        ) : (
          <div
            className={`w-full max-h-[55vh] ${
              isHorizontal
                ? "max-w-3xl aspect-video"
                : "max-w-[280px] aspect-[9/16]"
            }`}
          >
            <ReactPlayer
              className="react-player"
              url={mediaDisplay.ContentSource}
              muted
              loop
              playing
              width="100%"
              height="100%"
              controls={true}
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default Media_Player;
