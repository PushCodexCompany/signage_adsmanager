import { useState, useEffect } from "react";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import User from "../libs/admin";

const convertTimestampToFormattedDate = (timestamp) => {
  const date = new Date(timestamp);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-based
  const year = date.getFullYear().toString().slice(-2); // Get the last 2 digits of the year

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
};

export const GridTable = ({
  log_data,
  all_pages,
  searchTerm,
  setExportData,
  setCurrentPagePdf,
  filter_screen,
}) => {
  const [data, setData] = useState(log_data);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("");
  const totalPages = all_pages;
  const { token } = User.getCookieData();

  useEffect(() => {
    setData(log_data);
  }, [log_data]);

  const fetchDataForPage = async (page) => {
    if (page) {
      if (filter_screen.length > 0) {
        const result = filter_screen.join(",");
        const obj = {
          tagids: result,
        };
        const data = await User.getScreenlog(token, page, searchTerm, obj);
        return data;
      } else {
        const data = await User.getScreenlog(token, page, searchTerm);
        return data;
      }
    }
  };

  const handleClick = async (page) => {
    setCurrentPage(page);
    setCurrentPagePdf(page);
    setPageInput("");
    const data = await fetchDataForPage(page);
    setData(data.screenlog);
    setExportData(data.screenlog);
  };

  const handlePrevPage = async () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      setCurrentPagePdf(newPage);
      const data = await fetchDataForPage(newPage);
      setData(data.screenlog);
      setExportData(data.screenlog);
    }
  };

  const handleNextPage = async () => {
    if (currentPage < totalPages) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      setCurrentPagePdf(newPage);
      const data = await fetchDataForPage(newPage);
      setData(data.screenlog);
      setExportData(data.screenlog);
    }
  };

  const handlePageInputChange = (e) => {
    setPageInput(parseInt(e.target.value));
  };

  const handlePageInputBlur = async () => {
    const page = Number(pageInput);
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setCurrentPagePdf(page);
      const data = await fetchDataForPage(page);
      setData(data.screenlog);
      setExportData(data.screenlog);
    }
    setPageInput("");
  };

  const handlePageInputKeyPress = (e) => {
    if (e.key === "Enter") {
      handlePageInputBlur();
    }
  };

  const renderTableData = () => {
    return data.map((row, index) => (
      <tr key={row.id ?? row.SceenStatusID} className="h-[56px]">
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold">
            {row.SceenStatusID}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div
            className="font-poppins text-md font-bold truncate"
            title={row.ScreenName}
          >
            {row.ScreenName}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold">
            {convertTimestampToFormattedDate(row.SceenDateTime)}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-poppins text-sm font-bold ${
              row.ScreenStatus === 1
                ? "bg-[#00C32B]/10 text-[#008A1E]"
                : "bg-red-500/10 text-red-600"
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                row.ScreenStatus === 1 ? "bg-[#00C32B]" : "bg-red-500"
              }`}
            />
            {row.ScreenStatus === 1 ? "UP" : "DOWN"}
          </div>
        </td>
      </tr>
    ));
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
  return (
    <>
      <div>
        <div className="w-auto min-h-[620px] overflow-x-auto rounded-xl border border-line">
          <table className="min-w-[640px] w-full table-fixed">
            <colgroup>
              <col style={{ width: "14%" }} />
              <col style={{ width: "36%" }} />
              <col style={{ width: "28%" }} />
              <col style={{ width: "22%" }} />
            </colgroup>
            <thead className="sticky top-0 bg-surface z-10">
              <tr>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">
                  Screen Name
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">
                  Status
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
