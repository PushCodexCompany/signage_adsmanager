import React, { useState } from "react";
import Modal from "./Modal";
import { PiWarningCircleFill } from "react-icons/pi";
import Swal from "sweetalert2";

const Create_New_Playlist_Allocation = ({
  setIsOpenCreateNewPlaylist,
  isOpenCreateNewPlaylist,
  setIsOpenConfirmAllocation,
  isOpenConfirmAllocation,
  setPlaylistName,
  setCheckCreateMediaPlaylist,
  setTempPlaylistName,
}) => {
  const [new_playlist, setNewPlaylistName] = useState(null);
  const goBack = () => {
    setIsOpenCreateNewPlaylist(!isOpenCreateNewPlaylist);
    setIsOpenConfirmAllocation(!isOpenConfirmAllocation);
  };

  return (
    <Modal level={2} title="Create New Playlist" onClose={goBack}>
      <div className="flex flex-col items-center text-center py-2">
        <PiWarningCircleFill size={120} color="#2F3847" />
        <div className="mt-4 w-full flex justify-center">
          <input
            placeholder={"Playlist Name"}
            onChange={(e) => {
              setTempPlaylistName(e.target.value);
              setNewPlaylistName(e.target.value);
              setPlaylistName(e.target.value);
            }}
            className="pl-3 border border-gray-300 h-12 w-full max-w-[370px] font-poppins rounded-md outline-none focus:border-primary"
          />
        </div>
        <div className="mt-4 font-poppins text-base sm:text-xl max-w-2xl">
          <b>Note:</b> Modifications made will only affect the screens and
          periods within the booked timeframe.
        </div>

        <div className="flex flex-col items-center gap-3 mt-6 w-full">
          <button
            onClick={() => {
              if (new_playlist) {
                setCheckCreateMediaPlaylist(true);
                setIsOpenCreateNewPlaylist(false);
                setIsOpenConfirmAllocation(false);
              } else {
                Swal.fire({
                  icon: "error",
                  title: "เกิดข้อผิดพลาด!",
                  text: "กรุณากรอกชื่อ Playlist ใหม่ ....",
                });
              }
            }}
            className="bg-primary hover:bg-primary-dark w-full sm:w-[300px] h-12 rounded-lg text-white font-poppins font-bold transition-colors"
          >
            OK
          </button>
          <button
            onClick={goBack}
            className="border-2 border-primary hover:bg-primary/5 w-full sm:w-[300px] h-12 rounded-lg text-primary font-poppins font-bold transition-colors"
          >
            Back
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default Create_New_Playlist_Allocation;
