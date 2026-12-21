import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import Modal, { Field, Section, inputCls } from "./Modal";
import User from "../libs/admin";
import { useNavigate } from "react-router-dom";
import Empty_Img from "../assets/img/empty_img.png";
import Encryption from "../libs/encryption";
import Swal from "sweetalert2";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";
import Filter from "../components/Filter";
import { add, eachDayOfInterval, endOfMonth, format, getDay, isSameMonth, parse, startOfToday, differenceInMonths, startOfWeek, endOfWeek, isSameDay, isBefore, isToday } from "date-fns";
import New_Booking_Steps_Modal from "./New_Booking_Steps_Modal";

import useWindowDimensions from "../libs/dimension";
import Permission from "../libs/permission";

const New_Booking = ({ setShowModalAddNewBooking }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState("1");
  const [merchandise, setMerchandise] = useState([]);
  const [showCreateMerchandise, setShowCreateMerchandise] = useState(false);

  const [select_merchandise, setSelectMerchandise] = useState([]);
  const [selected_dates, setSelectedDates] = useState([]);
  const [booking_name, setBookingName] = useState();
  const [booking_slot, setBookingSlot] = useState();

  //Craete Merchandise
  const [preview_img, setPreviewImg] = useState(null);
  const fileInputRef = useRef(null);
  const [merchandise_name, setMerchandiseName] = useState();
  const [merchandise_slot, setMerchandiseSlot] = useState();
  const [merchandise_type, setMerchandiseType] = useState();
  const [merchandise_img, setMerchandiseImage] = useState();
  const [contact_person_name, setContactPersonName] = useState();
  const [contact_person_dep, setContactPersonDep] = useState();
  const [contact_person_pos, setContactPersonPos] = useState();
  const [contact_person_email, setContactPersonEmail] = useState();
  const [contact_person_phone, setContactPersonPhone] = useState();

  const [company_des, setCompanyDes] = useState();
  const [company_name, setCompanyName] = useState();
  const [company_tax_id, setCompanyTaxId] = useState();
  const [company_tax_address, setCompanyTaxAddress] = useState();
  const [company_phone, setCompanyPhone] = useState();

  const [startDate, setStartDate] = useState(null);
  const [startDateDump, setStartDateDump] = useState(null);
  const [startDateCheck, setStartDateCheck] = useState();
  const [endDate, setEndDate] = useState(null);
  const [endDateDump, setEndDateDump] = useState(null);
  const [dateRange, setDateRange] = useState([]);
  const currentDate = new Date();
  const [filter_screen, setFilterScreen] = useState([]);
  const [config, setConfig] = useState();

  const { height, width } = useWindowDimensions();

  const [page_permission, setPagePermission] = useState([]);
  const [page_permission_customer, setPagePermissionCustomer] = useState([]);

  // calendar
  const today = startOfToday();
  const [currMonth, setCurrMonth] = useState(() => format(today, "MMM-yyyy"));
  const [widthCalendar, setWidth] = useState(window.innerWidth);

  let firstDayOfMonth = parse(currMonth, "MMM-yyyy", new Date());

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(async () => {
    const { token } = User.getCookieData();
    const {
      configuration: { brandconfig },
    } = await User.getConfiguration(token);

    const initialValues = brandconfig.reduce((acc, item) => {
      acc[item.ParameterKey] = item.ParameterValue;
      return acc;
    }, {});
    setConfig(initialValues.CONTENTPERSLOT_SEC);
  });

  useEffect(() => {
    setPermission();
  }, []);

  const setPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    setPagePermission(permissions?.digiScrnMgt);
    setPagePermissionCustomer(permissions?.adMerch);
  };

  const daysInMonth = eachDayOfInterval({
    start: startOfWeek(firstDayOfMonth),
    end: endOfWeek(endOfMonth(firstDayOfMonth)),
  });

  const getPrevMonth = (event) => {
    event.preventDefault();
    const firstDayOfPrevMonth = add(firstDayOfMonth, { months: -1 });
    setCurrMonth(format(firstDayOfPrevMonth, "MMM-yyyy"));
  };

  const getNextMonth = (event) => {
    event.preventDefault();
    const firstDayOfNextMonth = add(firstDayOfMonth, { months: 1 });
    setCurrMonth(format(firstDayOfNextMonth, "MMM-yyyy"));
  };

  const handleDateClick = (clickedDate) => {
    // Check if the clicked date is before today
    if (isBefore(clickedDate, today)) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณาเลือกวันปัจจุบันเป็นต้นไป",
      });
      return;
    }

    const isDateSelected = selected_dates.some((date) =>
      isSameDay(date, clickedDate)
    );

    // If the date is selected, remove it from the array; otherwise, add it
    setSelectedDates((prevSelectedDates) => {
      const updatedDates = isDateSelected
        ? prevSelectedDates.filter((date) => !isSameDay(date, clickedDate))
        : [...prevSelectedDates, clickedDate];
      const sortIndex = updatedDates.sort((a, b) => a - b);
      setStartDate(sortIndex[0]);
      setEndDate(sortIndex[sortIndex.length - 1]);

      // Sort the dates before updating the state
      return sortIndex;
    });
  };

  const handleStartDate = (date) => {
    if (!endDate) {
      // If there's no end date set, just set the start date and other related states
      setStartDate(date);
      setStartDateCheck(date);
      setDateRange([date]);
      setSelectedDates([date]);
    } else {
      if (date <= endDate) {
        // If the selected date is less than the end date, update the start date and recalculate the date range
        setStartDate(date);
        const range = generateDateRange(date, endDate);
        setDateRange(range);
        setSelectedDates(range);
      } else {
        // Show error if the start date is greater than or equal to the end date
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด!",
          text: "วันเริ่มต้นไม่สามารถมากกว่าวันสิ้นสุดได้...",
        });
      }
    }
  };
  const handleEndDate = (date) => {
    if (!startDate) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณาเลือกวันเริ่มต้นต้องการจอง...",
      });
    } else {
      setEndDate(date);
      const range = generateDateRange(startDate, date);
      setDateRange(range);
      setSelectedDates(range);
    }
  };

  const handleCalendarStartClose = () => {
    if (startDateDump) {
      if (
        format(startDateDump, "dd-MMM-yyyy") ===
        format(startDate, "dd-MMM-yyyy")
      ) {
        const range = generateDateRange(startDate, endDate);
        setDateRange(range);
        setSelectedDates(range);
        setStartDateDump(startDate);
      } else {
        setStartDateDump(startDate);
      }
    } else {
      setStartDateDump(startDate);
    }
  };

  const handleCalendarEndClose = () => {
    if (endDateDump) {
      if (
        format(endDateDump, "dd-MMM-yyyy") === format(endDate, "dd-MMM-yyyy")
      ) {
        const range = generateDateRange(startDate, endDate);
        setDateRange(range);
        setSelectedDates(range);
        setEndDateDump(endDate);
      } else {
        setEndDateDump(endDate);
      }
    } else {
      setEndDateDump(endDate);
    }
  };

  const generateDateRange = (start, end) => {
    const range = [];
    let currentDate = new Date(start);
    while (currentDate <= end) {
      range.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return range;
  };

  useEffect(() => {
    firstDayOfMonth = parse(currMonth, "MMM-yyyy", new Date());
  }, [currMonth]);

  const monthsToDisplay = [-1, 0, 1];

  const colStartClasses = [
    "",
    "col-start-2",
    "col-start-3",
    "col-start-4",
    "col-start-5",
    "col-start-6",
    "col-start-7",
  ];

  const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];

  useEffect(() => {
    getMechendise();
  }, []);

  const getMechendise = async () => {
    const { token } = User.getCookieData();
    try {
      const data = await User.getMerchandiseList(token);
      setMerchandise(data);
    } catch (error) {
      console.error("Error : ", error);
    }
  };

  const handleButtonClick = () => {
    // Trigger the hidden input element
    fileInputRef.current.click();
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    setMerchandiseImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImg(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const formatDates = (dates) => {
    const formatted = [];
    let rangeStart = null;

    for (let i = 0; i < dates.length; i++) {
      const currentDate = new Date(dates[i]);
      const nextDate = i < dates.length - 1 ? new Date(dates[i + 1]) : null;

      if (!rangeStart) {
        rangeStart = currentDate;
      }

      if (!nextDate || (nextDate - currentDate) / (1000 * 60 * 60 * 24) > 1) {
        const rangeEnd = currentDate;
        const startStr = format(rangeStart, "dd MMM yyyy");
        const endStr = format(rangeEnd, "dd MMM yyyy");

        formatted.push(
          startStr + (rangeStart !== rangeEnd ? " - " + endStr : "")
        );
        rangeStart = null;
      }
    }

    return formatted.join(" , ");
  };

  const formatDatesNL = (dates) => {
    const formatted = [];
    let rangeStart = null;

    for (let i = 0; i < dates.length; i++) {
      const currentDate = new Date(dates[i]);
      const nextDate = i < dates.length - 1 ? new Date(dates[i + 1]) : null;

      if (!rangeStart) {
        rangeStart = currentDate;
      }

      if (!nextDate || (nextDate - currentDate) / (1000 * 60 * 60 * 24) > 1) {
        const rangeEnd = currentDate;
        const startStr = format(rangeStart, "dd MMM yyyy");
        const endStr = format(rangeEnd, "dd MMM yyyy");

        formatted.push(
          startStr + (rangeStart !== rangeEnd ? " - " + endStr : "")
        );
        rangeStart = null;
      }
    }

    return formatted.join("\n"); // Join with newline character
  };

  const handleSaveMerchandise = async () => {
    const { brand_code } = User.getBrandCode();

    if (!merchandise_name) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกชื่อ Customer",
      });
      return;
    }

    if (!contact_person_name) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกชื่อ Contact Person",
      });
      return;
    }

    if (!contact_person_email) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกอีเมลล์ Contact Person",
      });
      return;
    }

    if (!contact_person_phone) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกเบอร์โทรศัพท์ Contact Person",
      });
      return;
    }

    const obj = {
      advertisername: merchandise_name,
      contactname: contact_person_name,
      department: contact_person_dep,
      position: contact_person_pos,
      email: contact_person_email,
      contactnumber: contact_person_phone,
      brandcode: brand_code,
      companyname: company_name,
      taxid: company_tax_id,
      taxaddress: company_tax_address,
      companyphone: company_phone,
    };

    const { token } = User.getCookieData();
    const encrypted = await Encryption.encryption(
      obj,
      "create_merchandise",
      false
    );

    try {
      const data = await User.createMerchandise(encrypted, token);
      if (data.code === 200) {
        if (merchandise_img) {
          const form = new FormData();
          form.append("target", "advertiserlogo");
          form.append("advertiserid", data.advertiserid);
          form.append("logo", merchandise_img);
          const data_img = await User.saveImgMerchandise(form, token);
          if (data_img.code === 200) {
            Swal.fire({
              icon: "success",
              title: "สร้าง Customer สำเร็จ!",
              text: `สร้าง Customer สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                getMechendise();
                setShowCreateMerchandise(!showCreateMerchandise);
              }
            });
          } else {
            Swal.fire({
              icon: "error",
              title: "เกิดข้อผิดพลาด!",
              text: data_img.message,
            });
          }
        } else {
          Swal.fire({
            icon: "success",
            title: "สร้าง Customer สำเร็จ!",
            text: `สร้าง Customer สำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              getMechendise();
              setShowCreateMerchandise(!showCreateMerchandise);
            }
          });
        }
      } else {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด!",
          text: data.message,
        });
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleNextStep = (currentStep) => {
    const nextStepIndex = currentStep + 1;
    const step = `${nextStepIndex}`;

    switch (step) {
      case "2":
        if (select_merchandise.AdvertiserID) {
          setStep("2");
        } else {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: "กรุณาเลือก Customer!",
          });
        }
        break;
      case "3":
        if (selected_dates.length > 0) {
          setStep("3");
        } else {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: "กรุณาเลือกจำนวนวัน!",
          });
        }
        break;
      case "4":
        if (booking_name && booking_slot) {
          setStep("4");
        } else {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: "กรุณากรอกข้อมูลให้ครบ!",
          });
        }
        break;
      default:
      // code block
    }
  };

  const handleBackStep = (currentStep) => {
    const prevStepIndex = currentStep - 1;
    const step = `${prevStepIndex}`;
    setStep(step);
  };

  const capitalizeFirstLetter = (query) => {
    return query.charAt(0).toUpperCase() + query.substring(1);
  };

  const handleSaveBooking = async () => {
    const { token } = User.getCookieData();
    const booking_date = selected_dates.map((timestamp) =>
      format(timestamp, "yyyy-MM-dd")
    );

    const obj_save_booking = {
      bookingname: booking_name.trim(),
      advertiserid: select_merchandise.AdvertiserID,
      slotperday: booking_slot,
      bookingperoids: booking_date,
    };

    try {
      const data_booking = await User.createBooking(obj_save_booking, token);
      if (data_booking.code === 200) {
        Swal.fire({
          icon: "success",
          title: "สร้าง Booking สำเร็จ!",
          text: `สร้าง Booking สำเร็จ!`,
        }).then((result) => {
          if (
            result.isConfirmed ||
            result.dismiss === Swal.DismissReason.backdrop
          ) {
            const obj = {
              BookingID: data_booking.bookingid,
              AdvertiserLogo: select_merchandise.AdvertiserLogo,
              AdvertiserName: select_merchandise.AdvertiserName,
              BookingName: booking_name,
              SlotPerDay: booking_slot,
              booking_date,
            };

            const replacedString = obj.BookingName.replace(/\//g, "_");
            navigate(`/booking/${replacedString}`, {
              state: { data: obj, isEdited: false },
            });
          }
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด!",
          text: data_booking.message,
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const STEP_OPTIONS = [
    {
      stepIndex: 1,
      label: "Select Customer",
    },
    {
      stepIndex: 2,
      label: "Booking Period",
    },
    {
      stepIndex: 3,
      label: "Enter Booking Name",
    },
    {
      stepIndex: 4,
      label: "Booking is Created",
    },
  ];

  const logoSrc = (m) =>
    m?.AdvertiserLogo
      ? m.AdvertiserLogo
      : `https://ui-avatars.com/api/?name=${m?.AdvertiserName}&background=000000&color=fff`;

  const portalToBody = ({ children }) =>
    ReactDOM.createPortal(children, document.body);

  const dateInputCls =
    "font-poppins text-[#6425FE] placeholder:text-[#6425FE] text-lg h-11 w-[150px] sm:w-[170px] text-center border-2 border-line rounded-lg outline-none focus:border-primary";

  const customerCard = (
    <div className="flex flex-col items-center">
      <img
        className="block w-[160px] h-[160px] sm:w-[250px] sm:h-[250px] object-cover border border-gray-300 rounded-lg shadow-sm"
        src={logoSrc(select_merchandise)}
        alt={select_merchandise.AdvertiserName}
      />
      <div className="mt-3 font-poppins text-xl font-bold text-[#2F3847] text-center break-words">
        {select_merchandise.AdvertiserName}
      </div>
      <div className="font-poppins text-sm text-[#6F6F6F]">
        {select_merchandise.AccountCode}
      </div>
    </div>
  );

  const periodLines = (className) =>
    selected_dates.length > 0 ? (
      <div className={className}>
        {formatDatesNL(selected_dates)
          .split("\n")
          .map((line, index) => (
            <React.Fragment key={index}>
              {line}
              <br />
            </React.Fragment>
          ))}
      </div>
    ) : null;

  const renderStepContent = (stepID) => {
    switch (`${stepID}`) {
      case "1":
        return (
          <>
            <div className="text-2xl sm:text-4xl font-bold text-center font-poppins text-[#2F3847]">
              Digital Booking For
            </div>

            <div className="w-full">
              <Filter
                setFilterScreen={setFilterScreen}
                filter_screen={filter_screen}
                width={"800"}
              />
            </div>

            <div className="flex items-center justify-between gap-3 mt-3">
              <div className="font-poppins font-semibold text-lg md:text-2xl">
                Customers
              </div>
              {page_permission_customer?.create && (
                <button
                  onClick={() => setShowCreateMerchandise(true)}
                  className="bg-primary hover:bg-primary-dark text-white text-sm font-poppins px-5 sm:w-[220px] h-11 rounded-lg shadow-sm transition-colors whitespace-nowrap"
                  aria-label="Add New Customer"
                >
                  New Customer +
                </button>
              )}
            </div>

            <div className="w-full overflow-x-auto mt-3 rounded-xl border border-line">
              <table className="min-w-[640px] w-full table-fixed">
                <colgroup>
                  <col style={{ width: "10%" }} />
                  <col style={{ width: "40%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "30%" }} />
                </colgroup>
                <thead className="bg-surface">
                  <tr>
                    {["ID", "Customer Name", "Customer", "Contact Name"].map(
                      (t, i) => (
                        <th
                          key={t}
                          className={`px-4 py-4 border-b border-gray-300 leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider ${
                            i === 1 ? "text-left" : "text-center"
                          }`}
                        >
                          {t}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {merchandise.map((row) => {
                    const isSelected =
                      select_merchandise?.AdvertiserID === row?.AdvertiserID;
                    return (
                      <tr
                        key={row.AdvertiserID}
                        className={`h-[76px] cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-primary/15"
                            : "hover:bg-primary/5"
                        }`}
                        aria-selected={isSelected}
                        onClick={() => setSelectMerchandise(row)}
                      >
                        <td
                          className={`px-4 py-3 border-b border-gray-200 ${
                            isSelected ? "border-l-4 border-l-primary" : ""
                          }`}
                        >
                          <div className="font-poppins text-md flex justify-center">
                            {row.AdvertiserID}
                          </div>
                        </td>
                        <td className="px-4 py-3 border-b border-gray-200">
                          <div
                            className="font-poppins text-lg text-[#6425FE] truncate"
                            title={row.AdvertiserName}
                          >
                            {row.AdvertiserName}
                          </div>
                          <div className="font-poppins text-sm text-gray-500 truncate">
                            {row.AccountCode}
                          </div>
                        </td>
                        <td className="px-4 py-3 border-b border-gray-200">
                          <div className="flex items-center justify-center">
                            <img
                              loading="lazy"
                              className="w-[52px] h-[52px] rounded-md object-contain border border-gray-300"
                              src={logoSrc(row)}
                              alt={row.AdvertiserName}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3 border-b border-gray-200">
                          <div className="font-poppins text-lg text-center truncate">
                            {row.ContactName ? row.ContactName : "Not Set"}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        );
      case "2":
        return (
          <>
            <div className="text-center text-2xl sm:text-4xl font-poppins font-bold text-[#2F3847]">
              Booking Period
            </div>
            <div className="flex items-center justify-center gap-3 mt-5">
              <DatePicker
                selected={startDate}
                onChange={(date) => handleStartDate(date)}
                selectsStart
                startDate={startDate}
                endDate={endDate}
                placeholderText="Start Date"
                onCalendarClose={handleCalendarStartClose}
                dateFormat="dd/MM/yyyy"
                minDate={currentDate}
                showYearDropdown
                showMonthDropdown
                dropdownMode="select"
                popperContainer={portalToBody}
                className={dateInputCls}
              />
              <div className="font-poppins text-2xl text-[#6425FE]">-</div>
              <DatePicker
                selected={endDate}
                onChange={(date) => handleEndDate(date)}
                selectsEnd
                startDate={startDate}
                endDate={endDate}
                placeholderText="End Date"
                onCalendarClose={handleCalendarEndClose}
                dateFormat="dd/MM/yyyy"
                minDate={startDate || currentDate}
                showYearDropdown
                showMonthDropdown
                dropdownMode="select"
                popperContainer={portalToBody}
                className={dateInputCls}
              />
            </div>

            <div className="mt-6 w-full max-w-3xl mx-auto">
              <div className="flex items-center justify-center">
                <div className="flex items-center justify-evenly gap-4 sm:gap-12">
                  <FaAngleLeft
                    className="w-6 h-6 cursor-pointer"
                    onClick={getPrevMonth}
                  />
                  {monthsToDisplay.map((index) => {
                    const monthToShow = add(firstDayOfMonth, { months: index });
                    const isCurrentMonth =
                      differenceInMonths(monthToShow, firstDayOfMonth) === 0;
                    const textStyle = isCurrentMonth
                      ? "text-[#000000]"
                      : "text-[#AAAAAA]";

                    return (
                      <p
                        key={index}
                        className={`font-poppins text-sm sm:text-xl lg:text-2xl ${textStyle}`}
                      >
                        {format(monthToShow, "MMM yy")}
                      </p>
                    );
                  })}
                  <FaAngleRight
                    className="w-6 h-6 cursor-pointer"
                    onClick={getNextMonth}
                  />
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1.5 sm:gap-3 place-items-center mt-4">
                {days.map((day, idx) => (
                  <div key={idx} className="font-poppins text-xs sm:text-sm">
                    {capitalizeFirstLetter(day).slice(0, 3)}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5 sm:gap-3 mt-3">
                {daysInMonth.map((day, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleDateClick(day)}
                    className={colStartClasses[getDay(day)]}
                  >
                    <div
                      className={`cursor-pointer border border-gray-300 hover:border-[#6425FE] flex items-center rounded-md justify-center font-poppins h-9 sm:h-10 w-full hover:text-[#6425FE] ${
                        isSameMonth(day, today)
                          ? "text-gray-900"
                          : "text-gray-400"
                      }  ${
                        selected_dates.length > 0
                          ? ""
                          : isToday(day) && "bg-red-500 text-white"
                      } ${
                        selected_dates.some((date) => isSameDay(date, day))
                          ? "bg-[#6425FE] border-[#6425FE] text-white hover:text-white"
                          : ""
                      } shadow-sm`}
                    >
                      <div className="font-poppins text-sm sm:text-lg">
                        {format(day, "d")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {selected_dates.length > 0 && (
                <div className="mt-6 flex justify-center items-center text-center">
                  <div className="font-poppins text-[#7C7B7B]">
                    {`Your Booking Period: ${formatDates(selected_dates)}`}
                  </div>
                </div>
              )}
            </div>
          </>
        );
      case "3":
        return (
          <>
            <div className="text-center text-2xl sm:text-4xl font-poppins font-bold text-[#2F3847]">
              Enter Booking Detail
            </div>
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 items-start">
              <div className="p-2">{customerCard}</div>
              <Section className="lg:col-span-2">
                <Field label="Booking Name">
                  <input
                    onChange={(e) => setBookingName(e.target.value)}
                    value={booking_name ?? ""}
                    className={inputCls}
                    placeholder="Enter Booking Name"
                  />
                </Field>
                <Field label="Number of Slot">
                  <input
                    maxLength={3}
                    pattern="\d{3}"
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      if (value.length > 3) return;
                      setBookingSlot(value);
                    }}
                    value={booking_slot ?? ""}
                    type="number"
                    className={inputCls}
                    placeholder="Enter Number of Slot"
                  />
                  <div className="mt-1 font-poppins text-xs text-ink-soft">
                    {`** 1 Slot มีความยาว ${config} วินาที หากคลิปที่จะลงมีความยาว ${
                      config * 2
                    } วินาที จะต้องจอง 2 Slot **`}
                  </div>
                </Field>
                <Field label="Booking Period">
                  {selected_dates.length > 0 && (
                    <div className="font-poppins text-[#7C7B7B]">
                      <div>Your Booking Period:</div>
                      {periodLines("")}
                    </div>
                  )}
                </Field>
              </Section>
            </div>
          </>
        );
      case "4":
        return (
          <>
            <div className="text-center text-2xl sm:text-4xl font-poppins font-bold text-[#2F3847]">
              Digital Booking is Created
            </div>
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-center max-w-4xl mx-auto">
              <div className="p-2">{customerCard}</div>
              <Section>
                <div className="font-poppins font-bold text-2xl sm:text-3xl underline">
                  Booking Name
                </div>
                <div className="font-poppins font-bold text-xl sm:text-2xl break-words">
                  {booking_name}
                </div>
                <div className="font-poppins font-bold text-xl sm:text-2xl">
                  {booking_slot} Slot
                </div>
                {periodLines("font-poppins font-bold text-xl sm:text-2xl")}
                <div className="font-poppins font-bold text-2xl sm:text-3xl">
                  is Created
                </div>
              </Section>
            </div>
            <div className="mt-8 flex justify-center items-center">
              <button
                onClick={() => handleSaveBooking()}
                className="border-2 border-primary bg-primary hover:bg-primary-dark rounded-lg w-full sm:w-48 h-11 text-white font-poppins transition-colors"
              >
                OK
              </button>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  const textField = (label, value, setter, extra = {}) => (
    <Field label={label}>
      <input
        value={value ?? ""}
        onChange={(e) => setter(e.target.value)}
        className={inputCls}
        {...extra}
      />
    </Field>
  );

  return (
    <>
      <New_Booking_Steps_Modal
        title="New Digital Booking"
        onClose={() => setShowModalAddNewBooking(false)}
        options={STEP_OPTIONS}
        currentStep={parseInt(step)}
        handleNextStep={handleNextStep}
        handleBackStep={handleBackStep}
        setStep={setStep}
      >
        {renderStepContent(step)}
      </New_Booking_Steps_Modal>

      {showCreateMerchandise && (
        <Modal
          level={2}
          title="Create Customer"
          onClose={() => setShowCreateMerchandise(false)}
          footer={
            <button
              onClick={() => handleSaveMerchandise()}
              className="bg-primary hover:bg-primary-dark text-white font-bold w-full sm:w-[300px] h-[45px] rounded-lg font-poppins transition-colors"
            >
              Create
            </button>
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
            <Section title="Customer">
              {textField("Customer Name", merchandise_name, setMerchandiseName)}
              <div className="flex items-center justify-center">
                {preview_img ? (
                  <img
                    src={preview_img}
                    className="w-1/2 max-w-[250px] rounded-xl"
                  />
                ) : (
                  <div className="flex items-center justify-center border border-[#A9A9A9] w-[200px] h-[200px] sm:w-[250px] sm:h-[250px] rounded-lg">
                    <img src={Empty_Img} className="max-w-full max-h-full" />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-center">
                <button
                  onClick={() => handleButtonClick()}
                  className="bg-primary hover:bg-primary-dark text-white font-bold w-full sm:w-[300px] h-[45px] rounded-lg font-poppins transition-colors"
                >
                  Upload New Image
                </button>
                <input
                  type="file"
                  accept=".png, .jpg"
                  style={{ display: "none" }}
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
              </div>
              <div className="text-center font-poppins text-sm text-muted">
                Upload Customer logo to enhance BU presence
              </div>
            </Section>

            <div className="space-y-4 lg:space-y-6">
              <Section title="Contact Person">
                {textField("Full Name", contact_person_name, setContactPersonName)}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {textField("Department", contact_person_dep, setContactPersonDep)}
                  {textField("Position", contact_person_pos, setContactPersonPos)}
                  {textField("Email", contact_person_email, setContactPersonEmail)}
                  <Field label="Phone">
                    <input
                      value={contact_person_phone ?? ""}
                      type="number"
                      maxLength={10}
                      pattern="\d{10}"
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "");
                        if (value.length > 10) return;
                        setContactPersonPhone(value);
                      }}
                      className={inputCls}
                    />
                  </Field>
                </div>
              </Section>
              <Section title="Company Info for Quotation">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {textField("Company Name", company_name, setCompanyName)}
                  {textField("Company Phone", company_phone, setCompanyPhone)}
                  {textField("Tax ID", company_tax_id, setCompanyTaxId)}
                  {textField("Tax Address", company_tax_address, setCompanyTaxAddress)}
                </div>
                <div className="font-poppins text-sm text-muted">
                  Please provide details as they will be used in generating
                  quotations for your campaigns
                </div>
              </Section>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default New_Booking;
