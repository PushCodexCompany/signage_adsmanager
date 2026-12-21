import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header, Navbar } from "../components";
import User from "../libs/admin";
import { GridTable } from "../libs/static_screen_grid";
import Screen_Info from "../components/Screen_Info";
import Pair_Screen from "../components/Pair_Screen";
import Permission from "../libs/permission";
import Swal from "sweetalert2";
import Unpair_screen from "../components/Unpair_screen";
import Select_Pair_screen from "../components/Select_Pair_screen";
import IsPairScreen from "../components/IsPairScreen";
import EmptyState from "../components/EmptyState";

const Static_Screen = () => {
  const [searchTerm, setSearchTerm] = useState(null);
  const [filter_screen, setFilterScreen] = useState([]);
  const [screens_data, setScreensData] = useState([]);
  const [screens_options_data, setScreensOptionsData] = useState([]);
  const [all_pages, setAllPages] = useState(null);
  const [selectInfoScreen, setSelectInfoScren] = useState([]);
  const [openPairScreenModal, setOpenPairScreenModal] = useState(false);
  const [openUnPairScreenModal, setOpenUnPairScreenModal] = useState(false);
  const [screen_select, setScreenSelect] = useState(null);
  const [openInfoScreenModal, setOpenInfoScreenModal] = useState(false);
  const [page_permission, setPagePermission] = useState([]);
  const [openSelectPairScreenModel, setOpenSelectPairScreenModel] =
    useState(false);
  const [screen_checkbox_select, setScreenCheckboxSelect] = useState([]);
  const [openIsPairModal, setOpenIsPairModal] = useState(false);
  const [screens_loaded, setScreensLoaded] = useState(false);

  const { token } = User.getCookieData();
  const navigate = useNavigate();

  useEffect(async () => {
    await fetchScreenData();
    fetchScreenOptionsData();
    getPermission();
    // testFirebase();
  }, [searchTerm]);

  const fetchScreenData = async () => {
    try {
      await loadScreenData();
    } finally {
      setScreensLoaded(true);
    }
  };

  const loadScreenData = async () => {
    if (searchTerm === null) {
      const data = await User.getScreenList(token, 1, "", "", 2);
      setScreensData(data.screens);
      if (data.pagination.length > 0) {
        setAllPages(data.pagination[0].totalpage);
      }
    } else {
      const data = await User.getScreenList(token, 1, "", "", 2);
      setScreensData(data.screens);
      if (data.pagination.length > 0) {
        setAllPages(data.pagination[0].totalpage);
      }
    }
  };

  const fetchScreenOptionsData = async () => {
    const screens_option = await User.getScreensOptions(token);
    setScreensOptionsData(screens_option.screenresolution);
  };

  const getPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    if (!permissions.digiScrnMgt.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/dashboard");
      return;
    }

    setPagePermission(permissions?.digiScrnMgt);
  };

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header lv1={"static_screen"} />
        <div className="flex items-center justify-between gap-3 mt-6 md:mt-10">
          <div className="font-poppins font-semibold text-xl sm:text-2xl">
            Statics Screens
          </div>
          {page_permission?.create && (
            <button
              onClick={() => navigate("/static_screen/create/new")}
              className="bg-primary hover:bg-primary-dark text-white text-sm font-poppins px-5 sm:w-[220px] h-11 rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              New Static Screen +
            </button>
          )}
        </div>

        {/* <Filter
          setFilterScreen={setFilterScreen}
          filter_screen={filter_screen}
          page_name={"staticscreen"}
        /> */}
        <div className="mt-4">
          {screens_data.length > 0 && screens_options_data.length > 0 ? (
            <GridTable
              // setSelectedScreenItems={setSelectedScreenItems}
              setSelectInfoScren={setSelectInfoScren}
              screens_data={screens_data}
              all_pages={all_pages}
              setScreensData={setScreensData}
              searchTerm={searchTerm}
              setOpenInfoScreenModal={setOpenInfoScreenModal}
              openInfoScreenModal={openInfoScreenModal}
              // screens_options_data={screens_options_data}
              setOpenPairScreenModal={setOpenPairScreenModal}
              setOpenUnPairScreenModal={setOpenUnPairScreenModal}
              openUnPairScreenModal={openUnPairScreenModal}
              setScreenSelect={setScreenSelect}
              page_permission={page_permission}
              // setCheckboxes={setCheckboxes}
              // checkboxes={checkboxes}
              // screen_checkbox_select={screen_checkbox_select}
              // setScreenCheckboxSelect={setScreenCheckboxSelect}
            />
          ) : (
            <EmptyState
              loading={!screens_loaded}
              title="No screens found"
              className="min-h-[360px]"
            />
          )}
        </div>
      </div>

      {openInfoScreenModal && (
        <Screen_Info
          setOpenInfoScreenModal={setOpenInfoScreenModal}
          selectInfoScreen={selectInfoScreen}
          from="list"
          page_permission={page_permission}
          type="digital2"
        />
      )}

      {openSelectPairScreenModel && (
        <Select_Pair_screen
          setOpenSelectPairScreenModel={setOpenSelectPairScreenModel}
          openSelectPairScreenModel={openSelectPairScreenModel}
          screen_checkbox_select={screen_checkbox_select}
          setOpenPairScreenModal={setOpenPairScreenModal}
          openPairScreenModal={openPairScreenModal}
          setScreenSelect={setScreenSelect}
        />
      )}

      {openPairScreenModal && (
        <Pair_Screen
          openPairScreenModal={openPairScreenModal}
          setOpenPairScreenModal={setOpenPairScreenModal}
          screen_preselect={screen_select}
          openSelectPairScreenModel={openSelectPairScreenModel}
          setOpenSelectPairScreenModel={setOpenSelectPairScreenModel}
          screen_select={screen_select}
          setOpenIsPairModal={setOpenIsPairModal}
          openIsPairModal={openIsPairModal}
        />
      )}

      {openIsPairModal && (
        <IsPairScreen
          setOpenIsPairModal={setOpenIsPairModal}
          openIsPairModal={openIsPairModal}
          screen_select={screen_select}
        />
      )}

      {openUnPairScreenModal && (
        <Unpair_screen
          setOpenUnPairScreenModal={setOpenUnPairScreenModal}
          openUnPairScreenModal={openUnPairScreenModal}
          screen_select={screen_select}
        />
      )}
    </>
  );
};

export default Static_Screen;
