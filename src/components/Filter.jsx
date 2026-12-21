import React, { useState, useEffect } from "react";
import { IoIosArrowDown, IoIosClose } from "react-icons/io";
import User from "../libs/admin";
import "../index.css";

const Filter = ({
  filter_screen,
  setFilterScreen,
  width,
  page_name,
  setBookingData,
  setAllPages,
  getBookingData,
  setScreensData,
  fetchScreenData,
  getLogData,
  setLogData,
  setExportData,
  setTotalPage,
}) => {
  const { token } = User.getCookieData();
  const [filter, setFilter] = useState([]);
  const [all_filter_data, SetAllFilterData] = useState([]);

  useEffect(() => {
    getFilter();
  }, []);

  const getFilter = async () => {
    const {
      configuration: { pagetags },
    } = await User.getConfiguration(token);

    if (page_name) {
      const result = pagetags.find((page) => page.page === page_name);

      const data = await User.getCategorytags(token);
      const filteredData = data.filter((item) =>
        result.tags.includes(Number(item.TagCategoryID))
      );

      SetAllFilterData(filteredData);
    } else {
      SetAllFilterData([]);
    }
  };

  const handleStatusChange = async (event, type) => {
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

      setFilterScreen((prevFilter) => {
        if (prevFilter.includes(tagID)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, tagID]; // Add the selected value to the filter state
        }
      });

      if (filter_screen.length > 0) {
        // more than 1 filter
        const output = [...filter_screen, tagID].join(",");

        const obj = {
          tagids: output,
        };

        if (page_name === "digiBookingMgt") {
          const data = await User.getBooking(token, 1, "", obj);
          if (data.code === 200) {
            setBookingData(data.booking);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
            }
          }
        } else if (page_name === "digiScrnMgt") {
          const data = await User.getScreenList(token, 1, "", obj);
          if (data.code === 200) {
            setScreensData(data.screens);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
            }
          }
        } else if (page_name === "scrLog") {
          const data = await User.getScreenlog(token, 1, "", obj);
          if (data.code === 200) {
            setLogData(data.screenlog);
            setExportData(data.screenlog);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
              setTotalPage(data.pagination[0].totalpage);
            }
          }
        }
      } else {
        //  1 filter
        const obj = {
          tagids: tagID,
        };

        if (page_name === "digiBookingMgt") {
          const data = await User.getBooking(token, 1, "", obj);
          if (data.code === 200) {
            setBookingData(data.booking);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
            }
          }
        } else if (page_name === "digiScrnMgt") {
          const data = await User.getScreenList(token, 1, "", obj);
          if (data.code === 200) {
            setScreensData(data.screens);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
            }
          }
        } else if (page_name === "scrLog") {
          const data = await User.getScreenlog(token, 1, "", obj);
          if (data.code === 200) {
            setLogData(data.screenlog);
            setExportData(data.screenlog);
            if (data.pagination.length > 0) {
              setAllPages(data.pagination[0].totalpage);
              setTotalPage(data.pagination[0].totalpage);
            }
          }
        }
      }

      event.target.value = "";
    }
  };

  const removeFilter = async (event, index) => {
    const selectedValue = `${filter_screen[index]}!${event}`;
    const [tagID, tagName] = selectedValue.split("!");

    const updatedFilterOutSide = filter_screen.filter(
      (value) => value !== tagID
    );
    const updatedFilterInside = filter.filter((value) => value !== tagName);

    setFilter(updatedFilterInside);
    setFilterScreen(updatedFilterOutSide);

    const updatedFilterScreen = filter_screen.filter((item) => item !== tagID);

    if (updatedFilterScreen.length > 0) {
      // any left
      const obj = {
        tagids: updatedFilterScreen,
      };

      if (page_name === "digiBookingMgt") {
        const data = await User.getBooking(token, 1, "", obj);
        if (data.code === 200) {
          setBookingData(data.booking);
          if (data.pagination.length > 0) {
            setAllPages(data.pagination[0].totalpage);
          }
        }
      } else if (page_name === "digiScrnMgt") {
        const data = await User.getScreenList(token, 1, "", obj);
        if (data.code === 200) {
          setScreensData(data.screens);
          if (data.pagination.length > 0) {
            setAllPages(data.pagination[0].totalpage);
          }
        }
      } else if (page_name === "scrLog") {
        const data = await User.getScreenlog(token, 1, "", obj);
        if (data.code === 200) {
          setLogData(data.screenlog);
          setExportData(data.screenlog);
          if (data.pagination.length > 0) {
            setAllPages(data.pagination[0].totalpage);
            setTotalPage(data.pagination[0].totalpage);
          }
        }
      }
    } else {
      // no filter left
      if (page_name === "digiBookingMgt") {
        getBookingData();
      } else if (page_name === "digiScrnMgt") {
        fetchScreenData();
      } else if (page_name === "scrLog") {
        getLogData();
      }
    }
  };

  const clearFilter = () => {
    setFilter([]);
    setFilterScreen([]);

    if (page_name === "digiBookingMgt") {
      getBookingData();
    } else if (page_name === "digiScrnMgt") {
      fetchScreenData();
    } else if (page_name === "scrLog") {
      getLogData();
    }
  };

  const selectCls =
    "block appearance-none w-full h-10 bg-white text-sm border border-gray-300 rounded-lg pl-3 pr-9 font-poppins text-ink shadow-sm cursor-pointer hover:border-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition";

  return (
    <>
      {/* Select Menu */}
      <div className="flex flex-nowrap items-center gap-2 sm:gap-3 pt-3 pb-3 overflow-x-auto custom-scrollbar">
        {all_filter_data.length > 0 &&
          all_filter_data.map((items, index) => (
            <div
              key={items.TagCategoryName || index}
              className="relative w-[160px] sm:w-[200px] shrink-0"
            >
              <select
                name={items.TagCategoryName}
                id={items.TagCategoryName}
                aria-label={items.TagCategoryName}
                value=""
                onChange={(e) => handleStatusChange(e)}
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

export default Filter;
