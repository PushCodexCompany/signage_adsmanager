import React, { useState, useEffect } from "react";
import { IoIosSearch } from "react-icons/io";
import Modal from "./Modal";
import EmptyState from "./EmptyState";
import { format } from "date-fns";
import { TooltipComponent } from "@syncfusion/ej2-react-popups";
import Filter from "../components/Filter";

const Remove_From_Screen = ({
  setSelectedData,
  setCheckboxes,
  setIsRemoveFromScreen,
  isRemoveFromScreen,
  booking_date,
  selectAll,
  toggleAllCheckboxes,
  checkboxes,
  toggleCheckboxAddScreen,
  //   screenSelectFromEdit,
  media_rules_select,
  screen,
  selectedScreenItems,
  setScreenRemoveContent,
}) => {
  const [filter_screen, setFilterScreen] = useState([]);
  const [screen_filter, setScreenFilter] = useState([]);
  useEffect(() => {
    filterByMediaRules();
    handleSetDefaultCheckbox();
  }, []);

  const filterByMediaRules = () => {
    // const filteredScreens = screen.filter((screen) => {
    //   if (screen.ScreenRule.length === 0) return false; // If no ScreenRule, exclude the screen
    //   const rule = screen.ScreenRule[0]; // Assuming there's only one rule per screen
    //   return (
    //     rule.Width === `${media_rules_select.width}.00` &&
    //     rule.Height === `${media_rules_select.height}.00`
    //   );
    // });

    // setScreenFilter(filteredScreens);
    setScreenFilter(screen);
  };

  const handleSetDefaultCheckbox = () => {
    // if (Object.keys(checkboxes).length <= 1) {
    //   const output = { [screenSelectFromEdit]: true };
    //   setCheckboxes(output);
    // }
  };

  const NavButton = ({ title, customFunc, icon, color, dotColor }) => (
    <TooltipComponent content={title} position="BottomCenter">
      <button
        type="button"
        onClick={() => customFunc()}
        style={{ color }}
        className="relative text-xl rounded-full p-3 hover:bg-light-gray"
      >
        <span
          style={{ background: dotColor }}
          className="absolute inline-flex rounded-full h-2 w-2 right-2 top-2"
        />
        {icon}
      </button>
    </TooltipComponent>
  );

  const search = () => {
    alert("search");
  };

  const handleRemoveContent = () => {
    const screensToReturn = screen_filter.filter((screen) =>
      selectedScreenItems.includes(screen.ScreenID)
    );
    setScreenRemoveContent(screensToReturn);
    setIsRemoveFromScreen(!isRemoveFromScreen);
  };

  const closeModal = () => {
    setIsRemoveFromScreen(!isRemoveFromScreen);
    setSelectedData([]);
    setCheckboxes({});
  };

  return (
    <Modal
      level={2}
      title="Remove Screens"
      subtitle={
        booking_date.length > 0
          ? `You Booking Period : ${format(
              booking_date[0],
              "EEE dd MMM yyyy"
            )} - ${format(
              booking_date[booking_date.length - 1],
              "EEE dd MMM yyyy"
            )}`
          : ""
      }
      onClose={closeModal}
      footer={
        <button
          onClick={() => handleRemoveContent()}
          className="w-full sm:w-[260px] h-12 bg-primary hover:bg-primary-dark text-white text-lg rounded-lg font-bold font-poppins transition-colors"
        >
          Select Screen
        </button>
      }
    >
      <div className="rounded-lg border border-gray-200">
        <div className="flex items-center">
          <NavButton
            customFunc={search}
            title="Search"
            color="grey"
            icon={<IoIosSearch />}
          />
          <input
            className="w-full h-[46px] rounded font-poppins outline-none"
            type="text"
            name="name"
            placeholder="Search..."
          />
        </div>
      </div>

      <Filter setFilterScreen={setFilterScreen} filter_screen={filter_screen} />

      <div className="mt-3 font-poppins text-sm text-muted">
        *Search result displays only screens available in your booking
      </div>

      <div className="mt-3 w-auto overflow-x-auto rounded-xl border border-line">
        <table className="min-w-[800px] w-full table-fixed">
          <colgroup>
            <col style={{ width: "7%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "26%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "30%" }} />
          </colgroup>
          <thead className="bg-surface">
            <tr>
              <th className="px-6 py-4 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">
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
              </th>
              <th className="px-3 py-4 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">Screen Name</th>
              <th className="px-3 py-4 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">Location</th>
              <th className="px-3 py-4 border-b border-gray-300 text-left leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">Media Rule</th>
              <th className="px-4 py-4 border-b border-gray-300 text-center leading-4 text-lg font-poppins font-normal text-[#59606C] tracking-wider">
                Tag
              </th>
            </tr>
          </thead>
          <tbody>
            {screen_filter.length > 0 ? (
              screen_filter.map((row) => (
                <tr key={row.ScreenID} className="h-[72px]">
                  <td className="px-6 py-3 border-b border-gray-200">
                    <input
                      type="checkbox"
                      className="h-5 w-5 cursor-pointer"
                      checked={checkboxes[row.ScreenID] || false}
                      onChange={() => toggleCheckboxAddScreen(row.ScreenID)}
                    />
                  </td>
                  <td className="px-3 py-3 border-b border-gray-200">
                    <div className="flex items-center min-w-0">
                      <div
                        className="font-poppins text-lg font-bold truncate"
                        title={row.ScreenName}
                      >
                        {row.ScreenName}
                      </div>
                      <div
                        className={`shrink-0 w-1 h-1 rounded-full ml-2 ${
                          row.screen_status === 0
                            ? "bg-red-500"
                            : "bg-[#00C32B]"
                        }`}
                      />
                    </div>
                  </td>
                  <td className="px-3 py-3 border-b border-gray-200">
                    <div
                      className="font-poppins text-sm text-[#59606C] font-bold truncate"
                      title={row.ScreenLocation}
                    >
                      {row.ScreenLocation || "No Data"}
                    </div>
                    <div className="font-poppins text-sm font-bold truncate">
                      {row.province || "No Data"}
                    </div>
                  </td>
                  <td className="px-3 py-3 border-b border-gray-200">
                    <div className="font-poppins font-bold">
                      {row?.ScreenRule[0]?.Width && row?.ScreenRule[0]?.Height
                        ? parseInt(row.ScreenRule[0].Width, 10) +
                          "x" +
                          parseInt(row.ScreenRule[0].Height, 10)
                        : "Not Set"}
                    </div>
                  </td>
                  <td className="px-3 py-3 border-b border-gray-200">
                    <div className="flex flex-wrap gap-1">
                      {row.ScreenTag.length > 0 ? (
                        row.ScreenTag.map((items, index) => (
                          <div
                            key={index}
                            className="border border-gray-300 rounded-lg px-2 py-0.5 font-poppins text-xs font-bold"
                          >
                            {items.TagName}
                          </div>
                        ))
                      ) : (
                        <div className="border border-gray-300 rounded-lg px-2 py-0.5 font-poppins text-xs font-bold">
                          No Tag
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="p-6">
                  <EmptyState title="No Screen(s) Match with Media Rules" />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Modal>
  );
};

export default Remove_From_Screen;
