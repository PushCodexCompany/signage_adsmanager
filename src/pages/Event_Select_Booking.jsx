import React, { useState, useEffect } from "react";
import { Header, Navbar } from "../components";
import { useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import User from "../libs/admin";
import { RiEditLine } from "react-icons/ri";
import { PiMonitor } from "react-icons/pi";
import {
  IoIosInformationCircleOutline,
  IoIosCalendar,
  IoIosPlayCircle,
  IoMdEye,
} from "react-icons/io";
import { MdOutlineModeEditOutline } from "react-icons/md";

import Publish_Screen_Booking from "../components/Publish_Screen_Booking";
import Ads_Allocation_Booking from "../components/Ads_Allocation_Booking";
import Booking_Upload_Media from "../components/Booking_Upload_Media";
import Media_Player from "../components/Media_Player";

import Screen_Info from "../components/Screen_Info";
import { format } from "date-fns";
import View_Allocation from "../components/View_Allocation";
import Permission from "../libs/permission";
import Remove_Content from "../components/Remove_Content";

const Event_Select_Booking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = User.getCookieData();
  const [bookingName, setBookingName] = useState();
  const [bookingId, setBookingId] = useState();
  const [advertiserId, setAdvertiserId] = useState();
  const [merchandise, setMerchandise] = useState([]);
  const [allScreenData, setAllScreenData] = useState([]);
  const [screen, setScreen] = useState([]);
  const [booking_date, setBookingDate] = useState([]);
  const [booking_slot, setBookingSlot] = useState([]);
  const [booking_col, setBookingCol] = useState();
  const [booking_status, setBookingStatus] = useState();

  const [isEvent, setIsEvent] = useState(false);
  const [showPublishScreen, setShowPublishScreen] = useState(false);
  const [showRemoveContent, setShowRemoveContent] = useState(false);

  const [itemsPanel1, setItemsPanel1] = useState([]);
  const [screen_select, setScreenSelect] = useState({
    screen: null,
    value: {},
  });

  const [media_rules_select, setMediaRulesSelect] = useState({});
  const [media_rules_select_id, setMediaRulesSelectId] = useState();

  const [selectInfoScreen, setSelectInfoScren] = useState([]);
  const [screenAdsAllocation, setScreennAdsAllocation] = useState([]);

  const [datePickers, setDatePickers] = useState([]);
  const [media_list, setMediaList] = useState([]);
  const [itemsPanel2, setItemsPanel2] = useState([]);
  const [mediaAdsAllocationTab, setMediaAdsAllocationTab] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [modalPlayerOpen, setModalPlayerOpen] = useState(false);
  const [mediaDisplay, setMediaDisplay] = useState([]);
  const [checkboxes, setCheckboxes] = useState({});

  const [screenSelectFromEdit, setScreenSelectFromEdit] = useState(null);
  const [fact_allocation, setFactAllocation] = useState(false);

  const [openInfoScreenModal, setOpenInfoScreenModal] = useState(false);
  const [openAdsAllocationModal, setOpenAdsAllocationModal] = useState(false);
  const [openModalUploadNewMedia, setOpenModalUploadMedia] = useState(false);
  const [openViewMediaAllocation, setOpenViewMediaAllocation] = useState(false);
  const [media_allocation_upload_index, setMediaAllocatonUploadIndex] =
    useState(null);

  const [filter_screen, setFilterScreen] = useState([]);

  const [page_permission, setPagePermission] = useState([]);

  const [lastest_publish_date, setLastestPublishDate] = useState(null);
  const [lastest_publish_name, setLastestPublishName] = useState(null);

  const [selectDateView, setSelectDateView] = useState(null);
  const [fact_panel1, setFactPanel1] = useState([]);

  useEffect(() => {
    getBookingData();
    getMediaItemsData();
  }, [fact_allocation]);

  useEffect(() => {
    getPermission();
  }, []);

  const getBookingData = async () => {
    // Show loading modal
    Swal.fire({
      title: "กำลังสร้างตาราง...",
      text: "โปรดรอสักครู่",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const {
        AdvertiserID,
        AdvertiserLogo,
        AdvertiserName,
        BookingName,
        SlotPerDay,
        BookingID,
        LastPublish,
        PublishBy,
        BookingStatus,
      } = location.state.data;

      setBookingName(BookingName);
      setBookingId(BookingID);
      setAdvertiserId(AdvertiserID);
      setMerchandise({
        AdvertiserLogo,
        AdvertiserName,
        AccountCode: await findAccountCode(AdvertiserName),
      });
      setBookingSlot(SlotPerDay);
      setLastestPublishDate(LastPublish);
      setLastestPublishName(PublishBy);

      // Get Booking Content
      const booking_content = await User.getBookingContent(BookingID, token);
      calculateSize(booking_content);
      setBookingStatus(BookingStatus);

      // Get Screen Data
      const uniqueScreenIDs = [
        ...new Set(booking_content.map((item) => item.ScreenID)),
      ];
      const output = uniqueScreenIDs.map((screenID) => ({
        ScreenID: screenID,
      }));

      let all_screen;
      if (location.state.screen_data) {
        all_screen = location.state.screen_data;
      } else {
        all_screen = await User.getScreens(token);
      }
      setAllScreenData(all_screen);

      const filteredOutput = all_screen?.filter((screen) =>
        output.some((item) => parseInt(item.ScreenID) === screen.ScreenID)
      );

      const filteredOutputWithBooking = filteredOutput?.map((screen) => {
        const booking = booking_content?.filter(
          (booking) => parseInt(booking.ScreenID) === screen.ScreenID
        );
        return {
          ...screen,
          booking_content: booking,
        };
      });
      setScreen(filteredOutputWithBooking);

      // Get Booking Date
      const booking_data = await User.getBookingById(BookingID, token);
      const booking_date = [
        ...new Set(booking_data.map((items) => +new Date(items.BookingDate))),
      ];
      setBookingDate(booking_date.map((timestamp) => new Date(timestamp)));

      // Close loading modal
      Swal.close();
    } catch (error) {
      console.error("Error fetching booking data:", error);
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "ไม่สามารถโหลดข้อมูลได้",
      });
    }
  };

  const getMediaItemsData = async () => {
    const { BookingID } = location.state.data;
    const media_item = await User.getMediaPlaylist(BookingID, token);
    setItemsPanel2(media_item);
    setMediaList(media_item);
  };

  const getPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);

    if (!permissions.digiBookContMgt.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/dashboard");
      return;
    }

    setPagePermission(permissions?.digiBookContMgt);
  };

  const calculateSize = (screen) => {
    let maxLength = 0;
    screen.forEach((screen) => {
      const bookingLength = screen.DisplaySlot;
      if (bookingLength > maxLength) {
        maxLength = bookingLength;
      }
    });
    const col_booking = Math.ceil(maxLength / 5);
    setBookingCol(col_booking);
  };

  const findAccountCode = async (merchandise_name) => {
    const advertiser = await User.getMerchandiseList(token);
    const foundEntry = advertiser.find(
      (entry) => entry.AdvertiserName === merchandise_name
    );
    if (advertiser.length > 0) {
      if (foundEntry) {
        return foundEntry.AccountCode;
      } else {
        return "No Data";
      }
    }
  };

  const EditableText = ({ initialValue }) => {
    const [editing, setEditing] = useState(false);
    const [value, setValue] = useState(initialValue);

    const handleClick = () => {
      setEditing(true);
    };

    const handleChange = (e) => {
      setValue(e.target.value);
    };

    const handleKeyPress = async (e) => {
      if (e.key === "Enter") {
        Swal.fire({
          text: `คุณต้องการเปลี่ยนชื่อ Booking ${bookingName} เป็น ${value} ?`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#3dabeb",
          confirmButtonText: "ยืนยัน",
          cancelButtonText: "ยกเลิก",
          reverseButtons: true,
        }).then(async (result) => {
          if (result.isConfirmed) {
            const obj = {
              bookingid: bookingId,
              bookingname: value,
            };
            if (bookingName !== value) {
              try {
                const data = await User.updateBookingName(obj, token);

                if (data.code === 200) {
                  Swal.fire({
                    icon: "success",
                    title: "แก้ไขชื่อ Booking name สำเร็จ!",
                    text: `แก้ไขชื่อ Booking name สำเร็จ!`,
                  }).then((result) => {
                    if (
                      result.isConfirmed ||
                      result.dismiss === Swal.DismissReason.backdrop
                    ) {
                      setEditing(false);
                      setBookingName(value);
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
                console.log("error", error);
              }
            } else {
              setEditing(false);
            }
          }
        });

        const result = await Swal.fire({
          title: `คุณต้องการเปลี่ยน Event Booking name ?`,
          showCancelButton: true,
          confirmButtonColor: "#d33",
          confirmButtonText: "ลบข้อมูล",
          cancelButtonText: "ยกเลิก",
          reverseButtons: true,
        });

        if (result.isConfirmed) {
        }
      }
    };

    const handleBlur = async () => {
      Swal.fire({
        text: `คุณต้องการเปลี่ยนชื่อ Booking ${bookingName} เป็น ${value} ?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3dabeb",
        confirmButtonText: "ยืนยัน",
        cancelButtonText: "ยกเลิก",
        reverseButtons: true,
      }).then(async (result) => {
        if (result.isConfirmed) {
          const obj = {
            bookingid: bookingId,
            bookingname: value,
          };
          if (bookingName !== value) {
            try {
              const data = await User.updateBookingName(obj, token);

              if (data.code === 200) {
                Swal.fire({
                  icon: "success",
                  title: "แก้ไขชื่อ Booking name สำเร็จ!",
                  text: `แก้ไขชื่อ Booking name สำเร็จ!`,
                }).then((result) => {
                  if (
                    result.isConfirmed ||
                    result.dismiss === Swal.DismissReason.backdrop
                  ) {
                    setEditing(false);
                    setBookingName(value);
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
              console.log("error", error);
            }
          } else {
            setEditing(false);
          }
        }
      });
    };

    return (
      <div className="flex items-center w-full min-w-0">
        <div className="flex-1 min-w-0">
          {editing ? (
            <input
              type="text"
              value={value}
              onChange={handleChange}
              onKeyPress={handleKeyPress}
              onBlur={handleBlur}
              autoFocus
              className="font-poppins font-semibold text-xl sm:text-2xl w-full pl-2 rounded-lg outline-none"
            />
          ) : (
            <div
              className="font-poppins font-semibold text-xl sm:text-2xl w-full pl-2 rounded-lg truncate"
              title={value}
            >
              {value}
            </div>
          )}
        </div>
        <RiEditLine
          className="shrink-0 text-[26px] text-[#6425FE] hover:text-[#3b1694] mx-2 cursor-pointer"
          onClick={handleClick}
        />
      </div>
    );
  };

  const handleScreenInfo = (screen_id) => {
    const screen = allScreenData.find((a) => a.ScreenID === screen_id);
    setSelectInfoScren(screen);
    setOpenInfoScreenModal(!openInfoScreenModal);
  };

  const renderMediaListBox = (items) => {
    const nullFreeList = items.medias?.filter((it) => it.ContentID !== null);
    const mediaSize = nullFreeList.length;

    const emptySlots = [];

    for (var i = mediaSize; i < items.DisplaySlot; i++) {
      emptySlots.push({
        ContentID: null,
        ContentName: null,
        ContentTypeName: null,
        ContentProperties: null,
        slot_size: 1,
        slot_num: i + 1,
      });
    }

    const processedMediaList = [...nullFreeList, ...emptySlots];
    return (
      <>
        {processedMediaList.length > 0 &&
          processedMediaList.map((item, index2) => (
            <div key={index2} className="w-[20%] p-1 relative group">
              <div
                className={`w-[36px] h-[36px] ${
                  item.MediaID
                    ? "bg-white border border-[#D9D9D9]"
                    : "bg-[#D9D9D9]"
                } flex justify-center items-center shadow-sm`}
              >
                {item.MediaID ? <IoIosPlayCircle color="#6425FE" /> : ""}
                {item.ContentName && (
                  <span className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                    {item.ContentName}
                  </span>
                )}
              </div>
            </div>
          ))}
      </>
    );
  };

  const handleSelectScreenAddmedia = async (screen, obj, media_obj) => {
    const media_rule = {
      width: parseInt(obj.ScreenRule[0].Width),
      height: parseInt(obj.ScreenRule[0].Height),
      Image: obj.ScreenRule[0].ImageContentTypeID !== 0 ? true : false,
      Video: obj.ScreenRule[0].VideoContentTypeID !== 0 ? true : false,
    };

    setIsEvent(true);
    setMediaRulesSelectId(obj.ScreenRule[0].MediaRuleID);
    setMediaRulesSelect(media_rule);
    media_obj.slots = parseInt(booking_slot);
    setScreenSelect({ screen, value: media_obj });
    setFactPanel1(media_obj);
    setItemsPanel1({ screen, value: media_obj });
    setScreenSelectFromEdit(obj.ScreenID);
    // setScreennAdsAllocation(obj);
    setOpenAdsAllocationModal(!openAdsAllocationModal);
  };

  const openMediaAdsAllocationTab = (tabName) => {
    setMediaAdsAllocationTab(tabName);
  };

  const handleViewMediaAllocation = (screen, media_obj, date_index) => {
    setSelectDateView(date_index);
    setItemsPanel1({ screen, value: media_obj });
    setOpenViewMediaAllocation(!openViewMediaAllocation);
  };

  const canPublish = booking_status !== 3;

  const mediaRuleText = (items) =>
    items.ScreenRule[0].Width && items.ScreenRule[0].Height
      ? `W ${parseInt(items.ScreenRule[0].Width, 10)} x H ${parseInt(
          items.ScreenRule[0].Height,
          10
        )}`
      : "Not Set";

  const isTodayOrBefore = (bookingDate) => {
    const now = new Date();
    const d = new Date(bookingDate);
    return (
      new Date(now.getFullYear(), now.getMonth(), now.getDate()) <=
      new Date(d.getFullYear(), d.getMonth(), d.getDate())
    );
  };

  const actionBtn =
    "flex-1 sm:flex-none sm:w-44 h-11 rounded-lg text-white text-sm lg:text-base bg-primary hover:bg-primary-dark font-poppins transition-colors whitespace-nowrap";

  const publishText = lastest_publish_date
    ? (() => {
        const d = new Date(lastest_publish_date);
        const p = (n) => String(n).padStart(2, "0");
        return `${p(d.getDate())} ${d.toLocaleString("en-US", {
          month: "short",
        })} ${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}:${p(
          d.getSeconds()
        )} by ${lastest_publish_name}`;
      })()
    : "Non Publish";

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header
          lv1={"Event Booking"}
          lv1Url={"/event_booking"}
          lv2={bookingName}
        />
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mt-5">
          <div className="flex flex-col md:flex-row md:items-center gap-3 min-w-0">
            <div className="flex items-center border border-gray-300 rounded-md min-w-0 md:w-[320px]">
              {canPublish ? (
                <EditableText initialValue={bookingName} />
              ) : (
                <div className="font-poppins h-[32px] font-semibold text-2xl w-full pl-2 rounded-lg truncate">
                  {bookingName}
                </div>
              )}
            </div>
            <div className="font-poppins text-base lg:text-xl break-words">
              Latest Publish : {publishText}
            </div>
          </div>

          {canPublish && (
            <div className="flex flex-wrap gap-2 xl:justify-end">
              {page_permission?.delete && (
                <button
                  onClick={() => setShowRemoveContent(!showRemoveContent)}
                  className={actionBtn}
                >
                  Remove Content
                </button>
              )}
              {page_permission?.update && (
                <button
                  onClick={() => setShowPublishScreen(!showPublishScreen)}
                  className={actionBtn}
                >
                  Publish
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4 lg:gap-6 items-start">
          {/* Left Panel */}
          <div className="rounded-2xl border border-line p-4">
            <div className="flex flex-row lg:flex-col items-center gap-4">
              <img
                className="shrink-0 w-[96px] h-[96px] sm:w-[140px] sm:h-[140px] lg:w-[220px] lg:h-[220px] rounded-3xl object-cover border border-gray-300 shadow-sm"
                src={
                  merchandise.AdvertiserLogo
                    ? merchandise.AdvertiserLogo
                    : `https://ui-avatars.com/api/?name=${merchandise.AdvertiserName}&background=000000&color=fff`
                }
                alt={merchandise.AdvertiserName}
              />
              <div className="min-w-0 lg:text-center">
                <div className="font-poppins text-xl font-bold text-[#2F3847] break-words">
                  {merchandise.AdvertiserName}
                </div>
                <div className="font-poppins text-sm text-[#6F6F6F]">
                  {merchandise.AccountCode}
                </div>
              </div>
            </div>

            <div className="mt-5 max-h-[360px] overflow-y-auto space-y-3 pr-1 custom-scrollbar">
              {screen.length > 0 ? (
                screen.map((items, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 border border-gray-300 rounded-lg px-3 py-2 min-h-[80px] shadow-sm"
                  >
                    <PiMonitor size={36} color={"#59606C"} className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div
                        className="font-poppins text-lg font-bold truncate"
                        title={items.ScreenName}
                      >
                        {items.ScreenName}
                      </div>
                      <div
                        className="font-poppins text-xs text-[#8A8A8A] truncate"
                        title={items.ScreenLocation}
                      >
                        {items.ScreenLocation || "No Location ..."}
                      </div>
                      <div className="flex items-center gap-1">
                        <div
                          className={`w-[6px] h-[6px] rounded-xl ${
                            items.screen_status === 0
                              ? "bg-red-500"
                              : "bg-[#00C32B]"
                          }`}
                        />
                        <div className="font-poppins text-xs">
                          {items.screen_status === 0 ? "Offline" : "Online"}
                        </div>
                      </div>
                    </div>
                    <IoIosInformationCircleOutline
                      onClick={() => handleScreenInfo(items.ScreenID)}
                      size={22}
                      className="shrink-0 cursor-pointer text-[#6425FE] hover:text-[#3b1694]"
                    />
                  </div>
                ))
              ) : (
                <div className="h-[160px] border border-dashed border-gray-300 rounded-lg flex justify-center items-center text-gray-500 text-lg text-center px-3">
                  No Screen(s) in this booking
                </div>
              )}
            </div>
          </div>
          {/* Left Panel */}

          {/* Right Panel */}
          <div className="rounded-2xl border border-line p-3 sm:p-4 min-w-0">
            <div className="flex items-center gap-3">
              <IoIosCalendar
                size={20}
                className="shrink-0 bg-[#59606C] text-[#FFFFFF] w-10 h-10 rounded-lg"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <div className="font-poppins text-base lg:text-xl font-bold">
                    Booking Period :
                  </div>
                  {booking_date.length > 0 && (
                    <div className="font-poppins text-base sm:text-xl lg:text-2xl">
                      {`${format(booking_date[0], "EEE dd MMM yyyy")} - ${format(
                        booking_date[booking_date.length - 1],
                        "EEE dd MMM yyyy"
                      )}`}
                    </div>
                  )}
                </div>
                <div className="font-poppins text-xs">
                  {`You Select ${booking_slot} Slot(s)`}
                </div>
              </div>
            </div>

            <div className="mt-4 max-h-[70vh] overflow-auto rounded-xl border border-line custom-scrollbar">
              <div
                className="inline-grid gap-x-2 gap-y-3 p-2"
                style={{
                  gridTemplateColumns:
                    screen.length > 0
                      ? `100px repeat(${screen.length}, 250px)`
                      : "100px minmax(0, 1fr)",
                }}
              >
                {/* header row */}
                <div className="sticky top-0 left-0 z-30 bg-white pb-1">
                  <div className="w-[100px] h-[90px] bg-[#6425FE] rounded-lg flex flex-col items-center justify-center">
                    <div className="text-xs font-poppins text-white">Clear</div>
                    <div className="text-xs font-poppins text-white">
                      Selection
                    </div>
                  </div>
                </div>
                {screen.length === 0 && (
                  <div
                    className="flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-line px-4"
                    style={{
                      gridColumn: 2,
                      gridRow: `1 / span ${booking_date.length + 1}`,
                    }}
                  >
                    <div className="font-poppins text-lg text-gray-500">
                      No screens in this booking
                    </div>
                  </div>
                )}
                {screen.map((items, screenIndex) => (
                  <div
                    key={`h_${screenIndex}`}
                    className="sticky top-0 z-20 bg-white pb-1"
                  >
                    <div className="h-[90px] rounded-lg flex items-center gap-2 px-2 border border-gray-300 shadow-sm">
                      <PiMonitor
                        size={36}
                        color={"#59606C"}
                        className="shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className="font-poppins text-lg font-bold truncate"
                          title={items.ScreenName}
                        >
                          {items.ScreenName}
                        </div>
                        <div
                          className="font-poppins text-xs text-[#8A8A8A] truncate"
                          title={items.ScreenLocation}
                        >
                          {items.ScreenLocation || "No Location ..."}
                        </div>
                        <div className="w-full font-poppins text-xs bg-[#FD6822] text-white rounded-lg p-[2px] text-center">
                          <div>Media Rule</div>
                          <div>{mediaRuleText(items)}</div>
                        </div>
                      </div>
                      <IoIosInformationCircleOutline
                        onClick={() => handleScreenInfo(items.ScreenID)}
                        size={22}
                        className="shrink-0 cursor-pointer text-[#6425FE] hover:text-[#3b1694]"
                      />
                    </div>
                  </div>
                ))}

                {/* date rows */}
                {booking_date.map((date, dateIndex) => (
                  <React.Fragment key={dateIndex}>
                    <div className="sticky left-0 z-10 bg-white">
                      <div className="w-[100px] h-full min-h-[100px] bg-[#59606C] rounded-lg flex flex-col justify-center items-center">
                        <div className="text-xs font-poppins text-white">
                          {format(date, "EEE")}
                        </div>
                        <div className="text-3xl font-poppins text-white">
                          {format(date, "dd")}
                        </div>
                        <div className="text-xs font-poppins text-white">
                          {format(date, "MMM yyyy")}
                        </div>
                      </div>
                    </div>
                    {screen.map((items, screenIndex) => {
                      const items2 = items.booking_content?.[dateIndex];
                      if (!items2) {
                        return <div key={`c_${screenIndex}_${dateIndex}`} />;
                      }
                      return (
                        <div
                          key={`c_${screenIndex}_${dateIndex}`}
                          className="min-h-[100px] rounded-lg p-2 flex items-center gap-1"
                        >
                          <div className="flex flex-wrap flex-1 min-w-0">
                            {renderMediaListBox(items2)}
                          </div>
                          <div className="shrink-0 w-[26px]">
                            {items2?.DisplaySlot > 0 &&
                              (isTodayOrBefore(items2.BookingDate) ? (
                                canPublish ? (
                                  <div
                                    onClick={() =>
                                      handleSelectScreenAddmedia(
                                        screenIndex + 1,
                                        items,
                                        items2
                                      )
                                    }
                                    className="flex justify-center items-center cursor-pointer"
                                  >
                                    <MdOutlineModeEditOutline
                                      size={26}
                                      className="text-[#6425FE] hover:text-[#3b1694]"
                                    />
                                  </div>
                                ) : null
                              ) : (
                                <div
                                  onClick={() =>
                                    handleViewMediaAllocation(
                                      screenIndex + 1,
                                      items,
                                      dateIndex
                                    )
                                  }
                                  className="flex justify-center items-center cursor-pointer"
                                >
                                  <IoMdEye
                                    size={26}
                                    className="text-[#6425FE] hover:text-[#3b1694]"
                                  />
                                </div>
                              ))}
                          </div>
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
          {/* Right Panel */}
        </div>
      </div>

      {showPublishScreen && (
        <Publish_Screen_Booking
          setShowPublishScreen={setShowPublishScreen}
          showPublishScreen={showPublishScreen}
          bookingId={bookingId}
          screen={screen}
          bookingName={bookingName}
          setLastestPublishDate={setLastestPublishDate}
          setLastestPublishName={setLastestPublishName}
          bookingType={2}
        />
      )}
      {openInfoScreenModal && (
        <Screen_Info
          setOpenInfoScreenModal={setOpenInfoScreenModal}
          selectInfoScreen={selectInfoScreen}
          from="edit"
        />
      )}
      {openAdsAllocationModal && (
        <Ads_Allocation_Booking
          setOpenAdsAllocationModal={setOpenAdsAllocationModal}
          openAdsAllocationModal={openAdsAllocationModal}
          booking_date={booking_date}
          screenAdsAllocation={screenAdsAllocation}
          setScreennAdsAllocation={setScreennAdsAllocation}
          datePickers={datePickers}
          setDatePickers={setDatePickers}
          screen_select={screen_select}
          media_list={media_list}
          itemsPanel1={itemsPanel1}
          setItemsPanel1={setItemsPanel1}
          itemsPanel2={itemsPanel2}
          setItemsPanel2={setItemsPanel2}
          setOpenModalUploadMedia={setOpenModalUploadMedia}
          openModalUploadNewMedia={openModalUploadNewMedia}
          mediaAdsAllocationTab={mediaAdsAllocationTab}
          openMediaAdsAllocationTab={openMediaAdsAllocationTab}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          setModalPlayerOpen={setModalPlayerOpen}
          modalPlayerOpen={modalPlayerOpen}
          setMediaDisplay={setMediaDisplay}
          setCheckboxes={setCheckboxes}
          media_rules_select={media_rules_select}
          media_rules_select_id={media_rules_select_id}
          checkboxes={checkboxes}
          bookingId={bookingId}
          setMediaAllocatonUploadIndex={setMediaAllocatonUploadIndex}
          screenSelectFromEdit={screenSelectFromEdit}
          screen={screen}
          allScreenData={allScreenData}
          setFactAllocation={setFactAllocation}
          fact_allocation={fact_allocation}
          fact_panel1={fact_panel1}
          isEvent={isEvent}
        />
      )}
      {openModalUploadNewMedia && (
        <Booking_Upload_Media
          setOpenModalUploadMedia={setOpenModalUploadMedia}
          openModalUploadNewMedia={openModalUploadNewMedia}
          setOpenAdsAllocationModal={setOpenAdsAllocationModal}
          openAdsAllocationModal={openAdsAllocationModal}
          bookingId={bookingId}
          advertiserId={advertiserId}
          media_rules_select={media_rules_select}
          setItemsPanel1={setItemsPanel1}
          itemsPanel1={itemsPanel1}
          setItemsPanel2={setItemsPanel2}
          itemsPanel2={itemsPanel2}
          media_allocation_upload_index={media_allocation_upload_index}
        />
      )}
      {modalPlayerOpen && (
        <Media_Player
          mediaDisplay={mediaDisplay}
          setModalPlayerOpen={setModalPlayerOpen}
          modalPlayerOpen={modalPlayerOpen}
          setMediaDisplay={setMediaDisplay}
        />
      )}
      {openViewMediaAllocation && (
        <View_Allocation
          openViewMediaAllocation={openViewMediaAllocation}
          setOpenViewMediaAllocation={setOpenViewMediaAllocation}
          itemsPanel1={itemsPanel1}
          bookingId={bookingId}
          selectDateView={selectDateView}
        />
      )}
      {showRemoveContent && (
        <Remove_Content
          setShowRemoveContent={setShowRemoveContent}
          showRemoveContent={showRemoveContent}
          booking_date={booking_date}
          screenSelectFromEdit={screenSelectFromEdit}
          allScreenData={allScreenData}
          media_rules_select={media_rules_select}
          screen={screen}
          bookingId={bookingId}
          fact_allocation={fact_allocation}
          setFactAllocation={setFactAllocation}
        />
      )}
    </>
  );
};

export default Event_Select_Booking;
