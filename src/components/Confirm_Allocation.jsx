import React, { useEffect, useState } from "react";
import Modal from "./Modal";
import { PiWarningCircleFill } from "react-icons/pi";
import User from "../libs/admin";
import Swal from "sweetalert2";
import { GridTable } from "../libs/allocation_screen_dub_grid";

const Confirm_Allocation = ({
  setIsOpenConfirmAllocation,
  isOpenConfirmAllocation,
  temp_playlist_name,
  setIsOpenCreateNewPlaylist,
  isOpenCreateNewPlaylist,
  screenUsePlaylist,
  bookingId,
  datePickers,
  screenAdsAllocation,
  media_playlist_id,
  setFactAllocation,
  fact_allocation,
  setOpenAdsAllocationModal,
  openAdsAllocationModal,
  setScreennAdsAllocation,
  setCheckboxes,
  setIsEdit,
  isEdit,
  isEvent,
  openTime,
  closeTime,
}) => {
  const [screen, setScreen] = useState([]);
  const { token } = User.getCookieData();

  useEffect(() => {
    // generateTextToScreen();
  }, []);

  const generateTextToScreen = () => {
    // Extract ScreenID values and join them with commas
    const outputString = screenUsePlaylist
      .map((screen) => screen.ScreenID)
      .join(",");

    // Split the outputString by commas and set it to the screen
    const outputArray = outputString.split(",");
    setScreen(outputArray);
  };

  const handleDateRangeToString = (datePickers) => {
    let date_range;
    if (datePickers.length > 0) {
      date_range = datePickers
        .reduce((acc, curr) => {
          curr.dateRange.forEach((date) => {
            if (!acc.includes(date)) {
              acc.push(date);
            }
          });
          return acc;
        }, [])
        .join(",");

      return date_range;
    }
  };

  const handleSaveReplace = async () => {
    const date_range = handleDateRangeToString(datePickers);
    const screenIDs = screenAdsAllocation.map((screen) => ({
      screenid: screen.ScreenID,
    }));

    const screenIdsString = screenIDs
      .map((screen) => screen.screenid)
      .join(",");

    let obj;

    if (isEvent) {
      obj = {
        bookingid: bookingId,
        dates: date_range,
        screenids: screenIdsString,
        mediaplaylistid: parseInt(media_playlist_id),
        starttime: openTime,
        endtime: closeTime,
      };
    } else {
      obj = {
        bookingid: bookingId,
        dates: date_range,
        screenids: screenIdsString,
        mediaplaylistid: parseInt(media_playlist_id),
      };
    }

    try {
      let data;
      if (isEvent) {
        data = await User.updateBookingContent(obj, token, true);
      } else {
        data = await User.updateBookingContent(obj, token, false);
      }

      if (data.code === 200) {
        Swal.fire({
          icon: "success",
          title: "Update Booking Content Success ...",
          text: "แก้ไข Booking Content สำเร็จ!",
        }).then(async (result) => {
          if (
            result.isConfirmed ||
            result.dismiss === Swal.DismissReason.backdrop
          ) {
            setCheckboxes({});
            setScreennAdsAllocation([]);
            setIsOpenConfirmAllocation(!isOpenConfirmAllocation);
            setOpenAdsAllocationModal(!openAdsAllocationModal);
            setFactAllocation(!fact_allocation);
          }
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด!",
          text: data.message,
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Modal
      level={2}
      title="Confirm Allocation"
      onClose={() => setIsOpenConfirmAllocation(!isOpenConfirmAllocation)}
    >
      <div className="flex flex-col items-center text-center py-2">
        <PiWarningCircleFill size={120} color="#2F3847" />
        <div className="mt-4 font-poppins text-lg sm:text-2xl font-bold max-w-4xl w-full">
          This playlist will replace the current content on{" "}
          <span className="text-[#6425FE] font-bold">
            {screenUsePlaylist.length} Screen
          </span>
          <div className="my-3 max-h-[300px] overflow-auto text-left rounded-xl border border-line">
            <GridTable screenUsePlaylist={screenUsePlaylist} />
          </div>
          during the selected periods. Please note that this applies exclusively
          to the dates within the booking period.
        </div>

        <div className="flex flex-col items-center gap-3 mt-6 w-full">
          <button
            onClick={() => {
              setIsOpenCreateNewPlaylist(!isOpenCreateNewPlaylist);
              setIsOpenConfirmAllocation(!isOpenConfirmAllocation);
              setIsEdit(!isEdit);
            }}
            className="bg-primary hover:bg-primary-dark w-full sm:w-[300px] h-12 rounded-lg text-white font-poppins font-bold transition-colors"
          >
            Create New Playlist
          </button>
          <button
            onClick={() => handleSaveReplace()}
            className="border-2 border-primary hover:bg-primary/5 w-full sm:w-[300px] h-12 rounded-lg text-primary font-poppins font-bold transition-colors px-3 truncate"
          >
            {`Replace to ${temp_playlist_name}`}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default Confirm_Allocation;
