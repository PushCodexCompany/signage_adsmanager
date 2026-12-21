import React, { useState, useEffect } from "react";
import { Header, Navbar } from "../components";
import { useLocation } from "react-router-dom";
import { IoIosCalendar, IoIosInformationCircleOutline, IoMdTrash } from "react-icons/io";

import { RiEditLine } from "react-icons/ri";
import { PiMonitor } from "react-icons/pi";

import { format } from "date-fns";
import useCheckPermission from "../libs/useCheckPermission";
import Screen_Info from "../components/Screen_Info";
import New_Screen from "../components/New_Screen";

import "react-datepicker/dist/react-datepicker.css";
import User from "../libs/admin";

import Add_Screen_Static_Booking from "../components/Add_Screen_Static_Booking";
import Swal from "sweetalert2";
import Detail_Screen_Booking from "../components/Detail_Screen_Booking";
import firebase_func from "../libs/firebase_func";
import Permission from "../libs/permission";
import Confirm_Static_Booking from "../components/Confirm_Static_Booking";

const Create_Static_Booking = () => {
  const location = useLocation();
  useCheckPermission();

  const { token } = User.getCookieData();

  const [bookingId, setBookingId] = useState();
  const [bookingName, setBookingName] = useState("");
  const [bookingCode, setBookingCode] = useState("CDS-BT-230101-004");
  const [merchandise, setMerchandise] = useState([]);
  const [booking_date, setBookingDate] = useState([]);
  const [booking_slot, setBookingSlot] = useState();

  const [showAddScreen, setShowAddScreen] = useState(false);

  const [selectedScreenItems, setSelectedScreenItems] = useState([]);
  const [screenData, setScreenData] = useState([]);
  const [allScreenData, setAllScreenData] = useState([]);

  const [checkboxes, setCheckboxes] = useState({});
  const [selectAll, setSelectAll] = useState(false);

  // const [deleteModalIndex, setDeleteModalIndex] = useState({});

  const [bookingSelect, setBookingSelect] = useState([]);

  const [selectInfoScreen, setSelectInfoScren] = useState([]);
  const [openInfoScreenModal, setOpenInfoScreenModal] = useState(false);

  const [openAddNewScreenModal, setOpenAddNewScreenModal] = useState(false);

  const [openConfirmBookingModal, setOpenConfirmBookingModal] = useState(false);

  const [openAdsAllocationModal, setOpenAdsAllocationModal] = useState(false);

  const [isApplyToScreen, setIsApplyToScreen] = useState(false);
  const [selectedData, setSelectedData] = useState([]);
  const [filter_screen, setFilterScreen] = useState([]);

  const [showDetailScreen, setShowDetailScreen] = useState(false);
  const [detailScreen, setDetailScreen] = useState(null);
  const [page_permission, setPagePermission] = useState([]);

  const [searchTerm, setSearchTerm] = useState(null);

  useEffect(() => {
    setBooking();
    getAllScreen();
    getPermission();
  }, []);

  const findAccountCode = async (merchandise_name) => {
    const advertiser = await User.getMerchandiseList(token);

    if (advertiser.length > 0) {
      const foundEntry = advertiser?.find(
        (entry) => entry.AdvertiserName === merchandise_name
      );

      if (foundEntry) {
        return foundEntry.AccountCode;
      } else {
        return "No Data";
      }
    }
  };

  const setBooking = async () => {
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
        AdvertiserLogo,
        AdvertiserName,
        BookingName,
        SlotPerDay,
        BookingID,
      } = location.state.data;

      setBookingName(BookingName);
      setMerchandise({
        AdvertiserLogo,
        AdvertiserName,
        AccountCode: await findAccountCode(AdvertiserName),
      });
      setBookingId(BookingID);

      const booking_data = await User.getBookingById(BookingID, token);
      const booking_date = [
        ...new Set(booking_data.map((items) => +new Date(items.BookingDate))),
      ];

      setBookingDate(booking_date.map((timestamp) => new Date(timestamp)));
      setBookingSlot(parseInt(SlotPerDay));
      let all_screens_data;
      if (location.state.screen_data) {
        all_screens_data = location.state.screen_data;
      } else {
        all_screens_data = await User.getScreens(token, 2);
      }

      const groupedByScreenID = booking_data.reduce((acc, curr) => {
        const screenID = curr.ScreenID;
        const existing = acc?.find((item) => item.ScreenID === screenID);
        const filter_screen = all_screens_data?.find(
          (items) => items.ScreenID === screenID
        );
        if (filter_screen) {
          if (existing) {
            existing.booking.push({
              BookingDateID: curr.BookingDateID,
              UsedSlot: curr.UsedSlot,
              OtherUseSlot: curr.OtherUseSlot,
              UsedTotal: curr.UsedTotal,
              MaxSlot: curr.MaxSlot,
              AvailableSlot: curr.AvailableSlot,
            });
          } else {
            acc.push({
              ScreenID: screenID,
              ScreenName: curr.ScreenName,
              Media_Rules:
                filter_screen.ScreenRule[0]?.Width &&
                filter_screen.ScreenRule[0]?.Height
                  ? parseInt(filter_screen.ScreenRule[0]?.Width).toString() +
                    "x" +
                    parseInt(filter_screen.ScreenRule[0]?.Height).toString()
                  : "Not Set",
              MaxSlot: parseInt(curr.MaxSlot),
              AccountCode: filter_screen.AccountCode,
              BrandCode: filter_screen.BrandCode,
              BranchCode: filter_screen.BranchCode,
              ScreenCode: filter_screen.ScreenCode,
              screen_status: filter_screen.screen_status,
              ScreenLocation: filter_screen.ScreenLocation,
              booking: [
                {
                  BookingDateID: curr.BookingDateID,
                  UsedSlot: curr.UsedSlot,
                  OtherUseSlot: curr.OtherUseSlot,
                  UsedTotal: curr.UsedTotal,
                  MaxSlot: curr.MaxSlot,
                  AvailableSlot: curr.AvailableSlot,
                },
              ],
            });
          }
        }

        return acc;
      }, []);
      setScreenData(groupedByScreenID);

      let result = [];
      groupedByScreenID.forEach((screen, screenIndex) => {
        screen.booking.forEach((booking, dateIndex) => {
          if (parseInt(booking.UsedSlot) > 0) {
            result.push({
              screenIndex,
              dateIndex,
              ScreenID: screen.ScreenID,
              BookingDateID: booking.BookingDateID,
            });
          }
        });
      });

      setBookingSelect(result);

      groupedByScreenID.map((items, index) => {});

      const output = {};
      groupedByScreenID.forEach((item) => {
        output[item.ScreenID] = true;
      });

      setCheckboxes(output);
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

  const setBookingData = async () => {
    const booking_data = await User.getBookingById(bookingId, token);
    const all_screens_data = await User.getScreens(token, 2);

    const groupedByScreenID = booking_data.reduce((acc, curr) => {
      const screenID = curr.ScreenID;
      let existing = acc.find((item) => item.ScreenID === screenID);
      const filter_screen = all_screens_data?.find(
        (item) => item.ScreenID === screenID
      );

      if (filter_screen) {
        if (!existing) {
          existing = {
            ScreenID: screenID,
            ScreenName: curr.ScreenName,
            Media_Rules:
              filter_screen.ScreenRule[0]?.Width &&
              filter_screen.ScreenRule[0]?.Height
                ? `${filter_screen.ScreenRule[0].Width}x${filter_screen.ScreenRule[0].Height}`
                : "Not Set",
            MaxSlot: Number(curr.MaxSlot),
            screen_status: filter_screen.screen_status,
            ScreenLocation: filter_screen.ScreenLocation,
            AccountCode: filter_screen.AccountCode,
            BrandCode: filter_screen.BrandCode,
            BranchCode: filter_screen.BranchCode,
            ScreenCode: filter_screen.ScreenCode,
            booking: [],
          };
          acc.push(existing);
        }

        existing.booking.push({
          BookingDateID: curr.BookingDateID,
          UsedSlot: curr.UsedSlot,
          OtherUseSlot: curr.OtherUseSlot,
          UsedTotal: curr.UsedTotal,
          MaxSlot: curr.MaxSlot,
          AvailableSlot: curr.AvailableSlot,
        });
      }

      return acc;
    }, []);

    // Fetch all screen statuses in parallel and update state
    await Promise.all(
      groupedByScreenID.map(async (item) => {
        item.screen_status = await firebase_func.getStatusScreen(item);
      })
    );

    setScreenData(groupedByScreenID);
  };

  // const setBookingData = async () => {
  //   const booking_data = await User.getBookingById(bookingId, token);
  //   const all_screens_data = await User.getScreens(token, 2);
  //   const groupedByScreenID = booking_data.reduce((acc, curr) => {
  //     const screenID = curr.ScreenID;
  //     const existing = acc?.find((item) => item.ScreenID === screenID);
  //     const filter_screen = all_screens_data?.find(
  //       (items) => items.ScreenID === screenID
  //     );
  //     if (filter_screen) {
  //       if (existing) {
  //         existing.booking.push({
  //           BookingDateID: curr.BookingDateID,
  //           UsedSlot: curr.UsedSlot,
  //           OtherUseSlot: curr.OtherUseSlot,
  //           UsedTotal: curr.UsedTotal,
  //           MaxSlot: curr.MaxSlot,
  //           AvailableSlot: curr.AvailableSlot,
  //         });
  //       } else {
  //         acc.push({
  //           ScreenID: screenID,
  //           ScreenName: curr.ScreenName,
  //           Media_Rules:
  //             filter_screen.ScreenRule[0]?.Width &&
  //             filter_screen.ScreenRule[0]?.Height
  //               ? parseInt(filter_screen.ScreenRule[0]?.Width).toString() +
  //                 "x" +
  //                 parseInt(filter_screen.ScreenRule[0]?.Height).toString()
  //               : "Not Set",
  //           MaxSlot: parseInt(curr.MaxSlot),
  //           screen_status: filter_screen.screen_status,
  //           ScreenLocation: filter_screen.ScreenLocation,
  //           AccountCode: filter_screen.AccountCode,
  //           BrandCode: filter_screen.BrandCode,
  //           BranchCode: filter_screen.BranchCode,
  //           ScreenCode: filter_screen.ScreenCode,
  //           booking: [
  //             {
  //               BookingDateID: curr.BookingDateID,
  //               UsedSlot: curr.UsedSlot,
  //               OtherUseSlot: curr.OtherUseSlot,
  //               UsedTotal: curr.UsedTotal,
  //               MaxSlot: curr.MaxSlot,
  //               AvailableSlot: curr.AvailableSlot,
  //             },
  //           ],
  //         });
  //       }
  //     }

  //     return acc;
  //   }, []);

  //   groupedByScreenID.map(async (items) => {
  //     const screen_status = await firebase_func.getStatusScreen(items);
  //     items.screen_status = screen_status;
  //   });

  //   setScreenData(groupedByScreenID);
  // };

  const getAllScreen = async () => {
    const { SlotPerDay } = location.state.data;
    const data = await User.getScreensWithAdsCapacity(
      null,
      SlotPerDay,
      token,
      2
    );
    // console.log("data", data);
    data.map(async (items) => {
      const screen_status = await firebase_func.getStatusScreen(items);
      items.screen_status = screen_status;
    });
    setAllScreenData(data);
  };

  const getPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertPermissionValuesToBoolean([user]);
    setPagePermission(permissions.booking);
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

  // const toggleScreenFromAllScreen = async (items) => {
  //   const obj_to_save = {
  //     bookingid: bookingId,
  //     screenids: items.ScreenID,
  //   };

  //   try {
  //     const data = await User.selectScreenBooking(obj_to_save, token);
  //     if (data.code === 200) {
  //       Swal.fire({
  //         icon: "success",
  //         title: "เลือก Screen สำเร็จ!",
  //         text: `เลือก Screen สำเร็จ!`,
  //       }).then(async (result) => {
  //         if (
  //           result.isConfirmed ||
  //           result.dismiss === Swal.DismissReason.backdrop
  //         ) {
  //           const data = await User.getBookingById(bookingId, token);
  //           const filteredData = data.filter(
  //             (item) => item.ScreenID === items.ScreenID
  //           );
  //           const obj = {
  //             MaxSlot: parseInt(items.ScreenRule[0].AdsCapacity),
  //             Media_Rules:
  //               items.ScreenRule[0].Width && items.ScreenRule[0].Height
  //                 ? items.ScreenRule[0].Width + "x" + items.ScreenRule[0].Height
  //                 : "Not Set",
  //             ScreenID: items.ScreenID,
  //             ScreenName: items.ScreenName,
  //             booking: filteredData,
  //           };
  //           screenData.push(obj);
  //           setScreenData(screenData);
  //           setBookingData();
  //         }
  //       });
  //     } else {
  //       Swal.fire({
  //         icon: "error",
  //         title: "เกิดข้อผิดพลาด!",
  //         text: data.message,
  //       });
  //     }
  //   } catch (error) {
  //     console.log("error", error);
  //   }
  // };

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

  const handleAddScreen = async () => {
    const screensToReturn = allScreenData.filter((screen) =>
      selectedScreenItems.includes(screen.ScreenID)
    );

    const screenIDs = screensToReturn.map((item) => item.ScreenID.toString());

    const obj = {
      bookingid: bookingId,
      screenids: screenIDs,
    };

    try {
      const data = await User.selectScreenBooking(obj, token, 3);
      if (data.code === 200) {
        Swal.fire({
          icon: "success",
          title: "เลือก Screen สำเร็จ!",
          text: `เลือก Screen สำเร็จ!`,
        }).then((result) => {
          if (
            result.isConfirmed ||
            result.dismiss === Swal.DismissReason.backdrop
          ) {
            setBookingData();
            setShowAddScreen(!showAddScreen);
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
  };

  const handleDeleteClick = (item) => {
    Swal.fire({
      text: `คุณต้องการลบจอ ${item.ScreenName} ออกจาก Static Booking ${bookingName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "ลบข้อมูล",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        const obj = {
          bookingid: bookingId,
          screenid: item.ScreenID,
        };

        try {
          const data = await User.deleteScreenBooking(obj, token);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "ลบ Screen สำเร็จ!",
              text: `ลบ Screen สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                setBookingData();
                setCheckboxes((prevCheckboxes) => {
                  const updatedCheckboxes = {
                    ...prevCheckboxes,
                    [item.ScreenID]: false,
                  };
                  return updatedCheckboxes;
                });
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
      }
    });
  };

  // const handleConfirmDelete = async (index, id) => {
  //   // ลบจอที่เลือก

  //   setDeleteModalIndex((prevModal) => {
  //     const updatedModal = {
  //       ...prevModal,
  //       [index]: !prevModal[index],
  //     };
  //     return updatedModal;
  //   });
  // };

  // const handleCancelDelete = (index) => {
  //   // ปิด modal ของตัว comfirm delete
  //   setDeleteModalIndex((prevModal) => {
  //     const updatedModal = {
  //       ...prevModal,
  //       [index]: !prevModal[index],
  //     };

  //     return updatedModal;
  //   });
  // };

  const handleSelectScreen = (screenIndex, dateIndex, items) => {
    const isDuplicate = bookingSelect.some(
      (selected) =>
        selected.screenIndex === screenIndex && selected.dateIndex === dateIndex
    );

    if (!isDuplicate) {
      const newBookingSelect = [
        ...bookingSelect,
        {
          screenIndex,
          dateIndex,
          ScreenID: items.ScreenID,
          BookingDateID: items.booking[dateIndex].BookingDateID,
        },
      ];
      setBookingSelect(newBookingSelect);
    } else {
      const filteredBookingSelect = bookingSelect.filter(
        (selected) =>
          !(
            selected.screenIndex === screenIndex &&
            selected.dateIndex === dateIndex
          )
      );
      setBookingSelect(filteredBookingSelect);
    }
  };

  const handleSelectAllAvilable = () => {
    const output = [];
    screenData.forEach((screen, screenIndex) => {
      screen.booking.forEach((booking, dateIndex) => {
        if (parseInt(booking.AvailableSlot) >= booking_slot) {
          output.push({
            screenIndex,
            dateIndex,
            ScreenID: screen.ScreenID,
            BookingDateID: booking.BookingDateID,
          });
        }
      });
    });

    setBookingSelect(output);

    // if (!isDuplicate) {
    //   const newBookingSelect = [
    //     ...bookingSelect,
    //     {
    //       screenIndex,
    //       dateIndex,
    //       ScreenID: items.ScreenID,
    //       BookingDateID: items.booking[dateIndex].BookingDateID,
    //     },
    //   ];
    //   setBookingSelect(newBookingSelect);
    // } else {
    //   const filteredBookingSelect = bookingSelect.filter(
    //     (selected) =>
    //       !(
    //         selected.screenIndex === screenIndex &&
    //         selected.dateIndex === dateIndex
    //       )
    //   );
    //   setBookingSelect(filteredBookingSelect);
    // }
  };

  const handleDeselectAllAvilable = () => {
    setBookingSelect([]);
  };

  const handleRemoveScreen = (screenIndex, dateIndex, items) => {
    const filteredBookingSelect = bookingSelect.filter((item) => {
      return !(
        item.screenIndex === screenIndex && item.dateIndex === dateIndex
      );
    });

    items.booking[dateIndex].UsedSlot = 0;
    items.booking[dateIndex].UsedTotal =
      items.booking[dateIndex].UsedTotal - booking_slot;
    setBookingSelect(filteredBookingSelect);
  };

  const handleSaveScreen = async () => {
    if (bookingSelect.length > 0) {
      const obj = {
        bookingid: bookingId,
        bookingaction: "saved",
        bookingcontent: [],
      };
      screenData.forEach((screen) => {
        screen.booking.forEach((booking) => {
          const matchingBooking = bookingSelect?.find(
            (select) =>
              select.ScreenID === screen.ScreenID &&
              select.BookingDateID === booking.BookingDateID
          );
          const sbdstatus = matchingBooking ? "saved" : "none";
          obj.bookingcontent.push({
            bookingdateid: booking.BookingDateID,
            screenid: screen.ScreenID,
            sbdstatus,
          });
        });
      });

      try {
        const data = await User.updateBookingSlots(obj, token, 3);
        if (data.code === 200) {
          Swal.fire({
            icon: "success",
            title: "บันทึกสำเร็จ!",
            text: `บันทึกสำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              const updatedData = bookingSelect.map((item) => {
                return { ...item };
              });
              setBookingData();
              setBookingSelect(updatedData);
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
        console.log(error);
      }
    } else {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณาเลือกหน้าจอที่ต้องการจอง ...",
      });
    }
  };

  const handleSelectInfoScreen = (screen, type) => {
    if (type === "left") {
      setSelectInfoScren(screen);
      setOpenInfoScreenModal(!openInfoScreenModal);
    } else {
      const screen_data = allScreenData?.find(
        (items) => items.ScreenID === screen.ScreenID
      );

      if (!screen_data?.booking) {
        screen_data.booking = screen.booking;
        setSelectInfoScren(screen_data);
        setOpenInfoScreenModal(!openInfoScreenModal);
      } else {
        setSelectInfoScren(screen_data);
        setOpenInfoScreenModal(!openInfoScreenModal);
      }
    }
  };

  const handleConfirmbooking = () => {
    setOpenConfirmBookingModal(!openConfirmBookingModal);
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
      <div className="flex items-center gap-2">
        {editing ? (
          <input
            type="text"
            value={value}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            onBlur={handleBlur}
            autoFocus
            className="font-poppins font-semibold text-xl sm:text-2xl w-full max-w-xl px-3 py-1 border border-gray-300 rounded-lg outline-none focus:border-primary"
          />
        ) : (
          <div
            className="font-poppins font-semibold text-xl sm:text-2xl px-3 py-1 border border-gray-200 rounded-lg truncate max-w-xl"
            title={value}
          >
            {value}
          </div>
        )}
        {page_permission?.update && (
          <RiEditLine
            className="shrink-0 text-[26px] text-[#6425FE] hover:text-[#3b1694] cursor-pointer"
            onClick={handleClick}
          />
        )}
      </div>
    );
  };

  const isSelectedCell = (screenIndex, dateIndex) =>
    bookingSelect?.some(
      (b) => b.screenIndex === screenIndex && b.dateIndex === dateIndex
    );

  const cellInfo = (screenIndex, dateIndex, cell) => {
    const selected = isSelectedCell(screenIndex, dateIndex);
    const free = cell.MaxSlot - parseInt(cell.UsedTotal);
    const used = parseInt(cell.UsedTotal);

    if (selected && cell.UsedSlot > 0) {
      return {
        bg: "bg-[#FD6822] cursor-pointer",
        text: "text-white",
        label: `Booked ${used}/${cell.MaxSlot}`,
      };
    }
    if (selected) {
      return {
        bg: "bg-[#FFBD49] cursor-pointer",
        text: "text-[#4A4A4A]",
        label: `Selected ${used + booking_slot}/${cell.MaxSlot}`,
      };
    }
    if (free >= booking_slot) {
      return {
        bg: "bg-[#018C41] cursor-pointer",
        text: "text-white",
        label: `Available ${used}/${cell.MaxSlot}`,
      };
    }
    return {
      bg: "bg-[#5C5C5C] pointer-events-none",
      text: "text-white",
      label:
        free === 0
          ? `Full ${used}/${cell.MaxSlot}`
          : parseInt(cell.MaxSlot) - used <= booking_slot
          ? `Not Available ${used}/${cell.MaxSlot}`
          : "",
    };
  };

  const handleCellClick = (screenIndex, dateIndex, items, cell) => {
    if (!(page_permission?.create || page_permission?.update)) return;
    if (cell.UsedSlot > 0) {
      handleRemoveScreen(screenIndex, dateIndex, items);
    } else if (cell.MaxSlot - parseInt(cell.UsedTotal) > 0) {
      handleSelectScreen(screenIndex, dateIndex, items);
    }
  };

  const canEdit = page_permission?.create || page_permission?.update;

  const actionBtn =
    "flex-1 sm:flex-none sm:w-44 h-11 rounded-lg text-white text-sm lg:text-base bg-primary hover:bg-primary-dark font-poppins transition-colors whitespace-nowrap";

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header lv1={"Static Booking"} lv1Url={"/static_booking"} lv2={bookingName} />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mt-5">
          <div className="min-w-0 lg:flex-1">
            <EditableText initialValue={bookingName} />
          </div>
          {canEdit && (
            <div className="flex flex-wrap gap-2 lg:justify-end">
              <button onClick={() => setShowAddScreen(true)} className={actionBtn}>
                Add Screen+
              </button>
              <button onClick={() => handleSaveScreen()} className={actionBtn}>
                Save Draft
              </button>
              <button
                onClick={() => handleConfirmbooking()}
                className={actionBtn}
              >
                Confirm Booking
              </button>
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
              {screenData.length > 0 ? (
                screenData.map((items, index) => (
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
                            items.screen_status === 0 || !items.screen_status
                              ? "bg-red-500"
                              : "bg-[#00C32B]"
                          }`}
                        />
                        <div className="font-poppins text-xs">
                          {items.screen_status === 0 || !items.screen_status
                            ? "Offline"
                            : "Online"}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 flex flex-col items-center gap-2">
                      <IoIosInformationCircleOutline
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectInfoScreen(items, "right");
                        }}
                        size={22}
                        className="cursor-pointer text-[#6425FE] hover:text-[#3b1694]"
                      />
                      {page_permission?.delete && (
                        <IoMdTrash
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(items);
                          }}
                          size={22}
                          className="cursor-pointer text-[#6425FE] hover:text-[#3b1694]"
                        />
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-[160px] border border-dashed border-gray-300 rounded-lg flex justify-center items-center text-gray-500 text-lg text-center px-3">
                  No Screen(s) Selected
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
                    screenData.length > 0
                      ? `100px repeat(${screenData.length}, 250px)`
                      : "100px minmax(0, 1fr)",
                }}
              >
                {/* header row */}
                <div className="sticky top-0 left-0 z-30 bg-white pb-1">
                  {bookingSelect.length <= 0 ? (
                    <div
                      onClick={() => canEdit && handleSelectAllAvilable()}
                      className="w-[100px] h-[90px] bg-[#6425FE] hover:bg-[#3b1694] rounded-lg flex flex-col items-center justify-center cursor-pointer transition-colors"
                    >
                      <div className="text-xs font-poppins text-white">
                        Select all
                      </div>
                      <div className="text-xs font-poppins text-white">
                        available
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => canEdit && handleDeselectAllAvilable()}
                      className="w-[100px] h-[90px] bg-[#6425FE] hover:bg-[#3b1694] rounded-lg flex flex-col items-center justify-center cursor-pointer transition-colors"
                    >
                      <div className="text-xs font-poppins text-white">
                        Deselect All
                      </div>
                    </div>
                  )}
                </div>
                {screenData.length === 0 && (
                  <div
                    className="flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-line px-4"
                    style={{
                      gridColumn: 2,
                      gridRow: `1 / span ${booking_date.length + 1}`,
                    }}
                  >
                    <div className="font-poppins text-lg text-gray-500">
                      No screens added yet
                    </div>
                    <div className="font-poppins text-sm text-muted mt-1">
                      {page_permission?.update
                        ? "Click “Add Screen+” to choose the screens for this booking."
                        : "There are no screens in this booking."}
                    </div>
                  </div>
                )}
                {screenData.map((items, screenIndex) => (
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
                        <div className="font-poppins text-xs">
                          Max Capacity {items.MaxSlot}/Day
                        </div>
                      </div>
                      <IoIosInformationCircleOutline
                        onClick={() => handleSelectInfoScreen(items, "right")}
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
                      <div className="w-[100px] h-[80px] bg-[#59606C] rounded-lg flex flex-col justify-center items-center">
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
                    {screenData.map((items, screenIndex) => {
                      const cell = items.booking?.[dateIndex];
                      if (!cell) {
                        return (
                          <div key={`c_${screenIndex}_${dateIndex}`} />
                        );
                      }
                      const info = cellInfo(screenIndex, dateIndex, cell);
                      return (
                        <div
                          key={`c_${screenIndex}_${dateIndex}`}
                          onClick={() =>
                            handleCellClick(screenIndex, dateIndex, items, cell)
                          }
                          className={`${info.bg} h-[80px] rounded-lg flex justify-center items-center`}
                        >
                          <div className={`font-poppins ${info.text}`}>
                            {info.label}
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

      {showAddScreen && (
        <Add_Screen_Static_Booking
          showAddScreen={showAddScreen}
          setShowAddScreen={setShowAddScreen}
          booking_date={booking_date}
          openAddNewScreenModal={openAddNewScreenModal}
          setOpenAddNewScreenModal={setOpenAddNewScreenModal}
          selectAll={selectAll}
          toggleAllCheckboxes={toggleAllCheckboxes}
          checkboxes={checkboxes}
          toggleCheckboxAddScreen={toggleCheckboxAddScreen}
          handleAddScreen={handleAddScreen}
          booking_slot={booking_slot}
          bookingId={bookingId}
          setShowDetailScreen={setShowDetailScreen}
          showDetailScreen={showDetailScreen}
          setDetailScreen={setDetailScreen}
        />
      )}

      {showDetailScreen && (
        <Detail_Screen_Booking
          setShowDetailScreen={setShowDetailScreen}
          detailScreen={detailScreen}
        />
      )}

      {openInfoScreenModal && (
        <Screen_Info
          setOpenInfoScreenModal={setOpenInfoScreenModal}
          selectInfoScreen={selectInfoScreen}
          from="edit"
          type="digital2"
        />
      )}

      {openAddNewScreenModal && (
        <New_Screen
          setOpenAddNewScreenModal={setOpenAddNewScreenModal}
          openAddNewScreenModal={openAddNewScreenModal}
        />
      )}

      {openConfirmBookingModal && (
        <Confirm_Static_Booking
          setOpenConfirmBookingModal={setOpenConfirmBookingModal}
          openConfirmBookingModal={openConfirmBookingModal}
          bookingName={bookingName}
          bookingSelect={bookingSelect}
          merchandise={merchandise}
          booking_slot={booking_slot}
          booking_date={booking_date}
          screenData={screenData}
          booking_id={bookingId}
        />
      )}
    </>
  );
};

export default Create_Static_Booking;
