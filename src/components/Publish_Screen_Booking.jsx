import React, { useState, useEffect } from "react";
import { IoIosSearch } from "react-icons/io";
import Modal from "./Modal";
import { TooltipComponent } from "@syncfusion/ej2-react-popups";
import Filter from "../components/Filter";
import User from "../libs/admin";
import Swal from "sweetalert2";

const Publish_Screen_Booking = ({
  setShowPublishScreen,
  showPublishScreen,
  bookingId,
  screen,
  bookingName = { bookingName },
  setLastestPublishDate,
  setLastestPublishName,
  bookingType,
}) => {
  const NavButton = ({ title, customFunc, icon, color, dotColor }) => (
    <TooltipComponent content={title} position="BottomCenter">
      <button
        type="button"
        onClick={() => customFunc()}
        style={{ color }}
        className="relative text-xl rounded-full p-3 hover:bg-light-gray"
      >
        <span
          style={{ background: dotColor }}
          className="absolute inline-flex rounded-full h-2 w-2 right-2 top-2"
        />
        {icon}
      </button>
    </TooltipComponent>
  );

  const { token } = User.getCookieData();
  const [filter_screen, setFilterScreen] = useState([]);
  const [checkboxPublishScreen, setCheckboxPublishScreen] = useState({});
  const [selectPublihsScreen, setSelectPublishScreen] = useState([]);
  const [selectAllPubishScreen, setSelectAllPublishScreen] = useState(false);

  const [screen_filter, setScreenFilter] = useState([]);

  useEffect(() => {
    filterByMediaRules();
  }, []);

  const filterByMediaRules = () => {
    setScreenFilter(screen);
  };

  const toggleAllCheckboxesPublishScreen = () => {
    const newCheckboxes = {};
    const newSelectAll = !selectAllPubishScreen;

    screen.forEach((row) => {
      newCheckboxes[row.ScreenID] = newSelectAll;
    });

    setCheckboxPublishScreen(newCheckboxes);
    setSelectAllPublishScreen(newSelectAll);

    const checkedRowIds = newSelectAll ? screen.map((row) => row.ScreenID) : [];
    setSelectPublishScreen(checkedRowIds);
  };

  const toggleCheckboxPublishScreen = (rowId) => {
    setCheckboxPublishScreen((prevCheckboxes) => {
      const updatedCheckboxes = {
        ...prevCheckboxes,
        [rowId]: !prevCheckboxes[rowId],
      };

      const checkedRowIds = Object.keys(updatedCheckboxes).filter(
        (id) => updatedCheckboxes[id]
      );

      const intArray = checkedRowIds.map((str) => parseInt(str, 10));
      setSelectPublishScreen(intArray);

      return updatedCheckboxes;
    });
  };

  const handlePublish = async () => {
    const screensToReturn = screen.filter((screen) =>
      selectPublihsScreen.includes(screen.ScreenID)
    );

    const screenIDs = screensToReturn.map((screen) => ({
      screenid: screen.ScreenID,
    }));
    const screenIdsString = screenIDs
      .map((screen) => screen.screenid)
      .join(",");

    const obj = {
      bookingid: bookingId,
      screenids: screenIdsString,
    };

    if (obj.screenids) {
      Swal.fire({
        text: `ยืนยันการ Publish ?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#219ad1",
        confirmButtonText: "ตกลง",
        cancelButtonText: "ยกเลิก",
        reverseButtons: true,
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            const data = await User.publishBookingcontent(obj, token);
            if (data.code === 200) {
              Swal.fire({
                icon: "success",
                title: "Publish Booking สำเร็จ!",
                text: `Publish Booking สำเร็จ!`,
              }).then(async (result) => {
                if (
                  result.isConfirmed ||
                  result.dismiss === Swal.DismissReason.backdrop
                ) {
                  try {
                    const data = await User.getBooking(
                      token,
                      1,
                      bookingName,
                      "",
                      bookingType
                    );
                    const latest = data?.booking?.find(
                      (b) => b.BookingID === bookingId
                    ) || data?.booking?.[0];
                    if (data?.code === 200 && latest) {
                      setLastestPublishName(latest.PublishBy);
                      setLastestPublishDate(latest.LastPublish);
                    }
                  } catch (e) {
                    console.error(e);
                  }

                  setShowPublishScreen(!showPublishScreen);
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
            console.error();
          }
        }
      });
    } else {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณาเลือกจอที่ต้องการ Publish ...",
      });
    }
  };

  const search = () => {
    alert("search");
  };

  return (
    <Modal
      title="Publish to Screens"
      subtitle={`${selectPublihsScreen?.length} out of ${screen?.length} Screens Selected`}
      onClose={() => setShowPublishScreen(!showPublishScreen)}
      footer={
        <button
          onClick={() => handlePublish()}
          className="w-full sm:w-[320px] h-12 bg-primary hover:bg-primary-dark text-white text-lg rounded-lg font-bold font-poppins transition-colors"
        >
          Publish to Selected Screens
        </button>
      }
    >
      {/* Search Box */}
      <div className="rounded-lg border border-gray-200">
        <div className="flex items-center">
          <NavButton
            customFunc={search}
            title="Search"
            color="grey"
            icon={<IoIosSearch />}
          />
          <input
            className="w-full h-[46px] rounded font-poppins outline-none"
            type="text"
            name="name"
            placeholder="Search..."
          />
        </div>
      </div>

      <Filter filter_screen={filter_screen} setFilterScreen={setFilterScreen} />

      <div className="mt-3 font-poppins text-sm text-muted">
        *Search result displays only screens available in your booking
      </div>

      <div className="mt-3 w-auto overflow-x-auto rounded-xl border border-line">
        <table className="min-w-[800px] w-full table-fixed">
          <colgroup>
            <col style={{ width: "7%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "26%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "30%" }} />
          </colgroup>
          <thead className="bg-surface">
            <tr>
              <th className="px-6 py-4 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">
                <label className="inline-flex items-center space-x-2">
                  <input
                    type="checkbox"
                    className="opacity-0 absolute h-5 w-5 cursor-pointer"
                    checked={selectAllPubishScreen}
                    onChange={toggleAllCheckboxesPublishScreen}
                  />
                  <span
                    className={`h-5 w-5 border-2 border-[#6425FE] rounded-sm cursor-pointer flex items-center justify-center ${
                      selectAllPubishScreen ? "bg-white" : ""
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-6 w-6 text-white ${
                        selectAllPubishScreen ? "opacity-100" : "opacity-0"
                      } transition-opacity duration-300 ease-in-out`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="#6425FE"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </span>
                </label>
              </th>
              <th className="px-3 py-4 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">Screen Name</th>
              <th className="px-3 py-4 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">Location</th>
              <th className="px-3 py-4 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">Media Rule</th>
              <th className="px-4 py-4 border-b border-gray-300 text-center leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">
                Tag
              </th>
            </tr>
          </thead>
          <tbody>
            {screen_filter.map((row) => (
              <tr key={row.ScreenID} className="h-[72px]">
                <td className="px-6 py-3 border-b border-gray-200">
                  <input
                    type="checkbox"
                    className="h-5 w-5 cursor-pointer"
                    checked={checkboxPublishScreen[row.ScreenID] || false}
                    onChange={() => toggleCheckboxPublishScreen(row.ScreenID)}
                  />
                </td>
                <td className="px-3 py-3 border-b border-gray-200">
                  <div className="flex items-center min-w-0">
                    <div
                      className="font-poppins text-lg font-bold truncate"
                      title={row.ScreenName}
                    >
                      {row.ScreenName}
                    </div>
                    <div
                      className={`shrink-0 w-1 h-1 rounded-full ml-2 ${
                        row.screen_status === 0 ? "bg-red-500" : "bg-[#00C32B]"
                      }`}
                    />
                  </div>
                </td>
                <td className="px-3 py-3 border-b border-gray-200">
                  <div
                    className="font-poppins text-sm text-[#59606C] font-bold truncate"
                    title={row.ScreenLocation}
                  >
                    {row.ScreenLocation || "No Data"}
                  </div>
                  <div className="font-poppins text-sm font-bold truncate">
                    {row.province || "No Data"}
                  </div>
                </td>
                <td className="px-3 py-3 border-b border-gray-200">
                  <div className="font-poppins font-bold">
                    {row?.ScreenRule[0]?.Width && row?.ScreenRule[0]?.Height
                      ? parseInt(row.ScreenRule[0].Width, 10) +
                        "x" +
                        parseInt(row.ScreenRule[0].Height, 10)
                      : "Not Set"}
                  </div>
                </td>
                <td className="px-3 py-3 border-b border-gray-200">
                  <div className="flex flex-wrap gap-1">
                    {row.ScreenTag.length > 0 ? (
                      row.ScreenTag.map((items, index) => (
                        <div
                          key={index}
                          className="border border-gray-300 rounded-lg px-2 py-0.5 font-poppins text-xs font-bold"
                        >
                          {items.TagName}
                        </div>
                      ))
                    ) : (
                      <div className="border border-gray-300 rounded-lg px-2 py-0.5 font-poppins text-xs font-bold">
                        No Tag
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
};

export default Publish_Screen_Booking;
