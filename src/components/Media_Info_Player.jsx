import React from "react";
import ReactPlayer from "react-player";
import Modal from "./Modal";

const Media_Player = ({
  mediaDisplay,
  setModalPlayerOpen,
  modalPlayerOpen,
  setMediaDisplay,
  setOpenMediaScheduleModal,
  openMediaScheduleModal,
}) => {
  // Parse ContentProperties JSON string to object
  const contentProperties = JSON.parse(mediaDisplay.ContentProperties);
  const width = parseInt(contentProperties.width);
  const height = parseInt(contentProperties.height);

  const isHorizontal = width > height;
  const size = parseFloat(contentProperties.size).toFixed(2);

  const handleClose = () => {
    setModalPlayerOpen(!modalPlayerOpen);
    setMediaDisplay([]);
    if (!openMediaScheduleModal) {
      setOpenMediaScheduleModal(!openMediaScheduleModal);
    }
  };

  return (
    <Modal
      title={`Media : ${mediaDisplay.ContentName}`}
      subtitle={`Media Size : ${size} MB`}
      onClose={handleClose}
      level={2}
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
