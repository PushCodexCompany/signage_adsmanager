import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RiDeleteBin5Line, RiEditLine } from "react-icons/ri";
import { FiExternalLink } from "react-icons/fi";
import User from "../libs/admin";
import Swal from "sweetalert2";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";

export const GridTable = ({
  media_rules,
  getMediaRulesData,
  page_permission,
}) => {
  const { token } = User.getCookieData();
  const [modalViewScreen, setModalViewScreen] = useState(false);

  // Screen
  const [rule_select, setRuleSelect] = useState(null);
  const [all_pages, setAllPages] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [screen_data, setData] = useState([]);
  const totalPages = all_pages ? all_pages : 0;
  const [pageInput, setPageInput] = useState("");

  const navigate = useNavigate();

  // Rule list paging (client side)
  const RULES_PER_PAGE = 10;
  const [rulePage, setRulePage] = useState(1);
  const [rulePageInput, setRulePageInput] = useState("");
  const ruleTotalPages = Math.max(
    1,
    Math.ceil((media_rules?.length || 0) / RULES_PER_PAGE)
  );
  const safeRulePage = Math.min(rulePage, ruleTotalPages);
  const pagedRules = (media_rules || []).slice(
    (safeRulePage - 1) * RULES_PER_PAGE,
    safeRulePage * RULES_PER_PAGE
  );

  const buildPageList = (cur, total) => {
    if (total <= 4) return Array.from({ length: total }, (_, i) => i + 1);
    if (cur <= 4) return [1, 2, 3, 4, "...", total];
    if (cur >= total - 3)
      return [1, "...", total - 3, total - 2, total - 1, total];
    return [1, "...", cur - 1, cur, cur + 1, "...", total];
  };

  const goRulePage = (page) => {
    const n = Number(page);
    if (n >= 1 && n <= ruleTotalPages) setRulePage(n);
    setRulePageInput("");
  };

  const onClickEdit = (data) => {
    if (data.Height === "") {
      data.Height = 0;
    } else {
      data.Height = parseFloat(data.Height);
    }

    if (data.Width === "") {
      data.Width = 0;
    } else {
      data.Width = parseFloat(data.Width);
    }

    navigate("/setting/media_rule/create", {
      state: { data: data, isView: false },
    });
  };

  const onClickDelete = async (MediaRuleName, MediaRuleID) => {
    Swal.fire({
      title: "คุณต้องการลบ Media Rule?",
      text: `คุณต้องการลบ Media Rule : ${MediaRuleName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "ลบข้อมูล",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { token } = User.getCookieData();
        const data = await User.deleteMediaRule(MediaRuleID, token);
        if (data.code === 200) {
          Swal.fire({
            icon: "success",
            title: "ลบ Media Rule สำเร็จ",
            text: `ลบ Media Rule ${MediaRuleName} แล้ว`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              getMediaRulesData();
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

  const onClickView = (data) => {
    navigate("/setting/media_rule/create", {
      state: { data: data, isView: true },
    });
  };

  const handleMediaRuleViewScreen = async (mediarule_id) => {
    setRuleSelect(mediarule_id);
    setModalViewScreen(!modalViewScreen);
  };

  // Screen View

  useEffect(async () => {
    const data = await User.getScreenListFromMediaRule(token, 1, rule_select);
    if (data.code === 200) {
      setData(data.screens);
      if (data.pagination.length > 0) {
        setAllPages(data.pagination[0].totalpage);
      }
    }
  }, [rule_select]);

  const fetchDataForPage = async (page) => {
    if (page) {
      const data = await User.getScreenListFromMediaRule(
        token,
        page,
        rule_select
      );
      return data;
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

  const handleNextPage = async () => {
    if (currentPage < totalPages) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      const data = await fetchDataForPage(newPage);
      setData(data.screens);
    }
  };

  const handlePageInputChange = (e) => {
    setPageInput(parseInt(e.target.value));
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

  const renderTableData = () => {
    return (
      <>
        {screen_data.map((row, key) => {
          const status_screen = row?.screen_status ? row?.screen_status : false;

          return (
            <tr key={row.ScreenID} className="h-[56px]">
              <td className="px-1 py-4 whitespace-nowrap border-b  border-gray-200">
                <div className="flex items-center justify-center">
                  <div className="font-poppins text-md font-bold ">
                    {row.ScreenID}
                  </div>
                </div>
              </td>
              <td className="px-1 py-4 whitespace-nowrap border-b  border-gray-200">
                <div className="flex">
                  <div className="font-poppins text-md font-bold truncate max-w-full">
                    <div className="flex">
                      {row.ScreenName}
                      {status_screen === 1 ? (
                        <div className="bg-[#00C32B] w-[5px] h-[5px]  rounded-xl"></div>
                      ) : (
                        <div className="bg-red-500 w-[5px] h-[5px]  rounded-xl"></div>
                      )}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-1 py-2 whitespace-nowrap border-b border-gray-200">
                <div className="flex justify-start items-center group relative">
                  <div className="font-poppins text-md text-[#59606C] font-medium truncate max-w-full">
                    {row.ScreenLocation.length > 39 ? (
                      <>
                        {row.ScreenLocation.slice(0, 36) + "..."}
                        <span
                          style={{ pointerEvents: "none" }}
                          className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        >
                          {row.ScreenLocation}
                        </span>
                      </>
                    ) : (
                      <>{row.ScreenLocation}</>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-1 py-4 whitespace-nowrap border-b  border-gray-200">
                <div className="flex justify-center items-center font-poppins font-bold">
                  {/* {findScreenResolutionID(row.ScreenResolutionID)} */}
                  {row?.ScreenRule[0]?.Width && row?.ScreenRule[0]?.Height
                    ? `W ${parseInt(row.ScreenRule[0].Width, 10)}` +
                      " x " +
                      `H ${parseInt(row.ScreenRule[0].Height, 10)}`
                    : "Not Set"}
                </div>
              </td>
              <td className="px-1 py-4 whitespace-nowrap border-b text-center  border-gray-200">
                <div className="font-poppins font-bold border border-[#DBDBDB] shadow-sm rounded-lg">
                  {row.ScreenRule[0]?.AdsCapacity || "No Data"}
                </div>
              </td>
              <td className="px-1 py-4 whitespace-nowrap border-b text-center  border-gray-200">
                <div className="font-poppins font-bold border border-[#DBDBDB] shadow-sm rounded-lg">
                  {row.loopDuration ? `${row.loopDuration} Second` : "No Data"}
                </div>
              </td>
              <td className="px-1 py-4 whitespace-nowrap border-b border-gray-200">
                <div className="flex flex-wrap">
                  {row.ScreenTag.length > 0 ? (
                    row.ScreenTag.map((items, index) => (
                      <div
                        key={index}
                        className="border border-gray-300 shadow-sm rounded-lg flex justify-center items-center mb-1 mr-1"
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
            </tr>
          );
        })}
      </>
    );
  };

  return (
    <>
      <div
        className={`w-auto overflow-x-auto rounded-xl border border-line ${
          ruleTotalPages > 1 ? "min-h-[700px]" : ""
        }`}
      >
        <table className="min-w-[800px] w-full table-fixed">
            <colgroup>
              <col style={{ width: "8%" }} />
              <col style={{ width: "30%" }} />
              <col style={{ width: "34%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "16%" }} />
            </colgroup>
          <thead className="sticky top-0 bg-surface z-10">
            <tr>
              <th className="px-1 py-4 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider w-[100px]">
                ID
              </th>
              <th className="px-1 py-4 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider w-[400px]">
                Rule Name
              </th>
              <th className="px-1 py-4 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider w-[500px]">
                Rule Properties
              </th>
              <th className="px-1 py-4 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                Screens
              </th>
              <th className="px-1 py-4 border-b border-gray-300 text-center leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {pagedRules.map((row) => (
              <tr key={row.MediaRuleID} className="h-[64px]">
                <td className="px-6 py-3 border-b border-gray-200">
                  <div className="font-poppins text-md flex justify-center">
                    {row.MediaRuleID}
                  </div>
                </td>
                <td className="px-6 py-3 border-b border-gray-200">
                  <div
                    className="font-poppins text-lg text-[#59606C] truncate text-center"
                    title={row.MediaRuleName}
                  >
                    {row.MediaRuleName}
                  </div>
                </td>
                <td className="px-6 py-3 border-b border-gray-200">
                  <div className="flex flex-wrap justify-center gap-2">
                    <div className="bg-[#D9D9D9] px-2 h-[25px] flex items-center shadow-sm rounded-sm font-poppins text-sm font-bold text-[#6425FE]">
                      Resolution :{" "}
                      {row.Width && row.Height
                        ? `W ${parseFloat(row.Width).toString()} x H ${parseFloat(
                            row.Height
                          ).toString()}`
                        : "Not Set"}
                    </div>
                    <div className="bg-[#D9D9D9] px-2 h-[25px] flex items-center shadow-sm rounded-sm font-poppins text-sm font-bold text-[#6425FE]">
                      Ads Capacity : {row.AdsCapacity}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3 border-b border-gray-200">
                  <div className="flex items-center justify-center">
                    {row.TotalInUse > 0 ? (
                      <div
                        onClick={() =>
                          handleMediaRuleViewScreen(row.MediaRuleID)
                        }
                        className="font-poppins font-bold text-md  underline text-[#6425FE] hover:text-[#3b1694] cursor-pointer"
                      >
                        {row.TotalInUse}
                      </div>
                    ) : (
                      <div className="font-poppins font-bold text-md  text-[#6425FE] hover:text-[#3b1694]">
                        {row.TotalInUse}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-3 border-b border-gray-200">
                  <div className="space-x-2 flex justify-center">
                    <button
                      className="relative group "
                      onClick={() => onClickView(row)}
                    >
                      <FiExternalLink
                        size={20}
                        className="text-[#6425FE] hover:text-[#3b1694]"
                      />
                      <div
                        style={{ pointerEvents: "none" }}
                        className="absolute bottom-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 font-poppins bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                      >
                        View Media Rule
                      </div>
                    </button>
                    {page_permission?.update ? (
                      <button
                        disabled={row.TotalInUse > 0 ? true : false}
                        onClick={() => onClickEdit(row)}
                        className="relative group"
                      >
                        <RiEditLine
                          size={20}
                          className={`${
                            row.TotalInUse > 0
                              ? "text-[#B9B7BD] hover:text-[#6e6d70]"
                              : "text-[#6425FE] hover:text-[#3b1694]"
                          }`}
                        />
                        <div
                          style={{ pointerEvents: "none" }}
                          className="absolute bottom-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 font-poppins bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                        >
                          Edit Media Rule
                        </div>
                      </button>
                    ) : (
                      <></>
                    )}

                    {page_permission?.delete ? (
                      <button
                        disabled={row.TotalInUse > 0 ? true : false}
                        onClick={() =>
                          onClickDelete(row.MediaRuleName, row.MediaRuleID)
                        }
                        className="relative group"
                      >
                        <RiDeleteBin5Line
                          size={20}
                          className={`${
                            row.TotalInUse > 0
                              ? "text-[#B9B7BD] hover:text-[#6e6d70]"
                              : "text-[#6425FE] hover:text-[#3b1694]"
                          }`}
                        />
                        <div
                          style={{ pointerEvents: "none" }}
                          className="absolute bottom-full left-1/2 transform -translate-x-1/2 mt-2 min-w-[150px] w-auto p-2 font-poppins bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                        >
                          Delete Media Rule
                        </div>
                      </button>
                    ) : (
                      <></>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {ruleTotalPages > 1 && (
        <div className="flex flex-wrap justify-center items-center gap-y-3 mt-6">
          <IoIosArrowBack
            onClick={() => goRulePage(safeRulePage - 1)}
            size={26}
            className={
              safeRulePage === 1
                ? "text-[#bfbfbf]"
                : "cursor-pointer hover:text-[#bfbfbf]"
            }
          />
          {buildPageList(safeRulePage, ruleTotalPages).map((number, index) => (
            <button
              key={index}
              className={`px-3 py-1 mx-1 ${
                safeRulePage === number
                  ? "text-[#6425FE] rounded-md border border-[#6425FE]"
                  : "text-[#bfbfbf]"
              } font-poppins font-bold`}
              onClick={() => number !== "..." && goRulePage(number)}
              disabled={number === "..."}
            >
              {number}
            </button>
          ))}
          <IoIosArrowForward
            onClick={() => goRulePage(safeRulePage + 1)}
            size={26}
            className={
              safeRulePage === ruleTotalPages
                ? "text-[#bfbfbf]"
                : "cursor-pointer hover:text-[#bfbfbf]"
            }
          />
          <div className="font-poppins font-bold ml-2">Go to</div>
          <input
            type="number"
            min={1}
            value={rulePageInput}
            onKeyPress={(e) => e.key === "Enter" && goRulePage(rulePageInput)}
            onChange={(e) => setRulePageInput(e.target.value)}
            onBlur={() => goRulePage(rulePageInput)}
            className="w-[50px] h-[35px] ml-1 mr-1 border border-gray-300 rounded-sm pl-1 font-poppins"
          />
          <div className="font-poppins font-bold">Page</div>
        </div>
      )}

      {modalViewScreen && (
        <Modal
          title="Screen List"
          onClose={() => setModalViewScreen(false)}
          footer={
            <div className="flex flex-wrap justify-center items-center gap-y-3">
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
          }
        >
          {screen_data?.length > 0 ? (
            <div className="rounded-xl border border-line overflow-x-auto">
              <table className="min-w-[900px] w-full table-fixed">
                <colgroup>
                  <col style={{ width: "6%" }} />
                  <col style={{ width: "16%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "12%" }} />
                  <col style={{ width: "9%" }} />
                  <col style={{ width: "10%" }} />
                  <col style={{ width: "27%" }} />
                </colgroup>
                <thead className="bg-surface">
                  <tr>
                    {["ID", "Screen Name", "Location", "Media Rule", "Slot Per Day", "Loop Duration", "Tag"].map((h, i) => (
                      <th
                        key={h}
                        className={`px-3 py-4 border-b border-line text-[15px] font-poppins font-medium text-[#59606C] ${
                          i === 1 || i === 2 ? "text-left" : "text-center"
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>{renderTableData()}</tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="No data found" className="min-h-[320px]" />
          )}
        </Modal>
      )}
    </>
  );
};
