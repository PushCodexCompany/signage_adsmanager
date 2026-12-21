import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import User from "../libs/admin";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

export const GridTableReportStatus = ({
  report_status_booking,
  setReportStatusBooking,
  all_report_booking_pages,
  filter_tag_screen,
  filter_option_screen,
  startDate,
  endDate,
  date_tricker,
  setExportBookingData,
  setCurrentPageBooking,
  currentPageBooking,
  searchTermBooking,
}) => {
  const navigate = useNavigate();
  const { token } = User.getCookieData();

  // Pagination Table
  const [pageInput, setPageInput] = useState("");
  const totalPages = all_report_booking_pages ? all_report_booking_pages : 0;

  const fetchDataForPage = async (page) => {
    if (page) {
      if (filter_tag_screen.length > 0 || filter_option_screen.length > 0) {
        let obj;
        const filter_option_screen_output = filter_option_screen
          .map((item) => `${item}`)
          .join(",");

        if (filter_tag_screen.length > 0 && filter_option_screen.length > 0) {
          if (date_tricker) {
            obj = {
              tagids: filter_tag_screen,
              optionkey: {
                filterfields: filter_option_screen_output,
                startDate: startDate.toISOString().split("T")[0],
                endDate: endDate.toISOString().split("T")[0],
              },
            };
          } else {
            obj = {
              tagids: filter_tag_screen,
              optionkey: {},
            };
          }
        } else if (filter_tag_screen.length > 0) {
          if (date_tricker) {
            obj = {
              tagids: filter_tag_screen,
              optionkey: {
                startDate: startDate.toISOString().split("T")[0],
                endDate: endDate.toISOString().split("T")[0],
              },
            };
          } else {
            obj = {
              tagids: filter_tag_screen,
            };
          }
        } else if (filter_option_screen.length > 0) {
          if (date_tricker) {
            obj = {
              optionkey: {
                filterfields: filter_option_screen_output,
                startDate: startDate.toISOString().split("T")[0],
                endDate: endDate.toISOString().split("T")[0],
              },
            };
          } else {
            obj = {
              optionkey: {
                filterfields: filter_option_screen_output,
              },
            };
          }
        }
        if (searchTermBooking === null) {
          const data = await User.getDashboardBooking(token, page, obj);
          return data;
        } else {
          const data = await User.getDashboardBooking(
            token,
            page,
            obj,
            searchTermBooking
          );
          return data;
        }
      } else {
        if (searchTermBooking === null) {
          let obj;
          let data;
          if (date_tricker) {
            obj = {
              optionkey: {
                startDate: startDate.toISOString().split("T")[0],
                endDate: endDate.toISOString().split("T")[0],
              },
            };
            data = await User.getDashboardBooking(token, page, obj);
          } else {
            data = await User.getDashboardBooking(token, page);
          }
          return data;
        } else {
          let obj;
          let data;
          if (date_tricker) {
            obj = {
              optionkey: {
                startDate: startDate.toISOString().split("T")[0],
                endDate: endDate.toISOString().split("T")[0],
              },
            };
            data = await User.getDashboardBooking(
              token,
              page,
              obj,
              searchTermBooking
            );
          } else {
            data = await User.getDashboardBooking(
              token,
              page,
              "",
              searchTermBooking
            );
          }

          return data;
        }
      }
    }
  };

  const handleClick = async (page) => {
    if (currentPageBooking !== page) {
      setCurrentPageBooking(page);
      setPageInput("");
      const data = await fetchDataForPage(page);
      setReportStatusBooking(data.booking);
      setExportBookingData(data.booking);
    }
  };

  const handlePrevPage = async () => {
    if (currentPageBooking > 1) {
      const newPage = currentPageBooking - 1;
      setCurrentPageBooking(newPage);
      const data = await fetchDataForPage(newPage);
      setReportStatusBooking(data.booking);
      setExportBookingData(data.booking);
    }
  };

  const handleNextPage = async () => {
    if (currentPageBooking < totalPages) {
      const newPage = currentPageBooking + 1;
      setCurrentPageBooking(newPage);
      const data = await fetchDataForPage(newPage);
      setReportStatusBooking(data.booking);
      setExportBookingData(data.booking);
    }
  };

  const handlePageInputChange = (e) => {
    setPageInput(parseInt(e.target.value));
  };

  const handlePageInputBlur = async () => {
    const page = Number(pageInput);
    if (page >= 1 && page <= totalPages) {
      setCurrentPageBooking(page);
      const data = await fetchDataForPage(page);
      setReportStatusBooking(data.booking);
      setExportBookingData(data.booking);
    }
    setPageInput("");
  };

  const handlePageInputKeyPress = (e) => {
    if (e.key === "Enter") {
      handlePageInputBlur();
    }
  };

  const renderTableData = () => {
    return (
      <>
        {report_status_booking?.map((row, index) => (
          <tr key={row.BookingID} className="h-[56px]">
            <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
              <div className="font-poppins text-md flex justify-center">
                {row.BookingID}
              </div>
            </td>
            <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
              <div
                className="font-poppins truncate"
                title={row.BookingName}
              >
                {row.BookingName}
              </div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap border-b font-poppins border-gray-200">
              <div className="flex items-center justify-start space-x-2">
                <img
                  className="w-[30px] h-[30px] rounded-md border border-gray-200 shadow-sm object-cover"
                  src={
                    row.AdvertiserLogo
                      ? row.AdvertiserLogo
                      : `https://ui-avatars.com/api/?name=${
                          row.AdvertiserName
                        }&background=${"000000"}&color=fff`
                  }
                  alt={row.AdvertiserName}
                />
                <div className="font-poppins text-md">{row.AdvertiserName}</div>
              </div>
            </td>
            <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
              <div className="flex justify-center">
                <div
                  className={`px-3 py-1 rounded-full font-poppins text-sm font-medium ${
                    row.BookingStatus === 0
                      ? "bg-[#00C32B]/10 text-[#008A1E]"
                      : row.BookingStatus === 1
                      ? "bg-amber-500/10 text-amber-700"
                      : row.BookingStatus === 3
                      ? "bg-red-500/10 text-red-600"
                      : "bg-surface text-ink-soft"
                  }`}
                >
                  {row.BookingStatus === 0
                    ? "Published"
                    : row.BookingStatus === 1
                    ? "Incomplete Booking"
                    : row.BookingStatus === 2
                    ? "Non Publish"
                    : row.BookingStatus === 3
                    ? "Inactive"
                    : "No Status"}
                </div>
              </div>
            </td>
          </tr>
        ))}
      </>
    );
  };

  const renderPageNumbers = () => {
    let displayPages = [];

    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) {
        displayPages.push(i);
      }
    } else {
      if (currentPageBooking <= 4) {
        displayPages = [1, 2, 3, 4, "...", totalPages];
      } else if (currentPageBooking >= totalPages - 3) {
        displayPages = [
          1,
          "...",
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages,
        ];
      } else {
        displayPages = [
          1,
          "...",
          currentPageBooking - 1,
          currentPageBooking,
          currentPageBooking + 1,
          "...",
          totalPages,
        ];
      }
    }

    return displayPages.map((number, index) => (
      <button
        key={index}
        className={`px-3 py-1 mx-1 ${
          currentPageBooking === number
            ? "text-[#6425FE] rounded-md border border-[#6425FE]"
            : "text-[#bfbfbf]"
        }  font-poppins font-bold`}
        onClick={() => number !== "..." && handleClick(number)}
        disabled={number === "..."}
      >
        {number}
      </button>
    ));
  };

  return (
    <>
      <div>
        <div className="w-auto min-h-[620px] overflow-x-auto rounded-xl border border-line">
          <table className="min-w-[700px] w-full table-fixed">
            <colgroup>
              <col style={{ width: "10%" }} />
              <col style={{ width: "30%" }} />
              <col style={{ width: "34%" }} />
              <col style={{ width: "26%" }} />
            </colgroup>
            <thead className="sticky top-0 bg-surface z-10">
              <tr>
                <th className="px-1 py-5 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  ID
                </th>
                <th className="px-1 py-4 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Booking Name
                </th>
                <th className="px-1 py-4 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Customer Name
                </th>
                <th className="px-1 py-4 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Booking Status
                </th>
              </tr>
            </thead>
            <tbody>{renderTableData()}</tbody>
          </table>
        </div>
        <div className="flex flex-wrap justify-center items-center gap-y-3 mt-6">
          <IoIosArrowBack
            onClick={handlePrevPage}
            size={26}
            className={`${
              currentPageBooking === 1
                ? "text-[#bfbfbf]"
                : "cursor-pointer hover:text-[#bfbfbf]"
            }`}
          />
          {renderPageNumbers()}
          <IoIosArrowForward
            onClick={handleNextPage}
            size={26}
            className={`${
              currentPageBooking === totalPages
                ? "text-[#bfbfbf]"
                : "cursor-pointer hover:text-[#bfbfbf]"
            }`}
          />
          <div className="font-poppins font-bold ml-2">Go to</div>
          <input
            type="number"
            min={1}
            value={pageInput}
            onKeyPress={handlePageInputKeyPress}
            onChange={handlePageInputChange}
            onBlur={handlePageInputBlur}
            className="w-[50px] h-[35px] ml-1 mr-1 border border-gray-300 rounded-sm pl-1 font-poppins"
          />
          <div className="font-poppins font-bold">Page</div>
        </div>
      </div>
    </>
  );
};
