import React, { useEffect, useState } from "react";
import { IoIosSearch } from "react-icons/io";
import Modal from "./Modal";
import EmptyState from "./EmptyState";
import { format } from "date-fns";
import { TooltipComponent } from "@syncfusion/ej2-react-popups";
import User from "../libs/admin";

const Ads_Allocation_Apply_Screen = ({
  setIsApplyToScreen,
  isApplyToScreen,
  setOpenAdsAllocationModal,
  openAdsAllocationModal,
  setSelectedData,
  booking_date,
  setOpenAddNewScreenModal,
  openAddNewScreenModal,
  selectAll,
  toggleAllCheckboxes,
  allScreenData,
  setCheckboxes,
  checkboxes,
  toggleCheckboxAddScreen,
  selectedScreenItems,
  setScreennAdsAllocation,
  media_rules_select,
  screenSelectFromEdit,
  screen,
  setShowDetailScreen,
  showDetailScreen,
  setDetailScreen,
  isStatic,
}) => {
  const { token } = User.getCookieData();
  const [screens_options_data, setScreenOptionsData] = useState([]);
  const [screen_filter, setScreenFilter] = useState([]);
  const [filter_screen, setFilterScreen] = useState([]);

  useEffect(() => {
    getScreenOption();

    filterByMediaRules();

    handleSetDefaultCheckbox();
  }, []);

  const getScreenOption = async () => {
    const data = await User.getScreensOptions(token);
    setScreenOptionsData(data.screenresolution);
  };

  const filterByMediaRules = () => {
    if (isStatic) {
      setScreenFilter(screen);
    } else {
      const filteredScreens = screen.filter((screen) => {
        if (screen.ScreenRule.length === 0) return false; // If no ScreenRule, exclude the screen
        const rule = screen.ScreenRule[0]; // Assuming there's only one rule per screen
        const updatedRule = {
          ...rule,
          ImageContentTypeID: rule.ImageContentTypeID === 1,
          VideoContentTypeID: rule.VideoContentTypeID === 1,
        };
        return (
          updatedRule.Width === `${media_rules_select.width}.00` &&
          updatedRule.Height === `${media_rules_select.height}.00` &&
          updatedRule.ImageContentTypeID === media_rules_select.Image &&
          updatedRule.VideoContentTypeID === media_rules_select.Video
        );
      });

      setScreenFilter(filteredScreens);
    }
  };

  const handleSetDefaultCheckbox = () => {
    if (Object.keys(checkboxes).length <= 1) {
      const output = { [screenSelectFromEdit]: true };
      setCheckboxes(output);
    }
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

  const search = () => {};

  const handleAddScreenAllocation = () => {
    const screensToReturn = screen_filter.filter((screen) =>
      selectedScreenItems.includes(screen.ScreenID)
    );
    setScreennAdsAllocation(screensToReturn);
    setIsApplyToScreen(!isApplyToScreen);
  };

  const handleClickViewDetail = (data) => {
    setDetailScreen(data);
    setShowDetailScreen(!showDetailScreen);
  };

  const onchangeInput = (e) => {
    const value = e.target.value;

    if (value.length <= 0) {
      filterByMediaRules();
    } else {
      const filtered = screen_filter.filter((screen) => {
        return screen.ScreenName.toLowerCase().includes(value.toLowerCase());
      });
      setScreenFilter(filtered);
    }
  };

  const th = "px-3 py-3 border-b border-line text-left text-sm font-poppins font-medium text-ink-soft";
  const td = "px-3 border-b border-line align-middle";
  return (
    <Modal
      level={2}
      title="Select Screens"
      subtitle={`Your Booking Period : ${format(
        booking_date[0],
        "EEE dd MMM yyyy"
      )} - ${format(
        booking_date[booking_date.length - 1],
        "EEE dd MMM yyyy"
      )}`}
      onClose={() => setIsApplyToScreen(!isApplyToScreen)}
      footer={
        <button
          onClick={() => handleAddScreenAllocation()}
          className="bg-primary hover:bg-primary-dark text-white font-poppins font-medium w-full sm:w-[220px] h-11 rounded-lg transition-colors"
        >
          Add Screen
        </button>
      }
    >
      <div className="flex items-center rounded-lg border border-line focus-within:border-primary">
        <NavButton
          customFunc={search}
          title="Search"
          color="grey"
          icon={<IoIosSearch />}
        />
        <input
          className="w-full h-11 rounded bg-transparent outline-none font-poppins"
          type="text"
          name="name"
          placeholder="Search..."
          onChange={(e) => onchangeInput(e)}
        />
      </div>
      <div className="mt-3 mb-3 font-poppins text-sm text-muted">
        *Search result displays only screens available in your booking
      </div>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="min-w-[900px] w-full table-fixed">
          <colgroup>
            <col style={{ width: "7%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "17%" }} />
          </colgroup>
          <thead>
            <tr>
              <th className={th}>
                <input
                  type="checkbox"
                  className="h-5 w-5 cursor-pointer accent-[#6425FE]"
                  checked={selectAll}
                  onChange={toggleAllCheckboxes}
                />
              </th>
              <th className={th}>Screen Name</th>
              <th className={th}>Location</th>
              <th className={th}>Media Rule</th>
              <th className={`${th} text-center`}>Tag</th>
              <th className={`${th} text-center`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {screen_filter.length > 0 ? (
              screen_filter.map((row) => (
                <tr key={row.ScreenID} className="h-[72px]">
                  <td className={td}>
                    <input
                      type="checkbox"
                      className="h-5 w-5 cursor-pointer accent-[#6425FE]"
                      checked={checkboxes[row.ScreenID] || false}
                      onChange={() => toggleCheckboxAddScreen(row.ScreenID)}
                      disabled={row.ScreenID === screenSelectFromEdit}
                    />
                  </td>
                  <td className={td}>
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="font-poppins font-bold truncate"
                        title={row.ScreenName}
                      >
                        {row.ScreenName}
                      </div>
                      <div
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          row.screen_status === 0
                            ? "bg-red-500"
                            : "bg-[#00C32B]"
                        }`}
                      />
                    </div>
                  </td>
                  <td className={td}>
                    <div className="font-poppins text-sm text-ink-soft font-bold truncate">
                      {row.ScreenLocation || "No Data"}
                    </div>
                    <div className="font-poppins text-sm font-bold truncate">
                      {row.province || "No Data"}
                    </div>
                  </td>
                  <td className={td}>
                    <div className="font-poppins font-bold">
                      {row?.ScreenRule[0]?.Width && row?.ScreenRule[0]?.Height
                        ? parseInt(row.ScreenRule[0].Width, 10) +
                          "x" +
                          parseInt(row.ScreenRule[0].Height, 10)
                        : "Not Set"}
                    </div>
                  </td>
                  <td className={td}>
                    <div className="flex flex-wrap justify-center gap-1">
                      {row.ScreenTag.length > 0 ? (
                        row.ScreenTag.map((items, index) => (
                          <div
                            key={index}
                            className="border border-line rounded-lg px-2 font-poppins text-xs font-bold"
                          >
                            {items.TagName}
                          </div>
                        ))
                      ) : (
                        <div className="border border-line rounded-lg px-2 font-poppins text-xs font-bold">
                          No Tag
                        </div>
                      )}
                    </div>
                  </td>
                  <td className={`${td} text-center`}>
                    <button
                      className="px-4 h-8 whitespace-nowrap bg-primary hover:bg-primary-dark text-white text-sm font-poppins rounded-md transition-colors"
                      onClick={() => handleClickViewDetail(row)}
                    >
                      View Detail
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-4">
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

export default Ads_Allocation_Apply_Screen;
