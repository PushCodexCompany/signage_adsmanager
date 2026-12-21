import React, { useState, useEffect } from "react";
import { IoIosSearch } from "react-icons/io";
import Filter from "../components/Filter";
import User from "../libs/admin";
import Modal from "./Modal";
import EmptyState from "./EmptyState";

const Select_Pair_screen = ({
  setOpenSelectPairScreenModel,
  openSelectPairScreenModel,
  screen_checkbox_select,
  setOpenPairScreenModal,
  openPairScreenModal,
  setScreenSelect,
}) => {
  const { token } = User.getCookieData();
  const [filter_screen, setFilterScreen] = useState([]);
  const [CityData, setCityData] = useState([]);

  useEffect(() => {
    getCity();
  }, []);

  const getCity = async () => {
    const data = await User.getConfiguration(token);
    setCityData(data?.configuration?.cities);
  };

  const handleCloseModal = () => {
    setOpenSelectPairScreenModel(!openSelectPairScreenModel);
  };

  const handleSelectPairScreen = (row) => {
    setScreenSelect(row);
    setOpenPairScreenModal(!openPairScreenModal);
    setOpenSelectPairScreenModel(!openSelectPairScreenModel);
  };

  const th = "px-3 py-4 border-b border-line text-sm font-poppins font-medium text-[#59606C]";

  return (
    <Modal
      title="Select Pairing Screen"
      subtitle="Please select or apply filters to the screens you wish to pair."
      onClose={handleCloseModal}
      footer={
        <button
          type="button"
          onClick={() => handleCloseModal()}
          className="w-full sm:w-[260px] h-12 bg-primary hover:bg-primary-dark text-white font-poppins font-semibold text-lg rounded-lg transition-colors"
        >
          Close
        </button>
      }
    >
      {/* Search Box */}
      <div className="relative">
        <IoIosSearch
          size={20}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          className="w-full h-11 rounded-lg border border-gray-300 pl-10 pr-3 font-poppins focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
          type="text"
          name="name"
          placeholder="Search..."
        />
      </div>

      <Filter
        filter_screen={filter_screen}
        setFilterScreen={setFilterScreen}
      />

      <div className="font-poppins text-sm text-muted pb-3">
        *Search result displays only screens available in your booking
      </div>

      <div className="rounded-xl border border-line overflow-x-auto">
        <table className="min-w-[900px] w-full table-fixed">
          <colgroup>
            <col style={{ width: "6%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "9%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "10%" }} />
          </colgroup>
          <thead className="bg-surface">
            <tr>
              <th className={`${th} text-center`}>No</th>
              <th className={`${th} text-left`}>Screen Name</th>
              <th className={`${th} text-left`}>Location</th>
              <th className={`${th} text-center`}>Media Rule</th>
              <th className={`${th} text-center`}>Slot Per Day</th>
              <th className={`${th} text-center`}>Loop Duration</th>
              <th className={`${th} text-center`}>Tag</th>
              <th className={`${th} text-center`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {screen_checkbox_select.length > 0 &&
              screen_checkbox_select.map((row, key) => (
                <tr key={row.ScreenID ?? key} className="h-[64px]">
                  <td className="px-2 py-3 border-b border-gray-200 text-center font-poppins font-bold">
                    {key + 1}
                  </td>
                  <td className="px-3 py-3 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                      <div
                        className="font-poppins font-bold truncate"
                        title={row.ScreenName}
                      >
                        {row.ScreenName}
                      </div>
                      <div
                        className={`shrink-0 w-2 h-2 rounded-full ${
                          row.ScreenStatus ? "bg-[#00C32B]" : "bg-black"
                        }`}
                      />
                    </div>
                  </td>
                  <td className="px-3 py-3 border-b border-gray-200">
                    <div className="font-poppins text-sm text-[#59606C] font-bold truncate">
                      {row.ScreenLocation || "No Data"}
                    </div>
                    <div className="font-poppins text-sm font-bold">
                      {CityData.find((items) => items.CityID === row.ScreenCity)
                        ?.NameEN || "No Data"}
                    </div>
                  </td>
                  <td className="px-2 py-3 border-b border-gray-200 font-poppins font-bold text-center">
                    {row?.ScreenRule[0]?.Width && row?.ScreenRule[0]?.Height
                      ? parseInt(row.ScreenRule[0].Width, 10) +
                        "x" +
                        parseInt(row.ScreenRule[0].Height, 10)
                      : "Not Set"}
                  </td>
                  <td className="px-2 py-3 border-b border-gray-200 text-center">
                    <div className="font-poppins font-bold border border-[#DBDBDB] rounded-lg">
                      {row.ScreenRule[0]?.AdsCapacity || "No Data"}
                    </div>
                  </td>
                  <td className="px-2 py-3 border-b border-gray-200 text-center">
                    <div className="font-poppins font-bold border border-[#DBDBDB] rounded-lg">
                      {row.loopDuration ? `${row.loopDuration} Second` : "No Data"}
                    </div>
                  </td>
                  <td className="px-3 py-3 border-b border-gray-200">
                    <div className="flex flex-wrap gap-1">
                      {row.ScreenTag.length > 0 ? (
                        row.ScreenTag.map((items, index) => (
                          <div
                            key={index}
                            className="border border-gray-300 rounded-xl px-2 py-1 font-poppins text-[11px] font-bold"
                          >
                            {items.TagName}
                          </div>
                        ))
                      ) : (
                        <div className="border border-gray-300 rounded-lg px-2 py-1 font-poppins text-[11px] font-bold text-muted">
                          No Tag
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 border-b border-gray-200 text-center">
                    <button
                      type="button"
                      className="w-full h-8 bg-primary hover:bg-primary-dark text-white text-sm font-poppins rounded-md transition-colors"
                      onClick={() => handleSelectPairScreen(row)}
                    >
                      Pair
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        {screen_checkbox_select.length === 0 && (
          <EmptyState title="No Screen(s) Select" className="py-10" />
        )}
      </div>
    </Modal>
  );
};

export default Select_Pair_screen;
