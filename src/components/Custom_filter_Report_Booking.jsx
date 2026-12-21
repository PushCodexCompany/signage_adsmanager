import ReactDOM from "react-dom";
import React, { useState, useEffect } from "react";
import { IoIosArrowDown, IoIosClose, IoIosCalendar } from "react-icons/io";
import User from "../libs/admin";
import "../index.css";
import DatePicker from "react-datepicker";
import Swal from "sweetalert2";
import { format } from "date-fns";
import "./css/datepicker.css";

// ให้ปฏิทินของ date picker วาดที่ body เพื่อไม่ถูกตัดเมื่อแถว filter เลื่อนแนวนอน
const portalToBody = ({ children }) =>
  ReactDOM.createPortal(children, document.body);

const Custom_filter_Report_Booking = ({
  page_name,
  setFilterOptionScreen,
  filter_option_screen,
  setFilterTagScreen,
  filter_tag_screen,
  width,
  setFilterTag,
  filterTag,
  setFilterOption,
  filterOption,
  getReportData,
  setAllReportBookingPages,
  setReportStatusBooking,
  setStartDate,
  setEndDate,
  setStartDatePickers,
  setEndDatePickers,
  startDatePickers,
  endDatePickers,
  setDateTricker,
  date_tricker,
  setTotalPageBooking,
  setExportBookingData,
  setSearchTermBooking,
  searchTermBooking,
}) => {
  const { token } = User.getCookieData();
  //   const [filter, setFilter] = useState([]);
  const [all_filter_tag_data, setAllFilterTagData] = useState([]);
  const [all_filter_option_data, setAllFilterOptionData] = useState([]);

  useEffect(() => {
    getTagFilter();
    getOptionFilter();
  }, []);

  const getTagFilter = async () => {
    const {
      configuration: { pagetags },
    } = await User.getConfiguration(token);

    if (page_name) {
      const result = pagetags.find((page) => page.page === page_name);

      const data = await User.getCategorytags(token);
      const filteredData = data.filter((item) =>
        result.tags.includes(Number(item.TagCategoryID))
      );

      setAllFilterTagData(filteredData);
    } else {
      setAllFilterTagData([]);
    }
  };

  const getOptionFilter = async () => {
    const {
      configuration: { pagefilters },
    } = await User.getConfiguration(token);
    if (page_name) {
      const result = pagefilters.find((page) => page.page === page_name);
      setAllFilterOptionData(result.options);
    } else {
      setAllFilterOptionData([]);
    }
  };

  const handleStatusTagChange = async (event) => {
    const selectedValue = event.target.value;
    const [tagID, tagName] = selectedValue.split("!");

    if (selectedValue === "0") {
      alert("Please select a valid status.");
    } else {
      setFilterTag((prevFilter) => {
        if (prevFilter.includes(tagName)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, tagName]; // Add the selected value to the filter state
        }
      });

      setFilterTagScreen((prevFilter) => {
        if (prevFilter.includes(tagID)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, tagID]; // Add the selected value to the filter state
        }
      });

      if (filter_tag_screen.length > 0) {
        const output = [...filter_tag_screen, tagID].join(",");
        let obj;

        if (filter_option_screen.length > 0) {
          if (date_tricker) {
            obj = {
              tagids: output,
              optionkey: {
                filterfields: filter_option_screen.join(","),
                startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
                endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
              },
            };
          } else {
            obj = {
              tagids: output,
              optionkey: {
                filterfields: filter_option_screen.join(","),
              },
            };
          }
        } else {
          if (date_tricker) {
            obj = {
              tagids: output,
              optionkey: {
                startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
                endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
              },
            };
          } else {
            obj = {
              tagids: output,
            };
          }
        }

        if (page_name === "dashBookingRpt") {
          let data;
          if (searchTermBooking === null) {
            data = await User.getDashboardBooking(token, 1, obj);
          } else {
            data = await User.getDashboardBooking(
              token,
              1,
              obj,
              searchTermBooking
            );
          }

          if (data.code === 200) {
            setReportStatusBooking(data.booking);
            setExportBookingData(data.booking);
            if (data.pagination.length > 0) {
              setAllReportBookingPages(data.pagination[0].totalpage);
              setTotalPageBooking(data.pagination[0].totalpage);
            }
          }
        }
      } else {
        //  1 filter
        let obj;
        if (filter_option_screen.length > 0) {
          if (date_tricker) {
            obj = {
              tagids: tagID,
              optionkey: {
                filterfields: filter_option_screen.join(","),
                startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
                endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
              },
            };
          } else {
            obj = {
              tagids: tagID,
              optionkey: {
                filterfields: filter_option_screen.join(","),
              },
            };
          }
        } else {
          if (date_tricker) {
            obj = {
              tagids: tagID,
              optionkey: {
                startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
                endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
              },
            };
          } else {
            obj = {
              tagids: tagID,
            };
          }
        }

        if (page_name === "dashBookingRpt") {
          let data;

          if (searchTermBooking === null) {
            data = await User.getDashboardBooking(token, 1, obj);
          } else {
            data = await User.getDashboardBooking(
              token,
              1,
              obj,
              searchTermBooking
            );
          }
          if (data.code === 200) {
            setReportStatusBooking(data.booking);
            setExportBookingData(data.booking);
            if (data.pagination.length > 0) {
              setAllReportBookingPages(data.pagination[0].totalpage);
              setTotalPageBooking(data.pagination[0].totalpage);
            }
          }
        }
      }

      event.target.value = "";
    }
  };

  const handleStatusOptionChange = async (event) => {
    const selectedValue = event.target.value;
    const [tagID, tagName] = selectedValue.split("!");

    if (selectedValue === "0") {
      alert("Please select a valid status.");
    } else {
      const result = all_filter_option_data
        .map((option) => option.optionvalue) // Get the optionvalue arrays
        .flat() // Flatten the nested arrays into a single array
        .find((option) => option.text === tagName); // Find the object where text matches

      const value = result ? result.value : null;

      setFilterOption((prevFilter) => {
        if (prevFilter.includes(tagName)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, tagName]; // Add the selected value to the filter state
        }
      });
      setFilterOptionScreen((prevFilter) => {
        if (prevFilter.includes(`${tagID}-${value}`)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, `${tagID}-${value}`]; // Add the selected value to the filter state
        }
      });
      if (filter_option_screen.length > 0) {
        const output = [...filter_option_screen, `${tagID}-${value}`].join(",");
        let obj;
        if (filter_tag_screen.length > 0) {
          if (date_tricker) {
            obj = {
              tagids: filter_tag_screen,
              optionkey: {
                filterfields: output,
                startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
                endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
              },
            };
          } else {
            obj = {
              tagids: filter_tag_screen,
              optionkey: {
                filterfields: output,
              },
            };
          }
        } else {
          if (date_tricker) {
            obj = {
              optionkey: {
                filterfields: output,
                startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
                endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
              },
            };
          } else {
            obj = {
              optionkey: {
                filterfields: output,
              },
            };
          }
        }

        if (page_name === "dashBookingRpt") {
          let data;
          if (searchTermBooking === null) {
            data = await User.getDashboardBooking(token, 1, obj);
          } else {
            data = await User.getDashboardBooking(
              token,
              1,
              obj,
              searchTermBooking
            );
          }
          if (data.code === 200) {
            setReportStatusBooking(data.booking);
            setExportBookingData(data.booking);
            if (data.pagination.length > 0) {
              setAllReportBookingPages(data.pagination[0].totalpage);
              setTotalPageBooking(data.pagination[0].totalpage);
            }
          }
        }
      } else {
        let obj;
        if (filter_tag_screen.length > 0) {
          if (date_tricker) {
            obj = {
              tagids: filter_tag_screen,
              optionkey: {
                filterfields: `${tagID}-${value}`,
                startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
                endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
              },
            };
          } else {
            obj = {
              tagids: filter_tag_screen,
              optionkey: {
                filterfields: `${tagID}-${value}`,
              },
            };
          }
        } else {
          if (date_tricker) {
            obj = {
              optionkey: {
                filterfields: `${tagID}-${value}`,
                startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
                endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
              },
            };
          } else {
            obj = {
              optionkey: {
                filterfields: `${tagID}-${value}`,
              },
            };
          }
        }

        if (page_name === "dashBookingRpt") {
          let data;
          if (searchTermBooking === null) {
            data = await User.getDashboardBooking(token, 1, obj);
          } else {
            data = await User.getDashboardBooking(
              token,
              1,
              obj,
              searchTermBooking
            );
          }
          if (data.code === 200) {
            setReportStatusBooking(data.booking);
            setExportBookingData(data.booking);
            if (data.pagination.length > 0) {
              setAllReportBookingPages(data.pagination[0].totalpage);
              setTotalPageBooking(data.pagination[0].totalpage);
            }
          }
        }
      }

      event.target.value = "";
    }
  };

  const removeTagFilter = async (event, index) => {
    const selectedValue = `${filter_tag_screen[index]}!${event}`;
    const [tagID, tagName] = selectedValue.split("!");
    const updatedFilterOutSide = filter_tag_screen.filter(
      (value) => value !== tagID
    );

    const updatedFilterInside = filterTag.filter((value) => value !== tagName);
    setFilterTag(updatedFilterInside);
    setFilterTagScreen(updatedFilterOutSide);

    const updatedFilterScreen = filter_tag_screen.filter(
      (item) => item !== tagID
    );

    if (updatedFilterScreen.length > 0 || filter_option_screen.length > 0) {
      // any left
      let obj;

      if (updatedFilterScreen.length > 0 && filter_option_screen.length > 0) {
        if (date_tricker) {
          obj = {
            tagids: updatedFilterScreen,
            optionkey: {
              filterfields: filter_option_screen.join(","),
              startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
              endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
            },
          };
        } else {
          obj = {
            tagids: updatedFilterScreen,
            optionkey: {
              filterfields: filter_option_screen.join(","),
            },
          };
        }
      } else if (
        updatedFilterScreen.length > 0 &&
        filter_option_screen.length <= 0
      ) {
        if (date_tricker) {
          obj = {
            tagids: updatedFilterScreen,
            optionkey: {
              startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
              endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
            },
          };
        } else {
          obj = {
            tagids: updatedFilterScreen,
          };
        }
      } else if (
        updatedFilterScreen.length <= 0 &&
        filter_option_screen.length > 0
      ) {
        if (date_tricker) {
          obj = {
            optionkey: {
              filterfields: filter_option_screen.join(","),
              startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
              endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
            },
          };
        } else {
          obj = {
            optionkey: {
              filterfields: filter_option_screen.join(","),
            },
          };
        }
      }

      if (page_name === "dashBookingRpt") {
        let data;
        if (searchTermBooking === null) {
          data = await User.getDashboardBooking(token, 1, obj);
        } else {
          data = await User.getDashboardBooking(
            token,
            1,
            obj,
            searchTermBooking
          );
        }
        if (data.code === 200) {
          setReportStatusBooking(data.booking);
          setExportBookingData(data.booking);
          if (data.pagination.length > 0) {
            setAllReportBookingPages(data.pagination[0].totalpage);
            setTotalPageBooking(data.pagination[0].totalpage);
          }
        }
      }
    } else {
      // no filter left
      if (page_name === "dashBookingRpt") {
        getReportData("clear");
      }
    }
  };

  const removeOptionFilter = async (event, index) => {
    const selectedValue = `${filter_option_screen[index]}!${event}`;
    const [tagID, value] = selectedValue.split("!");
    const updatedFilterOutSide = filter_option_screen.filter(
      (value) => value !== tagID
    );
    const updatedFilterInside = filterOption.filter(
      (option) => option !== value
    );

    setFilterOption(updatedFilterInside);
    setFilterOptionScreen(updatedFilterOutSide);
    const updatedFilterScreen = filter_option_screen.filter(
      (item) => item !== tagID
    );

    if (updatedFilterScreen.length > 0 || filter_tag_screen.length > 0) {
      // any left
      let obj;

      if (updatedFilterScreen.length > 0 && filter_tag_screen.length > 0) {
        if (date_tricker) {
          obj = {
            tagids: filter_tag_screen,
            optionkey: {
              filterfields: updatedFilterScreen.join(","),
              startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
              endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
            },
          };
        } else {
          obj = {
            tagids: filter_tag_screen,
            optionkey: {
              filterfields: updatedFilterScreen.join(","),
            },
          };
        }
      } else if (
        updatedFilterScreen.length > 0 &&
        filter_tag_screen.length <= 0
      ) {
        if (date_tricker) {
          obj = {
            optionkey: {
              filterfields: updatedFilterScreen.join(","),
              startDate: format(new Date(startDatePickers), "yyyy-MM-dd"),
              endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
            },
          };
        } else {
          obj = {
            optionkey: {
              filterfields: updatedFilterScreen.join(","),
            },
          };
        }
      } else if (
        updatedFilterScreen.length <= 0 &&
        filter_tag_screen.length > 0
      ) {
        if (date_tricker) {
          obj = {
            tagids: filter_tag_screen,
            optionkey: {
              endDate: format(new Date(endDatePickers), "yyyy-MM-dd"),
            },
          };
        } else {
          obj = {
            tagids: filter_tag_screen,
          };
        }
      }

      if (page_name === "dashBookingRpt") {
        let data;
        if (searchTermBooking === null) {
          data = await User.getDashboardBooking(token, 1, obj);
        } else {
          data = await User.getDashboardBooking(
            token,
            1,
            obj,
            searchTermBooking
          );
        }
        if (data.code === 200) {
          setReportStatusBooking(data.booking);
          setExportBookingData(data.booking);
          if (data.pagination.length > 0) {
            setAllReportBookingPages(data.pagination[0].totalpage);
            setTotalPageBooking(data.pagination[0].totalpage);
          }
        }
      }
    } else {
      // no filter left
      if (page_name === "dashBookingRpt") {
        getReportData("clear");
      }
    }
  };

  const clearFilter = () => {
    setFilterTag([]);
    setFilterOption([]);
    setFilterTagScreen([]);
    setFilterOptionScreen([]);
    setStartDatePickers(new Date());
    setEndDatePickers(new Date());
    setDateTricker(false);
    if (page_name === "dashBookingRpt") {
      getReportData("clear");
    }
  };

  const handleStartDateChange = async (date) => {
    if (date <= endDatePickers) {
      setStartDatePickers(date);
      setStartDate(date);

      let filtertag = filter_tag_screen.join(",");
      let filteroption = filter_option_screen.join(",");

      // const output = [...filter_screen].join(",");
      const formattedStartDate = format(new Date(date), "yyyy-MM-dd");
      const formattedEndDate = format(new Date(endDatePickers), "yyyy-MM-dd");
      let obj;
      if (filtertag || filteroption) {
        if (filtertag && filteroption) {
          obj = {
            tagids: filtertag,
            optionkey: {
              filterfields: filteroption,
              startDate: formattedStartDate,
              endDate: formattedEndDate,
            },
          };
        } else if (filtertag) {
          obj = {
            tagids: filtertag,
            optionkey: {
              startDate: formattedStartDate,
              endDate: formattedEndDate,
            },
          };
        } else if (filteroption) {
          obj = {
            optionkey: {
              filterfields: filteroption,
              startDate: formattedStartDate,
              endDate: formattedEndDate,
            },
          };
        }
      } else {
        obj = {
          optionkey: {
            startDate: formattedStartDate,
            endDate: formattedEndDate,
          },
        };
      }
      if (page_name === "dashBookingRpt") {
        setDateTricker(true);
        let data;
        if (searchTermBooking === null) {
          data = await User.getDashboardBooking(token, 1, obj);
        } else {
          data = await User.getDashboardBooking(
            token,
            1,
            obj,
            searchTermBooking
          );
        }
        if (data.code === 200) {
          setReportStatusBooking(data.booking);
          setExportBookingData(data.booking);
          if (data.pagination.length > 0) {
            setAllReportBookingPages(data.pagination[0].totalpage);
            setTotalPageBooking(data.pagination[0].totalpage);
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

      let filtertag = filter_tag_screen.join(",");
      let filteroption = filter_option_screen.join(",");

      const formattedStartDate = format(
        new Date(startDatePickers),
        "yyyy-MM-dd"
      );
      const formattedEndDate = format(new Date(date), "yyyy-MM-dd");

      let obj;

      if (filtertag || filteroption) {
        if (filtertag && filteroption) {
          obj = {
            tagids: filtertag,
            optionkey: {
              filterfields: filteroption,
              startDate: formattedStartDate,
              endDate: formattedEndDate,
            },
          };
        } else if (filtertag) {
          obj = {
            tagids: filtertag,
            optionkey: {
              startDate: formattedStartDate,
              endDate: formattedEndDate,
            },
          };
        } else if (filteroption) {
          obj = {
            optionkey: {
              filterfields: filteroption,
              startDate: formattedStartDate,
              endDate: formattedEndDate,
            },
          };
        }
      } else {
        obj = {
          optionkey: {
            startDate: formattedStartDate,
            endDate: formattedEndDate,
          },
        };
      }

      if (page_name === "dashBookingRpt") {
        setDateTricker(true);
        let data;
        if (searchTermBooking === null) {
          data = await User.getDashboardBooking(token, 1, obj);
        } else {
          data = await User.getDashboardBooking(
            token,
            1,
            obj,
            searchTermBooking
          );
        }
        // console.log(data);
        if (data.code === 200) {
          setReportStatusBooking(data.booking);
          setExportBookingData(data.booking);
          if (data.pagination.length > 0) {
            setAllReportBookingPages(data.pagination[0].totalpage);
            setTotalPageBooking(data.pagination[0].totalpage);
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
      <div className="flex flex-nowrap items-center gap-2 sm:gap-3 pt-3 pb-3 overflow-x-auto custom-scrollbar">
        {all_filter_tag_data.length > 0 &&
          all_filter_tag_data.map((items, index) => (
            <div
              key={index}
              className="relative w-[160px] sm:w-[200px] shrink-0"
            >
              <select
                name={items.TagCategoryName}
                id={items.TagCategoryName}
                aria-label={items.TagCategoryName}
                value=""
                onChange={handleStatusTagChange}
                className={selectCls}
              >
                <option value="" disabled hidden>
                  {items.TagCategoryName}
                </option>
                {items.tags.map((tag) => (
                  <option key={tag.TagID} value={`${tag.TagID}!${tag.TagName}`}>
                    {tag.TagName}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <IoIosArrowDown size={16} className="text-primary" />
              </div>
            </div>
          ))}
        {all_filter_option_data.length > 0 &&
          all_filter_option_data.map((items) => (
            <div
              key={items.optionname}
              className="relative w-[160px] sm:w-[200px] shrink-0"
            >
              <select
                name={items.optionname}
                id={items.optionname}
                aria-label={items.optionname}
                value=""
                onChange={handleStatusOptionChange}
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
        {page_name === "dashBookingRpt" && (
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

      {(filterTag.length > 0 || filterOption.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 pb-3">
          {filterTag.map((items, index) => (
            <button
              key={`tag-${index}`}
              type="button"
              onClick={() => removeTagFilter(items, index)}
              className="inline-flex items-center gap-1 pl-3 pr-2 py-1 rounded-full bg-primary/10 text-primary-dark hover:bg-primary/20 font-poppins text-sm transition-colors"
            >
              {items}
              <IoIosClose size={20} className="text-primary" />
            </button>
          ))}
          {filterOption.map((items, index) => (
            <button
              key={`opt-${index}`}
              type="button"
              onClick={() => removeOptionFilter(items, index)}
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
    </>
  );
};

export default Custom_filter_Report_Booking;
