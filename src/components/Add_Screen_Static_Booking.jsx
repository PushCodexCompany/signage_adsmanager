import React, { useState, useEffect } from "react";
import Modal from "./Modal";
import EmptyState from "./EmptyState";
import Navbar from "../components/Navbar_modal";
import Filter from "../components/Filter_Add_Screen";
import { format } from "date-fns";
import User from "../libs/admin";
import firebase_func from "../libs/firebase_func";
import { GridTable } from "../libs/add_screen_static_booking_grids";
import Permission from "../libs/permission";

const Add_Screen_Static_Booking = ({
  showAddScreen,
  setShowAddScreen,
  booking_date,
  openAddNewScreenModal,
  setOpenAddNewScreenModal,
  selectAll,
  toggleAllCheckboxes,
  checkboxes,
  toggleCheckboxAddScreen,
  handleAddScreen,
  booking_slot,
  bookingId,
  setShowDetailScreen,
  showDetailScreen,
  setDetailScreen,
}) => {
  const { token } = User.getCookieData();
  const [screen, setScreens] = useState([]);
  const [temp_screen, setTempScreen] = useState([]);
  const [screens_options_data, setScreenOptionsData] = useState([]);
  const [CityData, setCityData] = useState([]);
  const [filter_screen, setFilterScreen] = useState([]);
  const [searchTerm, setSearchTerm] = useState(null);
  const [all_pages, setAllPages] = useState(null);

  const [page_permission, setPagePermission] = useState([]);

  useEffect(() => {
    getScreenData();
    getScreenOption();
    getCity();
  }, [openAddNewScreenModal]);

  useEffect(() => {
    getScreenData();
  }, [searchTerm]);

  useEffect(() => {
    getPermission();
  }, []);

  const getScreenData = async (type) => {
    if (!type) {
      if (searchTerm === null) {
        try {
          let data;
          if (filter_screen && filter_screen?.length > 0) {
            // console.log("have filter no search term");
            const result = filter_screen.join(",");
            const obj = {
              tagids: result,
            };
            data = await User.getScreensInAddScreen(
              token,
              bookingId,
              booking_slot,
              1,
              obj,
              "",
              3
            );
          } else {
            console.log("no filter no search term");
            data = await User.getScreensInAddScreen(
              token,
              bookingId,
              booking_slot,
              1,
              "",
              "",
              3
            );
          }
          const updatedData = await Promise.all(
            data?.screens.map(async (items) => {
              const screen_status = await firebase_func.getStatusScreen(items);
              items.screen_status = screen_status;
              return items;
            })
          );

          setScreens(updatedData);
          if (data.pagination.length > 0) {
            setAllPages(data.pagination[0].totalpage);
          }
        } catch (error) {
          console.error("Error fetching screen data:", error);
        }
      } else {
        let data;
        if (filter_screen && filter_screen?.length > 0) {
          // console.log("have filter have search term");
          const result = filter_screen.join(",");
          const obj = {
            tagids: result,
          };
          data = await User.getScreensInAddScreen(
            token,
            bookingId,
            booking_slot,
            1,
            obj,
            searchTerm,
            3
          );
        } else {
          // console.log("have search term no filter");
          data = await User.getScreensInAddScreen(
            token,
            bookingId,
            booking_slot,
            1,
            "",
            searchTerm,
            3
          );
        }

        const updatedData = await Promise.all(
          data?.screens.map(async (items) => {
            const screen_status = await firebase_func.getStatusScreen(items);
            items.screen_status = screen_status;
            return items;
          })
        );

        setScreens(updatedData);
        if (data.pagination.length > 0) {
          setAllPages(data.pagination[0].totalpage);
        }
      }
    } else {
      let data;

      if (searchTerm === null) {
        data = await User.getScreensInAddScreen(
          token,
          bookingId,
          booking_slot,
          1,
          "",
          "",
          3
        );
      } else {
        data = await User.getScreensInAddScreen(
          token,
          bookingId,
          booking_slot,
          1,
          "",
          searchTerm,
          3
        );
      }

      const updatedData = await Promise.all(
        data?.screens.map(async (items) => {
          const screen_status = await firebase_func.getStatusScreen(items);
          items.screen_status = screen_status;
          return items;
        })
      );

      setScreens(updatedData);
      if (data.pagination.length > 0) {
        setAllPages(data.pagination[0].totalpage);
      }
    }
  };

  const getPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    setPagePermission(permissions?.digiScrnMgt);
  };

  const getScreenOption = async () => {
    const data = await User.getScreensOptions(token);
    setScreenOptionsData(data.screenresolution);
  };

  const getCity = async () => {
    const data = await User.getConfiguration(token);
    setCityData(data?.configuration?.cities);
  };

  const handleCloseAddScreen = () => {
    setShowAddScreen(!showAddScreen);
  };

  const handleClickViewDetail = (data) => {
    setDetailScreen(data);
    setShowDetailScreen(!showDetailScreen);
  };

  return (
    <Modal
      title="Select Screen to Static Booking"
      onClose={handleCloseAddScreen}
      footer={
        <button
          onClick={() => handleAddScreen()}
          className="w-full sm:w-[260px] h-12 bg-primary hover:bg-primary-dark text-white text-lg rounded-lg font-bold font-poppins transition-colors"
        >
          Select Screen
        </button>
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="font-poppins text-sm lg:text-xl text-[#2F3847]">
          {booking_date.length > 0 &&
            `You Booking Period : ${format(
              booking_date[0],
              "EEE dd MMM yyyy"
            )} - ${format(
              booking_date[booking_date.length - 1],
              "EEE dd MMM yyyy"
            )}`}
        </div>
        {page_permission?.create && (
          <button
            onClick={() => setOpenAddNewScreenModal(!openAddNewScreenModal)}
            className="bg-primary hover:bg-primary-dark sm:w-[200px] h-11 px-5 rounded-lg text-white font-poppins transition-colors whitespace-nowrap"
          >
            Create New Screen
          </button>
        )}
      </div>

      {/* Search Box */}
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <Filter
        page_name={"digiScrnMgt"}
        filter_screen={filter_screen}
        setFilterScreen={setFilterScreen}
        bookingId={bookingId}
        booking_slot={booking_slot}
        setScreens={setScreens}
        setAllPages={setAllPages}
        searchTerm={searchTerm}
        getScreenData={getScreenData}
      />

      <div className="mt-3 font-poppins text-sm text-muted">
        *Search result displays only screens available in your booking
      </div>

      <div className="mt-3">
        {screen.length > 0 ? (
          <GridTable
            screens_data={screen}
            all_pages={all_pages}
            checkboxes={checkboxes}
            toggleCheckboxAddScreen={toggleCheckboxAddScreen}
            CityData={CityData}
            handleClickViewDetail={handleClickViewDetail}
            selectAll={selectAll}
            toggleAllCheckboxes={toggleAllCheckboxes}
            searchTerm={searchTerm}
            bookingId={bookingId}
            booking_slot={booking_slot}
            filter_screen={filter_screen}
          />
        ) : (
          <EmptyState
            title="No screens found"
            description="No screens match your search or filter."
            className="min-h-[300px]"
          />
        )}
      </div>
    </Modal>
  );
};

export default Add_Screen_Static_Booking;
