import React, { useState } from "react";
import {
  IoIosClose,
  IoIosCloseCircle,
  IoIosAdd,
  IoIosRemoveCircle,
  IoIosAddCircle,
} from "react-icons/io";
import ReactDOM from "react-dom";
import Modal, { Section } from "./Modal";
import { format } from "date-fns";
import Remove_From_Screen from "./Remove_From_Screen";
import DatePicker from "react-datepicker";
import Swal from "sweetalert2";
import User from "../libs/admin";

const Remove_Content = ({
  setShowRemoveContent,
  showRemoveContent,
  booking_date,
  allScreenData,
  media_rules_select,
  screen,
  bookingId,
  fact_allocation,
  setFactAllocation,
}) => {
  const [isRemoveFromScreen, setIsRemoveFromScreen] = useState(false);
  const [selectedData, setSelectedData] = useState([]);
  const [checkboxes, setCheckboxes] = useState({});
  const [selectAll, setSelectAll] = useState(false);
  const [selectedScreenItems, setSelectedScreenItems] = useState([]);
  const [screenRemoveContent, setScreenRemoveContent] = useState([]);
  const [screenSelect, setScreenSelect] = useState(null);
  const [datePickers, setDatePickers] = useState([]);
  const { token } = User.getCookieData();

  const handleToggleDropdownRemoveScreen = () => {
    setIsRemoveFromScreen(!isRemoveFromScreen);
  };

  const toggleAllCheckboxes = () => {
    const newCheckboxes = {};
    const newSelectAll = !selectAll;

    allScreenData.forEach((row) => {
      newCheckboxes[row.ScreenID] = newSelectAll;
    });

    setCheckboxes(newCheckboxes);
    setSelectAll(newSelectAll);

    const checkedRowIds = newSelectAll
      ? allScreenData.map((row) => row.ScreenID)
      : [];
    setSelectedScreenItems(checkedRowIds);
  };

  const toggleCheckboxAddScreen = (rowId) => {
    setCheckboxes((prevCheckboxes) => {
      const updatedCheckboxes = {
        ...prevCheckboxes,
        [rowId]: !prevCheckboxes[rowId],
      };

      const checkedRowIds = Object.keys(updatedCheckboxes).filter(
        (id) => updatedCheckboxes[id]
      );

      const intArray = checkedRowIds.map((str) => parseInt(str, 10));
      setSelectedScreenItems(intArray);

      return updatedCheckboxes;
    });
  };

  const handleDeleteScreenFromRemoveContent = (index, id) => {
    const newData = [...screenRemoveContent];
    newData.splice(index, 1);
    setScreenRemoveContent(newData);

    setCheckboxes((prevCheckboxes) => {
      const updatedCheckboxes = {
        ...prevCheckboxes,
        [id]: !prevCheckboxes[id],
      };

      return updatedCheckboxes;
    });
  };

  const handleAddDatePicker = () => {
    const booking_date_format = booking_date.map((timestamp) =>
      format(timestamp, "yyyy-MM-dd")
    );

    const todayed = new Date().toISOString().split("T")[0];
    const filteredDates = booking_date_format.filter((date) => date >= todayed);

    const today = new Date();
    today.setHours(7, 0, 0, 0); // Set the time to 07:00:00

    let setToDay;

    if (today > booking_date[1] || booking_date.length < 2) {
      setToDay = booking_date[0];
    } else {
      setToDay = today;
    }

    if (datePickers.length > 0) {
      const nextStartDate = new Date(
        datePickers[datePickers.length - 1].endDate
      );
      nextStartDate.setDate(nextStartDate.getDate() + 1);

      if (nextStartDate > new Date(booking_date[booking_date.length - 1])) {
        nextStartDate.setDate(nextStartDate.getDate() - 1);
        setDatePickers([
          ...datePickers,
          {
            startDate: nextStartDate,
            endDate: new Date(booking_date[booking_date.length - 1]),
            dateRange: booking_date_format,
          },
        ]);
      } else {
        setDatePickers([
          ...datePickers,
          {
            startDate: nextStartDate,
            endDate: new Date(booking_date[booking_date.length - 1]),
            dateRange: booking_date_format,
          },
        ]);
      }
    } else {
      setDatePickers([
        ...datePickers,
        {
          startDate: setToDay,
          endDate: new Date(booking_date[booking_date.length - 1]),
          dateRange: filteredDates,
        },
      ]);
    }
  };

  const handleStartDateChange = (index, date) => {
    const newDatePickers = [...datePickers];
    newDatePickers[index].startDate = date;
    setDatePickers(newDatePickers);
    generateDateRange(index);
  };

  const handleEndDateChange = (index, date) => {
    const newDatePickers = [...datePickers];
    newDatePickers[index].endDate = date;

    if (newDatePickers[index].endDate < newDatePickers[index].startDate) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "ไม่สามารถเลือกวันย้อนหลังได้",
      });
      return;
    } else {
      setDatePickers(newDatePickers);
      generateDateRange(index);
    }
  };

  const generateDateRange = (index) => {
    const startDate = new Date(datePickers[index].startDate);
    const endDate = new Date(datePickers[index].endDate);

    const newDateRange = [];
    for (
      let currentDate = startDate;
      currentDate <= endDate;
      currentDate.setDate(currentDate.getDate() + 1)
    ) {
      newDateRange.push(currentDate.toISOString().split("T")[0]);
    }

    // Replace the old dateRange with the new one
    datePickers[index].dateRange = newDateRange;
  };

  const handleRemoveDatePicker = (index) => {
    const newDatePickers = [...datePickers];
    newDatePickers.splice(index, 1);
    setDatePickers(newDatePickers);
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

  const handleRemoveContent = async () => {
    const date_range = handleDateRangeToString(datePickers);
    const screenIDs = screenRemoveContent.map((screen) => ({
      screenid: screen.ScreenID,
    }));
    const screenIdsString = screenIDs
      .map((screen) => screen.screenid)
      .join(",");
    if (screenIDs.length <= 0) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณาเลือกจอที่ต้องการ ...",
      });
      return;
    }
    if (!date_range) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณาเลือกช่วงเวลา ...",
      });
      return;
    }

    Swal.fire({
      text: `คุณต้องการลบข้อมูล Playlist ?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "ลบข้อมูล",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const obj = {
            bookingid: bookingId,
            dates: date_range,
            screenids: screenIdsString,
          };
          const data = await User.deleteBookingContent(obj, token);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: `Delete Playlist สำเร็จ!`,
              text: `Delete Playlist สำเร็จ!`,
            }).then(async (result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                setShowRemoveContent(!showRemoveContent);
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
        } catch (error) {}
      }
    });
  };

  const portalToBody = ({ children }) =>
    ReactDOM.createPortal(children, document.body);

  const dpCls =
    "p-2 rounded-lg border border-gray-300 shadow-sm w-full text-sm font-poppins";

  return (
    <>
      <Modal
        title="Deallocation"
        subtitle="Define when and where your advertisements will be displayed for maximum impact."
        onClose={() => setShowRemoveContent(!showRemoveContent)}
        footer={
          <button
            onClick={() => handleRemoveContent()}
            className="w-full sm:w-[260px] h-12 bg-primary hover:bg-primary-dark rounded-lg text-white font-poppins font-bold transition-colors"
          >
            Confirm
          </button>
        }
      >
        <div className="max-w-3xl mx-auto space-y-4">
          <Section title="Booking Period">
            <div className="font-poppins font-medium text-lg">
              {booking_date.length > 0 &&
                `${format(booking_date[0], "EEE dd MMM yyyy")} - ${format(
                  booking_date[booking_date.length - 1],
                  "EEE dd MMM yyyy"
                )}`}
            </div>
          </Section>

          <Section title="Remove from Screens">
            <div className="flex items-start gap-2 border border-[#D9D9D9] rounded-md shadow-sm p-2">
              <div className="flex flex-wrap gap-1 flex-1 min-w-0">
                {screenRemoveContent.map((screen, index) => (
                  <div
                    key={index}
                    className="border border-gray-300 rounded-sm bg-[#D9D9D9] flex items-center px-2 py-1 max-w-full"
                  >
                    <div
                      className="font-poppins text-xs font-bold truncate"
                      title={screen.ScreenName}
                    >
                      {screen.ScreenName}
                    </div>
                    <IoIosClose
                      size={20}
                      className="shrink-0 cursor-pointer text-[#6425FE]"
                      onClick={() =>
                        handleDeleteScreenFromRemoveContent(
                          index,
                          screen.ScreenID
                        )
                      }
                    />
                  </div>
                ))}
              </div>
              <div className="shrink-0 flex items-center gap-1">
                {screenRemoveContent.length > 1 && (
                  <IoIosCloseCircle
                    onClick={() => {
                      const filteredScreen = screen.filter(
                        (screen) => screen.ScreenID === screenSelect
                      );
                      const output = {
                        [screenSelect]: true,
                      };
                      setCheckboxes(output);
                      setScreenRemoveContent(filteredScreen);
                    }}
                    size={24}
                    className="cursor-pointer text-[#6425FE] hover:text-[#3b1694]"
                  />
                )}
                <IoIosAdd
                  size={24}
                  className="text-[#6425FE] hover:text-[#3b1694] cursor-pointer"
                  onClick={handleToggleDropdownRemoveScreen}
                />
              </div>
            </div>
          </Section>

          <Section title="Remove from Periods">
            <div
              className={`space-y-2 ${
                datePickers.length > 3 ? "max-h-[300px] overflow-y-auto pr-1" : ""
              }`}
            >
              {datePickers.map((items, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 border border-[#D9D9D9] rounded-md p-2"
                >
                  <div className="flex-1 min-w-0 font-poppins">
                    <DatePicker
                      selected={items.startDate}
                      selectsStart
                      startDate={new Date()}
                      endDate={items.endDate}
                      minDate={new Date()}
                      maxDate={booking_date[booking_date.length - 1]}
                      dateFormat="yyyy-MM-dd"
                      onChange={(date) => handleStartDateChange(index, date)}
                      popperContainer={portalToBody}
                      className={dpCls}
                    />
                  </div>
                  <div className="shrink-0">-</div>
                  <div className="flex-1 min-w-0 font-poppins">
                    <DatePicker
                      selected={items.endDate}
                      selectsEnd
                      startDate={new Date()}
                      endDate={items.endDate}
                      minDate={new Date()}
                      maxDate={booking_date[booking_date.length - 1]}
                      dateFormat="yyyy-MM-dd"
                      onChange={(date) => handleEndDateChange(index, date)}
                      popperContainer={portalToBody}
                      className={dpCls}
                    />
                  </div>
                  <IoIosRemoveCircle
                    size={24}
                    className="shrink-0 text-[#6425FE] hover:text-[#3b1694] cursor-pointer"
                    onClick={() => handleRemoveDatePicker(index)}
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border border-[#D9D9D9] rounded-md shadow-sm p-2">
              <div className="font-poppins text-[#AFAFAF]">Add Period</div>
              <IoIosAddCircle
                size={24}
                onClick={handleAddDatePicker}
                className="cursor-pointer text-[#6425FE] hover:text-[#3b1694]"
              />
            </div>
          </Section>

          <div className="font-poppins text-sm">
            <b>Note :</b> Modifications made will only affect the screens and
            periods within the booked timeframe.
          </div>
        </div>
      </Modal>

      {isRemoveFromScreen && (
        <Remove_From_Screen
          setSelectedData={setSelectedData}
          setCheckboxes={setCheckboxes}
          setIsRemoveFromScreen={setIsRemoveFromScreen}
          isRemoveFromScreen={isRemoveFromScreen}
          booking_date={booking_date}
          selectAll={selectAll}
          toggleAllCheckboxes={toggleAllCheckboxes}
          checkboxes={checkboxes}
          toggleCheckboxAddScreen={toggleCheckboxAddScreen}
          media_rules_select={media_rules_select}
          screen={screen}
          selectedScreenItems={selectedScreenItems}
          setScreenRemoveContent={setScreenRemoveContent}
        />
      )}
    </>
  );
};

export default Remove_Content;
