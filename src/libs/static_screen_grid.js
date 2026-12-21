import React, { useState } from "react";

import { useNavigate } from "react-router-dom";
import User from "../libs/admin";
import Swal from "sweetalert2";
import { BiLinkAlt } from "react-icons/bi";
import { RiDeleteBin5Line, RiEditLine, RiCalendar2Fill } from "react-icons/ri";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

export const GridTable = ({
  // setSelectedScreenItems,
  setSelectInfoScren,
  screens_data,
  all_pages,
  setScreensData,
  searchTerm,
  // screens_options_data,
  setOpenPairScreenModal,
  setOpenUnPairScreenModal,
  openPairScreenModal,
  openUnPairScreenModal,
  setScreenSelect,
  setOpenInfoScreenModal,
  openInfoScreenModal,
  // setCheckboxes,
  // checkboxes,
  // screen_checkbox_select,
  // setScreenCheckboxSelect,
  page_permission,
}) => {
  const navigate = useNavigate();

  // table
  const { token } = User.getCookieData();
  const [data, setData] = useState(screens_data);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("");
  const totalPages = all_pages ? all_pages : 0;

  const renderTableData = () => {
    return (
      <>
        {data.map((row, key) => {
          const isScreenPaired = row?.ScreenStatus
            ? row?.ScreenStatus.is_paired
            : false;

          return (
            <tr key={row.ScreenID} className="h-[64px]">
              {/* <td className="px-3 py-4 whitespace-nowrap border-b border-gray-200">
                        <div className="flex items-center">
                          <label className="inline-flex items-center space-x-2">
                            <input
                              type="checkbox"
                              className="opacity-0 absolute h-5 w-5 cursor-pointer"
                              checked={checkboxes[row.ScreenID] || false} // Set default value to false if row.ScreenID is not present
                              onChange={() =>
                                toggleCheckboxAddScreen(row.ScreenID, row)
                              }
                            />
                            <span
                              className={`h-5 w-5 border-2 border-[#6425FE] rounded-sm cursor-pointer flex items-center justify-center ${
                                checkboxes[row.ScreenID] ? "bg-white" : ""
                              }`}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className={`h-6 w-6 text-white ${
                                  checkboxes[row.ScreenID]
                                    ? "opacity-100"
                                    : "opacity-0"
                                } transition-opacity duration-300 ease-in-out`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="#6425FE"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="3"
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            </span>
                          </label>
                        </div>
                      </td> */}
              <td className="px-2 py-4 whitespace-nowrap border-b  border-gray-200">
                <div className="flex items-center justify-center">
                  <div className="font-poppins text-md font-bold">
                    {row.ScreenID}
                  </div>
                </div>
              </td>
              <td className="px-2 py-4 whitespace-nowrap border-b  border-gray-200">
                <div className="flex">
                  <div
                    onClick={() => handleSelectInfoScreen(row)}
                    className="font-poppins text-md font-bold cursor-pointer truncate"
                    title={row.ScreenName}
                  >
                    {row.ScreenName}
                  </div>
                </div>
              </td>
              <td className="px-2 py-4 whitespace-nowrap border-b  border-gray-200">
                <div
                  className="font-poppins text-md text-[#59606C] font-bold truncate"
                  title={row.ScreenLocation}
                >
                  {row.ScreenLocation || "No Data"}
                </div>
              </td>

              <td className="px-2 py-4 whitespace-nowrap border-b border-gray-200">
                <div className="flex flex-wrap">
                  {row.ScreenTag.length > 0 ? (
                    row.ScreenTag.map((items, index) => (
                      <div
                        key={index}
                        className="border border-gray-300 rounded-xl flex justify-center items-center mb-1 mr-1"
                        style={{ padding: "2px 4px" }}
                      >
                        <div className="p-1">
                          <div
                            className="font-poppins text-xs font-bold"
                            style={{ fontSize: "11px" }}
                          >
                            {items.TagName}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div
                      className="border border-gray-300 rounded-lg flex justify-center items-center mb-1 mr-1"
                      style={{
                        flexBasis: "calc(100% - 8px)",
                        padding: "2px 4px",
                      }}
                    >
                      <div
                        className="font-poppins text-xs font-bold"
                        style={{ fontSize: "10px" }}
                      >
                        No Tag
                      </div>
                    </div>
                  )}
                </div>
              </td>
              <td className="px-1 py-4 text-center whitespace-nowrap border-b  border-gray-200">
                <div className="space-x-2 pr-10">
                  {isScreenPaired ? (
                    <button className="relative group">
                      <BiLinkAlt
                        onClick={() => handleUnpairScreen(row)}
                        size={20}
                        className="text-[#6425FE] hover:text-[#3b1694] cursor-pointer"
                      />
                      <div
                        style={{ pointerEvents: "none" }}
                        className="absolute bottom-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 font-poppins bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      >
                        Unpair Screen
                      </div>
                    </button>
                  ) : (
                    <button className="relative group">
                      <BiLinkAlt
                        onClick={() => handlePairScreen(row)}
                        size={20}
                        className="text-[#ccc] hover:text-[#ccc] cursor-pointer"
                      />
                      <div
                        style={{ pointerEvents: "none" }}
                        className="absolute bottom-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 font-poppins bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                      >
                        Pair Screen
                      </div>
                    </button>
                  )}
                  {page_permission?.update && (
                    <button
                      className="relative group"
                      onClick={() => handleEditScreen(row)}
                    >
                      <RiEditLine
                        size={20}
                        className="text-[#6425FE] hover:text-[#3b1694] cursor-pointer"
                      />
                      <div
                        style={{ pointerEvents: "none" }}
                        className="absolute bottom-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 font-poppins bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                      >
                        Edit Screen
                      </div>
                    </button>
                  )}

                  <button
                    className="relative group"
                    onClick={() => handleSelectInfoScreen(row)}
                  >
                    <RiCalendar2Fill
                      size={20}
                      className="text-[#6425FE] hover:text-[#3b1694] cursor-pointer"
                    />
                    <div
                      style={{ pointerEvents: "none" }}
                      className="absolute bottom-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 font-poppins bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                    >
                      Screen Detail
                    </div>
                  </button>

                  {page_permission?.delete && (
                    <button
                      className="relative group"
                      onClick={() =>
                        handleDeleteScreen(row.ScreenID, row.ScreenName)
                      }
                    >
                      <RiDeleteBin5Line
                        size={20}
                        className="text-[#6425FE] hover:text-[#3b1694] cursor-pointer"
                      />
                      <div
                        style={{ pointerEvents: "none" }}
                        className="absolute bottom-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 font-poppins bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                      >
                        Delete Screen
                      </div>
                    </button>
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </>
    );
  };

  const handleSelectInfoScreen = (screen) => {
    setSelectInfoScren(screen);
    setOpenInfoScreenModal(!openInfoScreenModal);
  };

  const handleUnpairScreen = (row) => {
    setScreenSelect(row);
    setOpenUnPairScreenModal(!openUnPairScreenModal);
  };

  const handlePairScreen = (row) => {
    setScreenSelect(row);
    setOpenPairScreenModal(!openPairScreenModal);
  };

  const handleEditScreen = (screen) => {
    navigate(`/static_screen/create/${screen.ScreenID}`, {
      state: { screen: screen, tag: screen.ScreenTag },
    });
  };

  const handleDeleteScreen = async (screen_id, screen_name) => {
    Swal.fire({
      text: `คุณต้องการลบจอ ${screen_name} ?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { token } = User.getCookieData();
        const data = await User.deleteScreen(screen_id, token);
        if (data.code === 200) {
          Swal.fire({
            icon: "success",
            title: "Delete Static Screen Success ...",
            text: `ลบ Static Screen สำเร็จ!`,
          }).then(async (result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              const data = await fetchDataForPage(currentPage);
              setData(data.screens);
            }
          });
        } else {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: data.message,
          });
        }
      }
    });
  };

  const fetchDataForPage = async (page) => {
    if (page) {
      const data = await User.getScreenList(token, page, searchTerm, "", 2);
      return data;
    }
  };

  const handleNextPage = async () => {
    if (currentPage < totalPages) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      const data = await fetchDataForPage(newPage);
      setData(data.screens);
    }
  };

  const handlePrevPage = async () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      const data = await fetchDataForPage(newPage);
      setData(data.screens);
    }
  };

  const renderPageNumbers = () => {
    let displayPages = [];

    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) {
        displayPages.push(i);
      }
    } else {
      if (currentPage <= 4) {
        displayPages = [1, 2, 3, 4, "...", totalPages];
      } else if (currentPage >= totalPages - 3) {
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
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "...",
          totalPages,
        ];
      }
    }

    return displayPages.map((number, index) => (
      <button
        key={index}
        className={`px-3 py-1 mx-1 ${
          currentPage === number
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

  const handleClick = async (page) => {
    setCurrentPage(page);
    setPageInput("");
    const data = await fetchDataForPage(page);
    setData(data.screens);
  };

  const handlePageInputBlur = async () => {
    const page = Number(pageInput);
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      const data = await fetchDataForPage(page);
      setData(data.screens);
    }
    setPageInput("");
  };

  const handlePageInputKeyPress = (e) => {
    if (e.key === "Enter") {
      handlePageInputBlur();
    }
  };

  const handlePageInputChange = (e) => {
    setPageInput(parseInt(e.target.value));
  };

  return (
    <>
      <div>
        <div className="w-auto min-h-[700px] overflow-x-auto rounded-xl border border-line">
          <table className="min-w-[900px] w-full table-fixed">
            <colgroup>
              <col style={{ width: "6%" }} />
              <col style={{ width: "22%" }} />
              <col style={{ width: "26%" }} />
              <col style={{ width: "34%" }} />
              <col style={{ width: "12%" }} />
            </colgroup>
            <thead className="sticky top-0 bg-surface z-10">
              <tr>
                {/* <th className="px-3 py-4 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                <label className="inline-flex items-center space-x-2">
                  <input
                    type="checkbox"
                    className="opacity-0 absolute h-5 w-5 cursor-pointer"
                    checked={selectAll}
                    onChange={toggleAllCheckboxes}
                  />
                  <span
                    className={`h-5 w-5 border-2 border-[#6425FE] rounded-sm cursor-pointer flex items-center justify-center ${
                      selectAll ? "bg-white" : ""
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-6 w-6 text-white ${
                        selectAll ? "opacity-100" : "opacity-0"
                      } transition-opacity duration-300 ease-in-out`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="#6425FE"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </span>
                </label>
              </th> */}
                <th className="px-2 py-5 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-medium text-[#59606C] tracking-wider">
                  No
                </th>
                <th className="px-2 py-4 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-medium text-[#59606C] tracking-wider">
                  Screen Name
                </th>
                <th className="px-2 py-4 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Location
                </th>

                <th className="px-2 py-4 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Tag
                </th>
                <th className="px-6 py-4 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Action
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
              currentPage === 1
                ? "text-[#bfbfbf]"
                : "cursor-pointer hover:text-[#bfbfbf]"
            }`}
          />
          {renderPageNumbers()}
          <IoIosArrowForward
            onClick={handleNextPage}
            size={26}
            className={`${
              currentPage === totalPages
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
