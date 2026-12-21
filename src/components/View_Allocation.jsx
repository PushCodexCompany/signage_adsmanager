import React, { useEffect, useState } from "react";
import Modal from "./Modal";
import EmptyState from "./EmptyState";
import User from "../libs/admin";
import { FiImage, FiVideo } from "react-icons/fi";
import { RiPlayCircleLine } from "react-icons/ri";

import Media_Player from "../components/Media_Allocation_Player";

const View_Allocation = ({
  openViewMediaAllocation,
  setOpenViewMediaAllocation,
  itemsPanel1,
  bookingId,
  selectDateView,
}) => {
  const [playlist_name, setPlaylistName] = useState(null);
  const [playlist_content, setPlaylistContent] = useState([]);
  const [modalPlayerOpen, setModalPlayerOpen] = useState(false);
  const [mediaDisplay, setMediaDisplay] = useState([]);
  const [main_modal, setMainModal] = useState(false);

  useEffect(() => {
    getMediaPlaylist();
  }, []);

  const getMediaPlaylist = async () => {
    const { token } = User.getCookieData();
    const media = await User.getPlaylist(bookingId, token);
    setPlaylistName(media[0]?.PlaylistName);
    const obj = {
      mediaplaylistid:
        itemsPanel1.value.booking_content[selectDateView].mediaplaylistid,
      bookingid: bookingId,
    };
    const playlistcontent = await User.getMediaPlaylistContent(obj, token);
    setPlaylistContent(playlistcontent);
  };

  const onClickPlay = (source) => {
    const duration = source.ContentProperties
      ? JSON.parse(source.ContentProperties).duration
      : null;
    if (duration) {
      source.ContentTypeName = "Video";
    } else {
      source.ContentTypeName = "Image";
    }
    setMediaDisplay(source);
    setModalPlayerOpen(!modalPlayerOpen);
    setMainModal(!main_modal);
  };

  const handleCloseViewAllocation = () => {
    setOpenViewMediaAllocation(!openViewMediaAllocation);
  };

  return (
    <>
      {!main_modal && (
        <Modal
          title={`Playlist : ${
            playlist_name ? playlist_name : "No Playlist ..."
          }`}
          onClose={handleCloseViewAllocation}
        >
          {playlist_content.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-3">
              {playlist_content.map((items, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 h-[80px] px-3 border border-gray-300 shadow-sm rounded-lg w-full md:w-[calc(50%-0.375rem)] xl:w-[calc(33.333%-0.5rem)]"
                >
                  <div className="shrink-0">
                    {items.ContentTypeName === "Video" ? (
                      <FiVideo size={30} className="text-[#6425FE]" />
                    ) : (
                      <FiImage size={30} className="text-[#6425FE]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="font-poppins font-bold text-[15px] truncate"
                      title={items.ContentName}
                    >
                      {items.ContentName ? items.ContentName : "....."}
                    </div>
                    <div className="font-poppins text-[#8A8A8A] text-[12px]">
                      File Size :{" "}
                      {items.ContentProperties
                        ? parseFloat(
                            JSON.parse(items.ContentProperties).size
                          ).toFixed(2)
                        : "....."}{" "}
                      MB
                    </div>
                    {items.duration ? (
                      <div className="font-poppins text-[#8A8A8A] text-[12px]">
                        Duration : {items.duration} sec
                      </div>
                    ) : null}
                  </div>
                  <RiPlayCircleLine
                    onClick={() => onClickPlay(items)}
                    size={26}
                    className="shrink-0 text-[#6425FE] hover:text-[#3b1694] cursor-pointer"
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No content in this playlist" className="min-h-[300px]" />
          )}
        </Modal>
      )}

      {modalPlayerOpen && (
        <Media_Player
          mediaDisplay={mediaDisplay}
          setModalPlayerOpen={setModalPlayerOpen}
          modalPlayerOpen={modalPlayerOpen}
          setMediaDisplay={setMediaDisplay}
          setMainModal={setMainModal}
          main_modal={main_modal}
        />
      )}
    </>
  );
};

export default View_Allocation;
