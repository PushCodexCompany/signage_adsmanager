import ReactDOM from "react-dom";
import React, { useState, useEffect } from "react";
import { IoIosArrowDown, IoIosClose, IoIosCalendar } from "react-icons/io";
import User from "../libs/admin";
import "../index.css";
import DatePicker from "react-datepicker";
import Swal from "sweetalert2";
import { format } from "date-fns";
// ให้ปฏิทินของ date picker วาดที่ body เพื่อไม่ถูกตัดเมื่อแถว filter เลื่อนแนวนอน
const portalToBody = ({ children }) =>
  ReactDOM.createPortal(children, document.body);

const Custom_Filter = ({
  filter_screen,
  setFilterScreen,
  width,
  page_name,
  getLogData,
  setLogData,
  setAllPages,
  setStartDate,
  setEndDate,
  getMediaLibralyData,
  setMediaLibralyData,
  fetchUsersList,
  setUserLists,
  setExportData,
  setTotalPage,
  setFact_changeDate,
}) => {
  const { token } = User.getCookieData();
  const [filter, setFilter] = useState([]);
  const [all_filter_data, SetAllFilterData] = useState([]);
  const [startDatePickers, setStartDatePickers] = useState(new Date());
  const [endDatePickers, setEndDatePickers] = useState(new Date());

  useEffect(() => {
    getFilter();
  }, []);

  const getFilter = async () => {
    const {
      configuration: { pagefilters },
    } = await User.getConfiguration(token);
    if (page_name) {
      const result = pagefilters.find((page) => page.page === page_name);
      SetAllFilterData(result.options);
    } else {
      SetAllFilterData([]);
    }
  };

  const handleStatusChange = async (event) => {
    const selectedValue = event.target.value;
    const [tagID, tagName] = selectedValue.split("!");
    if (selectedValue === "0") {
      alert("Please select a valid status.");
    } else {
      setFilter((prevFilter) => {
        if (prevFilter.includes(tagName)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, tagName]; // Add the selected value to the filter state
        }
      });

      const result = all_filter_data
        .map((option) => option.optionvalue) // Get the optionvalue arrays
        .flat() // Flatten the nested arrays into a single array
        .find((option) => option.text === tagName); // Find the object where text matches

      const value = result ? result.value : null;

      setFilterScreen((prevFilter) => {
        if (prevFilter.includes(`${tagID}-${tagName}`)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, `${tagID}-${value}`]; // Add the selected value to the filter state
        }
      });

      if (filter_screen.length > 0) {
        // more than 1 filter
        const output = [...filter_screen, `${tagID}-${value}`].join(",");
        const formattedStartDate = format(
          new Date(startDatePickers),
          "yyyy-MM-dd"
        );
        const formattedEndDate = format(new Date(endDatePickers), "yyyy-MM-dd");

        if (page_name === "actLog") {
          const obj = {
            filterfields: output,
            startDate: formattedStartDate,
            endDate: formattedEndDate,
          };

          const data = await User.getActivitylog(
            token,
            1,
            "",
            JSON.stringify(obj)
          );
          if (data.code === 200) {
            setLogData(data.activitylog);
            setExportData(data.activitylog);
            if (data.pagination.length > 0) {
              setTotalPage(data.pagination[0].totalpage);
              setAllPages(data.pagination[0].totalpage);
            }
          }
        } else if (page_name === "mdLib") {
          const obj = {
            filterfields: output,
          };

          const data = await User.getMedias(token, 1, "", JSON.stringify(obj));
          if (data.code === 200) {
            setMediaLibralyData(data.media);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
            }
          }
        } else if (page_name === "userMgt") {
          const obj = {
            filterfields: output,
          };

          const data = await User.getUsersList(
            token,
            1,
            "",
            JSON.stringify(obj)
          );
          if (data.code === 200) {
            setUserLists(data.users);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
            }
          }
        }
      } else {
        //  1 filter

        if (page_name === "actLog") {
          const formattedStartDate = format(
            new Date(startDatePickers),
            "yyyy-MM-dd"
          );
          const formattedEndDate = format(
            new Date(endDatePickers),
            "yyyy-MM-dd"
          );

          const obj = {
            filterfields: `${tagID}-${value}`,
            startDate: formattedStartDate,
            endDate: formattedEndDate,
          };

          const data = await User.getActivitylog(
            token,
            1,
            "",
            JSON.stringify(obj)
          );
          if (data.code === 200) {
            setLogData(data.activitylog);
            setExportData(data.activitylog);
            if (data.pagination.length > 0) {
              setTotalPage(data.pagination[0].totalpage);
              setAllPages(data.pagination[0].totalpage);
            }
          }
        } else if (page_name === "mdLib") {
          const obj = {
            filterfields: `${tagID}-${value}`,
          };
          const data = await User.getMedias(token, 1, "", JSON.stringify(obj));
          if (data.code === 200) {
            setMediaLibralyData(data.media);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
            }
          }
        } else if (page_name === "userMgt") {
          const obj = {
            filterfields: `${tagID}-${value}`,
          };
          const data = await User.getUsersList(
            token,
            1,
            "",
            JSON.stringify(obj)
          );
          if (data.code === 200) {
            setUserLists(data.users);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
            }
          }
        }
      }

      event.target.value = "";
    }
  };

  const removeFilter = async (event, index) => {
    const selectedValue = `${filter_screen[index]}!${event}`;
    const [tagID, value] = selectedValue.split("!");

    const updatedFilterOutSide = filter_screen.filter(
      (value) => value !== tagID
    );
    const updatedFilterInside = filter.filter((option) => option !== value);

    setFilter(updatedFilterInside);
    setFilterScreen(updatedFilterOutSide);

    const updatedFilterScreen = filter_screen.filter((item) => item !== tagID);
    if (updatedFilterScreen.length > 0) {
      // any left

      if (page_name === "actLog") {
        const formattedStartDate = format(
          new Date(startDatePickers),
          "yyyy-MM-dd"
        );
        const formattedEndDate = format(new Date(endDatePickers), "yyyy-MM-dd");

        const obj = {
          filterfields: updatedFilterScreen.join(","),
          startDate: formattedStartDate,
          endDate: formattedEndDate,
        };
        const data = await User.getActivitylog(
          token,
          1,
          "",
          JSON.stringify(obj)
        );
        if (data.code === 200) {
          setLogData(data.activitylog);
          setExportData(data.activitylog);
          if (data.pagination.length > 0) {
            setTotalPage(data.pagination[0].totalpage);
            setAllPages(data.pagination[0].totalpage);
          }
        }
      } else if (page_name === "mdLib") {
        const obj = {
          filterfields: updatedFilterScreen.join(","),
        };
        const data = await User.getMedias(token, 1, "", JSON.stringify(obj));
        if (data.code === 200) {
          setMediaLibralyData(data.media);
          if (data.pagination.length > 0) {
            setAllPages(data.pagination[0].totalpage);
          }
        }
      } else if (page_name === "userMgt") {
        const obj = {
          filterfields: updatedFilterScreen.join(","),
        };
        const data = await User.getUsersList(token, 1, "", JSON.stringify(obj));
        if (data.code === 200) {
          setUserLists(data.users);
          if (data.pagination.length > 0) {
            setAllPages(data.pagination[0].totalpage);
          }
        }
      }
    } else {
      // no filter left
      if (page_name === "actLog") {
        getLogData();
      } else if (page_name === "mdLib") {
        getMediaLibralyData();
      } else if (page_name === "userMgt") {
        fetchUsersList();
      }
    }
  };

  const clearFilter = () => {
    setFilter([]);
    setFilterScreen([]);

    if (page_name === "actLog") {
      getLogData();
    } else if (page_name === "mdLib") {
      getMediaLibralyData();
    } else if (page_name === "userMgt") {
      fetchUsersList();
    }
  };

  const handleStartDateChange = async (date) => {
    if (date <= endDatePickers) {
      setStartDatePickers(date);
      setStartDate(date);
      const output = [...filter_screen].join(",");
      const formattedStartDate = format(new Date(date), "yyyy-MM-dd");
      const formattedEndDate = format(new Date(endDatePickers), "yyyy-MM-dd");
      const obj = {
        filterfields: output,
        startDate: formattedStartDate,
        endDate: formattedEndDate,
      };
      if (page_name === "actLog") {
        setFact_changeDate(true);
        const data = await User.getActivitylog(
          token,
          1,
          "",
          JSON.stringify(obj)
        );
        if (data.code === 200) {
          setLogData(data.activitylog);
          setExportData(data.activitylog);
          if (data.pagination.length > 0) {
            setTotalPage(data.pagination[0].totalpage);
            setAllPages(data.pagination[0].totalpage);
          }
        }
      }
    } else {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "วันที่เริ่มต้นไม่สามารถน้อยกว่าวันสิ้นสุดได้ ...",
      });
      return;
    }
  };

  const handleEndDateChange = async (date) => {
    if (date >= startDatePickers) {
      setEndDatePickers(date);
      setEndDate(date);
      const output = [...filter_screen].join(",");
      const formattedStartDate = format(
        new Date(startDatePickers),
        "yyyy-MM-dd"
      );
      const formattedEndDate = format(new Date(date), "yyyy-MM-dd");
      const obj = {
        filterfields: output,
        startDate: formattedStartDate,
        endDate: formattedEndDate,
      };

      if (page_name === "actLog") {
        setFact_changeDate(true);
        const data = await User.getActivitylog(
          token,
          1,
          "",
          JSON.stringify(obj)
        );
        if (data.code === 200) {
          setLogData(data.activitylog);
          setExportData(data.activitylog);
          if (data.pagination.length > 0) {
            setTotalPage(data.pagination[0].totalpage);
            setAllPages(data.pagination[0].totalpage);
          }
        }
      }
    } else {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "วันที่สิ้นสุดไม่สามารถน้อยกว่าวันเริ่มต้นได้ ...",
      });
      return;
    }
  };

  const selectCls =
    "block appearance-none w-full h-10 bg-white text-sm border border-gray-300 rounded-lg pl-3 pr-9 font-poppins text-ink shadow-sm cursor-pointer hover:border-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition";

  return (
    <>
      {/* Select Menu */}
      <div className={`flex flex-nowrap items-center gap-2 sm:gap-3 pt-3 pb-3 overflow-x-auto custom-scrollbar`}>
        {all_filter_data.length > 0 &&
          all_filter_data.map((items) => (
            <div
              key={items.optionname}
              className="relative w-[160px] sm:w-[200px] shrink-0"
            >
              <select
                name={items.optionname}
                id={items.optionname}
                aria-label={items.optionname}
                value=""
                onChange={handleStatusChange}
                className={selectCls}
              >
                <option value="" disabled hidden>
                  {items.optionname}
                </option>
                {items.optionvalue.map((items2) => (
                  <option
                    key={`${items.optionkey}!${items2.text}`}
                    value={`${items.optionkey}!${items2.text}`}
                  >
                    {items2.text}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <IoIosArrowDown size={16} className="text-primary" />
              </div>
            </div>
          ))}

        {page_name === "actLog" && (
          <>
            <div className="relative w-[160px] sm:w-[200px] shrink-0">
              <DatePicker
                selected={startDatePickers}
                selectsStart
                startDate={new Date()}
                dateFormat="dd-MM-yyyy"
                onChange={(date) => handleStartDateChange(date)}
                wrapperClassName="w-full"
                popperContainer={portalToBody}
                className={selectCls}
              />
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <IoIosCalendar size={16} className="text-primary" />
              </div>
            </div>
            <div className="text-muted font-poppins shrink-0">–</div>
            <div className="relative w-[160px] sm:w-[200px] shrink-0">
              <DatePicker
                selected={endDatePickers}
                selectsStart
                startDate={new Date()}
                dateFormat="dd-MM-yyyy"
                onChange={(date) => handleEndDateChange(date)}
                wrapperClassName="w-full"
                popperContainer={portalToBody}
                className={selectCls}
              />
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <IoIosCalendar size={16} className="text-primary" />
              </div>
            </div>
          </>
        )}
      </div>
      {/* Select Menu */}

      {/* Filter chips */}
      {filter && filter.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-4 pb-3">
          {filter.map((items, index) => (
            <button
              key={index}
              type="button"
              onClick={() => removeFilter(items, index)}
              className="inline-flex items-center gap-1 pl-3 pr-2 py-1 rounded-full bg-primary/10 text-primary-dark hover:bg-primary/20 font-poppins text-sm transition-colors"
            >
              {items}
              <IoIosClose size={20} className="text-primary" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => clearFilter()}
            className="px-3 py-1 rounded-full bg-primary hover:bg-primary-dark text-white font-poppins text-sm transition-colors"
          >
            Clear All
          </button>
        </div>
      )}
      {/* Filter chips */}
    </>
  );
};

export default Custom_Filter;
