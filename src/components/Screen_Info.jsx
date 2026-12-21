import React, { useState, useEffect } from "react";
import { IoIosPlayCircle } from "react-icons/io";
import { MdDragHandle } from "react-icons/md";
import { format } from "date-fns";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import empty_img from "../assets/img/empty_location.png";
import User from "../libs/admin";
import { IoIosArrowDown } from "react-icons/io";
import Swal from "sweetalert2";
import firebase_func from "../libs/firebase_func";
import Media_Player from "../components/Media_Info_Player";
import Modal, { Section } from "./Modal";

const health = [
  80, 80, 80, 80, 80, 80, 80, 80, 40, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80,
  80, 40, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 40, 80,
  80, 80, 80, 80, 80, 40, 80, 40, 80, 80,
];

const month_data = [
  {
    name: "January",
    value: 1,
  },
  {
    name: "February",
    value: 2,
  },
  {
    name: "March",
    value: 3,
  },
  {
    name: "April",
    value: 4,
  },
  {
    name: "May",
    value: 5,
  },
  {
    name: "June",
    value: 6,
  },
  {
    name: "July",
    value: 7,
  },
  {
    name: "August",
    value: 8,
  },
  {
    name: "September",
    value: 9,
  },
  {
    name: "October",
    value: 10,
  },
  {
    name: "November",
    value: 11,
  },
  {
    name: "December",
    value: 12,
  },
];

const year_data = [
  {
    name: "2024",
    value: 2024,
  },
  {
    name: "2025",
    value: 2025,
  },
  {
    name: "2026",
    value: 2026,
  },
  {
    name: "2027",
    value: 2027,
  },
  {
    name: "2028",
    value: 2028,
  },
];

const Screen_Info = ({
  setOpenInfoScreenModal,
  selectInfoScreen,
  from,
  page_permission,
  type,
}) => {
  const { token } = User.getCookieData();
  const [openMediaScheduleModal, setOpenMediaScheduleModal] = useState(false);
  const [selectMediaScreen, setSelectMediaScreen] = useState();
  const [hideOldModal, setHideOldModal] = useState(true);

  const [screen_resolution, setScreenResolution] = useState([]);
  const [screen_physical_size, setScreenPhysicalSize] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [schedule, setSchedule] = useState([]);

  const [mediaSchedule, setMediaSchedule] = useState([]);
  const [mediaScheduleData, setMediaScheduleDate] = useState(null);
  const [screenStatus, setScreenStatus] = useState(false);

  const [width, setWidth] = useState(window.innerWidth);

  const [modalPlayerOpen, setModalPlayerOpen] = useState(false);
  const [mediaSource, setMediaSource] = useState([]);
  const [mediaDisplay, setMediaDisplay] = useState([]);
  const [city, setCity] = useState([]);

  useEffect(() => {
    getScreenData();
    getSchulde();
    getCityData();
  }, []);

  useEffect(() => {
    getSchulde();
    getScreenStatus();
  }, [month]);

  useEffect(() => {
    getSchulde();
    getScreenStatus();
  }, [year]);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const getScreenData = async () => {
    const screens_option = await User.getScreensOptions(token);
    setScreenResolution(screens_option.screenresolution);
    setScreenPhysicalSize(screens_option.screenphysicalsize);
  };

  const getSchulde = async () => {
    const { ScreenID } = selectInfoScreen;
    const obj = {
      screenid: ScreenID,
      selectmonth: month,
      selectyear: year,
    };
    try {
      const { screenschedule } = await User.getScreenSchulde(obj, token);
      setSchedule(screenschedule);
    } catch (error) {
      console.error(error);
    }
  };

  const getCityData = async () => {
    try {
      const {
        configuration: { cities },
      } = await User.getConfiguration(token);
      setCity(cities);
    } catch (error) {
      console.error("Error fetching city name:", error);
    }
  };

  const getScreenStatus = async () => {
    const screen_status = await firebase_func.getStatusScreen(selectInfoScreen);
    setScreenStatus(screen_status);
  };

  const handleSelectMedia = async (items) => {
    const obj = {
      screenid: selectInfoScreen.ScreenID,
      bookingdate: items.BookingDate,
    };

    try {
      const { screenmedia } = await User.getScreenmedia(obj, token);
      setMediaSchedule(screenmedia);
      getMediaContent(screenmedia);
      setHideOldModal(!hideOldModal);
      setMediaScheduleDate(items);
      setOpenMediaScheduleModal(!openMediaScheduleModal);
    } catch (error) {
      console.error(error);
    }
  };

  const getMediaContent = async (screenmedia) => {
    const mediaIDs = screenmedia.map((item) => item.MediaID).join(",");
    const obj = {
      mediaids: mediaIDs,
    };

    const data = await User.getMedia(obj, token);
    setMediaSource(data);
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const handleOnDragEnd = (result) => {
    if (!result.destination) return; // dropped outside the list
    const items = Array.from(mediaSchedule);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setMediaSchedule(items);
  };

  const findScreenResolutionID = (id) => {
    const resolution = screen_resolution.find(
      (item) => item.ScreenResolutionID === id
    );
    return resolution
      ? `W ${resolution.Resolution.split("x")[0]} x H ${
          resolution.Resolution.split("x")[1]
        }`
      : "No Resolution";
  };

  const findPhysicalSizeID = (id) => {
    const resolution = screen_physical_size.find(
      (item) => item.ScreenPhySizeID === id
    );
    return resolution ? resolution.PhysicalSize : "No Physical Size";
  };

  const handleSaveNewOrderMedia = async () => {
    Swal.fire({
      text: `คุณต้องเรียงลำดับ Playlist ของ : ${selectInfoScreen.ScreenName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#219ad1",
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { ScreenID } = selectInfoScreen;
        const { BookingDate } = mediaScheduleData;
        const mediaIDs = mediaSchedule.map((item) => item.MediaID).join(",");
        const obj = {
          screenid: ScreenID,
          bookingdate: BookingDate,
          mediaids: mediaIDs,
        };

        try {
          const data = await User.updateScreenmediaordering(obj, token);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "Update Screen Ordering Success ...",
              text: "แก้ไข Screen Ordering สำเร็จ!",
            }).then(async (result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
              }
            });
          } else {
            Swal.fire({
              icon: "error",
              title: "เกิดข้อผิดพลาด!",
              text: "เกิดข้อผิดพลาด",
            });
          }
        } catch (error) {
          console.error(error);
        }
      }
    });
  };

  const onClickPlay = async (media_item) => {
    const mediaitem = mediaSource.find(
      (item) => item.MediaID === media_item.MediaID
    );

    const duration = JSON.parse(mediaitem.ContentProperties).duration;
    if (duration) {
      mediaitem.ContentTypeName = "Video";
    } else {
      mediaitem.ContentTypeName = "Image";
    }
    setMediaDisplay(mediaitem);
    setModalPlayerOpen(!modalPlayerOpen);
    setOpenMediaScheduleModal(!openMediaScheduleModal);
  };

  const convertIdToCityName = (city_id) => {
    const cityName = city.find((city) => city.CityID === city_id)?.NameEN;
    return <>{cityName}</>;
  };

  const isTodayOrFuture = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to midnight for accurate comparison

    const inputDate = new Date(date);
    inputDate.setHours(0, 0, 0, 0); // Reset time to midnight

    return inputDate >= today;
  };

  // const toggleYearSelect = () => {
  //   setIsYearOpen((prevIsOpen) => !prevIsOpen);
  // };

  const selectCls =
    "block appearance-none w-full h-10 bg-white text-sm border border-gray-300 rounded-lg pl-3 pr-8 font-poppins text-ink shadow-sm cursor-pointer hover:border-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition";

  const StatusDot = () => (
    <div className="flex items-center gap-2">
      <div
        className={`w-2 h-2 rounded-full ${
          screenStatus === 1 ? "bg-[#00C32B]" : "bg-red-500"
        }`}
      />
      <div className="font-poppins text-base text-ink">
        {screenStatus === 1 ? "Online" : "Offline"}
      </div>
    </div>
  );

  const InfoTile = ({ label, children }) => (
    <div className="border border-line rounded-lg px-3 py-2 min-h-[56px] flex flex-col justify-center">
      <div className="font-poppins text-xs text-muted">{label}</div>
      <div className="font-poppins font-semibold text-ink break-words">
        {children}
      </div>
    </div>
  );

  const openTime = `${selectInfoScreen.ScreenOpenTime?.split(":")
    .slice(0, 2)
    .join(":")} - ${selectInfoScreen.ScreenCloseTime?.split(":")
    .slice(0, 2)
    .join(":")}`;

  const mediaRuleText = selectInfoScreen.ScreenRule?.[0]?.MediaRuleName
    ? `W ${parseInt(
        selectInfoScreen.ScreenRule[0].MediaRuleName.split("x")[0]
      )} x H ${parseInt(
        selectInfoScreen.ScreenRule[0].MediaRuleName.split("x")[1]
      )}`
    : "Not Set";

  const slotColor = (d) =>
    d.MaxSlot - d.TotalUseSlot === 0
      ? "bg-[#5C5C5C]"
      : d.MaxSlot - d.TotalUseSlot === d.MaxSlot
      ? "bg-[#018C41] opacity-40"
      : "bg-[#018C41]";

  const isListEditable =
    from === "list" &&
    mediaScheduleData &&
    isTodayOrFuture(new Date(mediaScheduleData.BookingDate));

  return (
    <>
      {hideOldModal && (
        <Modal
          title={selectInfoScreen.ScreenName}
          subtitle={selectInfoScreen.ScreenLocation}
          onClose={() => setOpenInfoScreenModal(false)}
        >
          <div
            className={`grid gap-4 lg:gap-6 ${
              type !== "static" ? "lg:grid-cols-2" : ""
            }`}
          >
            <Section title="Screen Information">
              <StatusDot />
              <div className="flex flex-wrap items-center gap-2">
                <div className="px-3 py-1 rounded-lg bg-primary text-white font-poppins text-sm">
                  Tag
                </div>
                {selectInfoScreen.ScreenTag?.length > 0 ? (
                  selectInfoScreen.ScreenTag.map((items, index) => (
                    <div
                      key={index}
                      className="px-3 py-1 rounded-lg border border-line font-poppins text-sm"
                    >
                      {items.TagName}
                    </div>
                  ))
                ) : (
                  <div className="font-poppins text-sm text-muted">No Tag</div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {["placeImage", "latImage"].map((alt) => (
                  <div
                    key={alt}
                    className="flex justify-center items-center bg-surface rounded-lg p-2"
                  >
                    <img
                      src={selectInfoScreen.ScreenPhoto || empty_img}
                      className="object-contain w-full max-w-[290px] aspect-square"
                      alt={alt}
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoTile label="City">
                  {convertIdToCityName(selectInfoScreen.ScreenCity)}
                </InfoTile>
                <InfoTile label="Location">
                  {selectInfoScreen.ScreenLocation}
                </InfoTile>
                <InfoTile label="Open Time">{openTime}</InfoTile>
                <InfoTile label="Media Rule">{mediaRuleText}</InfoTile>
                <InfoTile label="Ads Capacity">
                  {selectInfoScreen.ScreenRule?.[0]?.AdsCapacity
                    ? selectInfoScreen.ScreenRule[0].AdsCapacity
                    : "No Adscapacity"}
                </InfoTile>
              </div>
            </Section>

            {type !== "static" && (
              <Section title="Schedule" className="min-w-0">
                <div className="flex gap-2">
                  <div className="relative w-36">
                    <select
                      name="month"
                      id="month"
                      aria-label="Month"
                      className={selectCls}
                      onChange={(e) => setMonth(e.target.value)}
                      value={month}
                    >
                      <option value="" disabled hidden>
                        Month
                      </option>
                      {month_data.map((items) => (
                        <option key={items.value} value={items.value}>
                          {items.name}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                      <IoIosArrowDown size={16} className="text-primary" />
                    </div>
                  </div>
                  <div className="relative w-28">
                    <select
                      name="year"
                      id="year"
                      aria-label="Year"
                      className={selectCls}
                      onChange={(e) => setYear(e.target.value)}
                      value={year}
                    >
                      <option value="" disabled hidden>
                        Year
                      </option>
                      {year_data.map((items) => (
                        <option key={items.value} value={items.value}>
                          {items.name}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                      <IoIosArrowDown size={16} className="text-primary" />
                    </div>
                  </div>
                </div>

                {schedule.length > 0 ? (
                  <div className="overflow-x-auto custom-scrollbar pb-3">
                    <div className="flex gap-2 w-max">
                      {schedule.map((items, index) => (
                        <div
                          key={index}
                          className="flex flex-col gap-2 w-[60px]"
                        >
                          <div className="border border-line rounded-md h-[60px] flex flex-col items-center justify-center">
                            <div className="font-poppins font-bold text-[11px]">
                              {format(items.BookingDate, "EEE")}
                            </div>
                            <div className="font-poppins font-bold text-[26px] leading-none">
                              {format(items.BookingDate, "dd")}
                            </div>
                            <div className="font-poppins font-bold text-[9px]">
                              {format(items.BookingDate, "MMM yyyy")}
                            </div>
                          </div>
                          <div
                            onClick={() => handleSelectMedia(items)}
                            className={`${slotColor(
                              items
                            )} h-[60px] flex justify-center items-center cursor-pointer rounded-md`}
                          >
                            <div className="font-poppins text-white text-lg">
                              {items.TotalUseSlot}/{items.MaxSlot}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 font-poppins text-xl text-gray-300">
                    --- No Schedule ---
                  </div>
                )}

                <div className="border-t border-line pt-4 text-center font-poppins text-sm font-bold">
                  Screen Description : {selectInfoScreen.ScreenDesc}
                </div>
              </Section>
            )}
          </div>
        </Modal>
      )}

      {openMediaScheduleModal && (
        <Modal
          title="Media Schedule"
          subtitle="Drag media up and down to sort playback ordering"
          onClose={() => {
            setHideOldModal(!hideOldModal);
            setOpenMediaScheduleModal(!openMediaScheduleModal);
          }}
          footer={
            from === "list" && isListEditable && page_permission?.update ? (
              <button
                type="button"
                onClick={() => handleSaveNewOrderMedia()}
                className="w-full sm:w-[255px] h-11 bg-primary hover:bg-primary-dark text-white rounded-lg font-poppins transition-colors"
              >
                Save
              </button>
            ) : null
          }
        >
          <div className="grid gap-4 lg:gap-6 lg:grid-cols-4">
            <Section className="lg:col-span-1 h-fit">
              <div>
                <div className="text-2xl font-semibold font-poppins text-ink break-words">
                  {selectInfoScreen.ScreenName}
                </div>
                <div className="text-base font-poppins text-muted">
                  {selectInfoScreen.ScreenLocation}
                </div>
              </div>
              <StatusDot />
              <div className="flex lg:flex-col gap-3 justify-center items-center">
                <div className="border border-line rounded-md w-[130px] h-[130px] flex flex-col items-center justify-center">
                  <div className="font-poppins font-bold text-[17px]">
                    {format(mediaScheduleData.BookingDate, "EEE")}
                  </div>
                  <div className="font-poppins font-bold text-[46px] leading-none">
                    {format(mediaScheduleData.BookingDate, "dd")}
                  </div>
                  <div className="font-poppins font-bold text-[17px]">
                    {format(mediaScheduleData.BookingDate, "MMM yyyy")}
                  </div>
                </div>
                <div
                  className={`${slotColor(
                    mediaScheduleData
                  )} rounded-md w-[130px] h-[130px] flex justify-center items-center`}
                >
                  <div className="font-poppins text-white text-[32px]">
                    {mediaScheduleData.TotalUseSlot}/{mediaScheduleData.MaxSlot}
                  </div>
                </div>
              </div>
            </Section>

            <div className="lg:col-span-3 min-w-0 overflow-x-auto">
              <div className="min-w-[560px]">
                <div className="grid grid-cols-12 gap-2 px-2 pb-2 border-b border-line text-[#59606C] font-poppins text-sm">
                  <div className="col-span-1">No</div>
                  <div className="col-span-4">Media Name</div>
                  <div className="col-span-2">Customer</div>
                  <div className="col-span-2">Duration</div>
                  {from === "list" && (
                    <div className="col-span-1 text-center">Action</div>
                  )}
                  <div
                    className={`text-center ${
                      from === "list" ? "col-span-2" : "col-span-3"
                    }`}
                  >
                    View Media
                  </div>
                </div>

                <DragDropContext onDragEnd={handleOnDragEnd}>
                  <Droppable droppableId="mediaSchedule">
                    {(provided) => (
                      <div {...provided.droppableProps} ref={provided.innerRef}>
                        {mediaSchedule.map((items, index) => (
                          <Draggable
                            key={items.MediaID.toString()}
                            draggableId={items.MediaID.toString()}
                            index={index}
                            isDragDisabled={!isListEditable}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`grid grid-cols-12 gap-2 items-center px-2 py-3 border-b border-line bg-white ${
                                  snapshot.isDragging ? "shadow-lg rounded" : ""
                                }`}
                              >
                                <div className="col-span-1 font-poppins font-semibold text-sm lg:text-base">
                                  {index + 1}
                                </div>
                                <div className="col-span-4 font-poppins font-semibold text-sm lg:text-base break-words">
                                  {items.ContentName}
                                </div>
                                <div className="col-span-2 font-poppins font-semibold text-sm lg:text-base break-words">
                                  {items.AdvertiserName}
                                </div>
                                <div className="col-span-2 font-poppins font-semibold text-sm lg:text-base">
                                  {formatTime(items.Duration)}
                                </div>
                                {from === "list" && (
                                  <div className="col-span-1 flex justify-center">
                                    <MdDragHandle size={28} color={"#6425FE"} />
                                  </div>
                                )}
                                <div
                                  className={`flex justify-center ${
                                    from === "list" ? "col-span-2" : "col-span-3"
                                  }`}
                                >
                                  <IoIosPlayCircle
                                    onClick={() => onClickPlay(items)}
                                    size={28}
                                    color={"#6425FE"}
                                    className="cursor-pointer"
                                  />
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {modalPlayerOpen && (
        <Media_Player
          mediaDisplay={mediaDisplay}
          setModalPlayerOpen={setModalPlayerOpen}
          modalPlayerOpen={modalPlayerOpen}
          setMediaDisplay={setMediaDisplay}
          setOpenMediaScheduleModal={setOpenMediaScheduleModal}
          openMediaScheduleModal={openMediaScheduleModal}
        />
      )}
    </>
  );
};

export default Screen_Info;
