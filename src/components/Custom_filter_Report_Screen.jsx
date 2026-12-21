import React, { useState, useEffect } from "react";
import { IoIosArrowDown, IoIosClose } from "react-icons/io";
import User from "../libs/admin";
import "../index.css";

const Custom_filter_Report_Screen = ({
  getReportScreenData,
  page_name,
  width,
  filter_screen_page,
  setFilterScreenPage,
  setFilterTagScreenPage,
  setReportScreenBooking,
  setAllReportScreenPages,
  filter_tag_screen_page,
  setExportScreenData,
  setTotalPageScreen,
  setSearchTermScreen,
  searchTermScreen,
}) => {
  const { token } = User.getCookieData();

  const [all_filter_tag_data, setAllFilterTagData] = useState([]);

  useEffect(() => {
    getTagFilter();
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

  const handleStatusTagChange = async (event) => {
    const selectedValue = event.target.value;
    const [tagID, tagName] = selectedValue.split("!");
    if (selectedValue === "0") {
      //     alert("Please select a valid status.");
    } else {
      setFilterScreenPage((prevFilter) => {
        if (prevFilter.includes(tagName)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, tagName]; // Add the selected value to the filter state
        }
      });
      setFilterTagScreenPage((prevFilter) => {
        if (prevFilter.includes(tagID)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, tagID]; // Add the selected value to the filter state
        }
      });

      if (filter_screen_page.length > 0) {
        const output = [...filter_tag_screen_page, tagID].join(",");
        const obj = {
          tagids: output,
        };
        if (page_name === "dashScreenRpt") {
          let data;
          if (searchTermScreen === null) {
            data = await User.getDashboardScreen(token, 1, obj);
          } else {
            data = await User.getDashboardScreen(
              token,
              1,
              obj,
              searchTermScreen
            );
          }

          if (data.code === 200) {
            setReportScreenBooking(data.screens);
            setExportScreenData(data.screens);
            if (data.pagination.length > 0) {
              setAllReportScreenPages(data.pagination[0].totalpage);
              setTotalPageScreen(data.pagination[0].totalpage);
            }
          }
        }
      } else {
        //  1 filter
        const obj = {
          tagids: tagID,
        };

        if (page_name === "dashScreenRpt") {
          let data;
          if (searchTermScreen === null) {
            data = await User.getDashboardScreen(token, 1, obj);
          } else {
            data = await User.getDashboardScreen(
              token,
              1,
              obj,
              searchTermScreen
            );
          }
          if (data.code === 200) {
            setReportScreenBooking(data.screens);
            setExportScreenData(data.screens);
            if (data.pagination.length > 0) {
              setAllReportScreenPages(data.pagination[0].totalpage);
              setTotalPageScreen(data.pagination[0].totalpage);
            }
          }
        }
      }
      event.target.value = "";
    }
  };

  const removeTagFilter = async (event, index) => {
    const selectedValue = `${filter_tag_screen_page[index]}!${event}`;
    const [tagID, tagName] = selectedValue.split("!");
    const updatedFilterOutSide = filter_tag_screen_page.filter(
      (value) => value !== tagID
    );
    const updatedFilterInside = filter_screen_page.filter(
      (value) => value !== tagName
    );
    setFilterScreenPage(updatedFilterInside);
    setFilterTagScreenPage(updatedFilterOutSide);

    const updatedFilterScreen = filter_tag_screen_page.filter(
      (item) => item !== tagID
    );

    if (updatedFilterScreen.length > 0) {
      // any left

      const obj = {
        tagids: updatedFilterScreen,
      };

      if (page_name === "dashScreenRpt") {
        let data;
        if (searchTermScreen === null) {
          data = await User.getDashboardScreen(token, 1, obj);
        } else {
          data = await User.getDashboardScreen(token, 1, obj, searchTermScreen);
        }
        if (data.code === 200) {
          setReportScreenBooking(data.screens);
          setExportScreenData(data.screens);
          if (data.pagination.length > 0) {
            setAllReportScreenPages(data.pagination[0].totalpage);
            setTotalPageScreen(data.pagination[0].totalpage);
          }
        }
      }
    } else {
      // no filter left
      if (page_name === "dashScreenRpt") {
        getReportScreenData("clear");
      }
    }
  };

  const clearFilter = () => {
    setFilterScreenPage([]);
    setFilterTagScreenPage([]);

    if (page_name === "dashScreenRpt") {
      // setSearchTermScreen(null);
      getReportScreenData("clear");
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
      </div>

      {filter_screen_page.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-4 pb-3">
          {filter_screen_page.map((items, index) => (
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

export default Custom_filter_Report_Screen;
