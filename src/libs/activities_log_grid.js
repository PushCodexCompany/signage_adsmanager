import { useState, useEffect } from "react";
import User from "../libs/admin";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { format } from "date-fns";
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
  checkboxes,
  setCheckboxes,
  selectedScreenItems,
  setSelectedScreenItems,
  setSelectAll,
  selectAll,
  searchTerm,
  setExportData,
  setCurrentPagePdf,
  filter_screen,
  startDate,
  endDate,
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
          filterfields: result,
          startDate: format(new Date(startDate), "yyyy-MM-dd"),
          endDate: format(new Date(endDate), "yyyy-MM-dd"),
        };
        const data = await User.getActivitylog(
          token,
          page,
          searchTerm,
          JSON.stringify(obj)
        );
        return data;
      } else {
        const data = await User.getActivitylog(token, page, searchTerm);
        return data;
      }
    }
  };

  const handleClick = async (page) => {
    setCurrentPage(page);
    setCurrentPagePdf(page);
    setPageInput("");
    const data = await fetchDataForPage(page);
    setData(data.activitylog);
    setExportData(data.activitylog);
  };

  const handlePrevPage = async () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      setCurrentPagePdf(newPage);
      const data = await fetchDataForPage(newPage);
      setData(data.activitylog);
      setExportData(data.activitylog);
    }
  };

  const handleNextPage = async () => {
    if (currentPage < totalPages) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      setCurrentPagePdf(newPage);
      const data = await fetchDataForPage(newPage);
      setData(data.activitylog);
      setExportData(data.activitylog);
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
      setData(data.activitylog);
      setExportData(data.activitylog);
    }
    setPageInput("");
  };

  const handlePageInputKeyPress = (e) => {
    if (e.key === "Enter") {
      handlePageInputBlur();
    }
  };

  const generateActionString = (word) => {
    if (word) {
      let text;

      switch (word) {
        case "U":
          text = "Update";
          break;
        case "D":
          text = "Deleted";
          break;
        case "A":
          text = "Create";
          break;
        default:
          const result = word.charAt(0).toUpperCase() + word.slice(1);
          text = result;
      }

      return text;
    }
  };

  const renderTableData = () => {
    return data.map((row, index) => (
      <tr key={row.id ?? index} className="h-[56px]">
        {/* <td className="px-3 py-4 whitespace-nowrap border-b border-gray-200">
          <div className="flex items-center">
            <label className="inline-flex items-center space-x-2">
              <input
                type="checkbox"
                className="opacity-0 absolute h-5 w-5 cursor-pointer"
                checked={checkboxes[row.id] || false} // Set default value to false if row.id is not present
                onChange={() => toggleCheckboxAddScreen(row.id)}
              />
              <span
                className={`h-5 w-5 border-2 border-[#6425FE] rounded-sm cursor-pointer flex items-center justify-center ${
                  checkboxes[row.id] ? "bg-white" : ""
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-6 w-6 text-white ${
                    checkboxes[row.id] ? "opacity-100" : "opacity-0"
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
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold truncate">
            {row.ActivitiyID}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold truncate">
            {generateActionString(row.Action)}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold truncate" title={String(row.TargetField ?? "")}>
            {row.TargetField ? row.TargetField : "-"}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold truncate" title={String(row.OnTable ?? "")}>
            {row.OnTable ? row.OnTable : "-"}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold truncate" title={String(row.IndexValue ?? "")}>
            {row.IndexValue ? row.IndexValue : "-"}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold truncate" title={String(row.OldvValue ?? "")}>
            {row.OldvValue ? row.OldvValue : "-"}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold truncate" title={String(row.NewValue ?? "")}>
            {row.NewValue ? row.NewValue : "-"}
          </div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold truncate">{row.ByUser}</div>
        </td>
        <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <div className="font-poppins text-md font-bold truncate">
            {convertTimestampToFormattedDate(row.ActionDate)}
          </div>
        </td>

        {/* <td className="px-6 py-3 whitespace-nowrap border-b border-gray-200">
          <ImBin
            onClick={(e) => {
              e.stopPropagation();
              alert(`Delete : ${row.id}`);
            }}
            className="cursor-pointer text-[#6425FE] hover:text-[#3b1694]"
          />
        </td> */}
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
          <table className="min-w-[1300px] w-full table-fixed">
            <colgroup>
              <col style={{ width: "8%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "11%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "8%" }} />
              <col style={{ width: "16%" }} />
              <col style={{ width: "16%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "11%" }} />
            </colgroup>
            <thead className="sticky top-0 bg-surface z-10">
              <tr>
                {/* <th className="px-3 py-4 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">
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
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Activitiy ID
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Action
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Target Field
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  On Table
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Index Value
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Old Value
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  New Value
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  By User
                </th>
                <th className="px-6 py-3 border-b border-gray-300 text-left leading-4 text-[16px] font-poppins font-normal text-[#59606C] tracking-wider">
                  Action Date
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
