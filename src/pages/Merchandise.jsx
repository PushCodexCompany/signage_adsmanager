import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header, Navbar } from "../components";
import useCheckPermission from "../libs/useCheckPermission";
import User from "../libs/admin";
import Permission from "../libs/permission";
import Swal from "sweetalert2";
import Filter from "../components/Filter";
import { GridTable } from "../libs/merchandise_grid";
import EmptyState from "../components/EmptyState";

const Merchandise = () => {
  useCheckPermission();
  const navigate = useNavigate();
  // const user = User.getCookieData();
  // const select_campaign = User.getCampaign();
  // const select_merchandise = User.getMerchandise();

  const [merchandise, setMerchandise] = useState([]);
  const [searchTerm, setSearchTerm] = useState(null);
  const [page_permission, setPagePermission] = useState([]);
  const [filter_screen, setFilterScreen] = useState([]);
  const [merchandise_loaded, setMerchandiseLoaded] = useState(false);

  useEffect(() => {
    getMerchendise();
  }, [searchTerm]);

  useEffect(() => {
    getPermission();
  }, []);

  const getMerchendise = async () => {
    try {
      await loadMerchendise();
    } finally {
      setMerchandiseLoaded(true);
    }
  };

  const loadMerchendise = async () => {
    const { token } = User.getCookieData();

    if (searchTerm === null) {
      const data = await User.getMerchandiseList(token);
      setMerchandise(data);
    } else {
      const data = await User.getMerchandiseList(token, searchTerm);
      setMerchandise(data);
    }
  };

  const getPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    if (!permissions.adMerch.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/dashboard");
      return;
    }
    setPagePermission(permissions?.adMerch);
  };

  const handleNewMerchandise = () => {
    navigate("/edit_merchandise/new");
  };

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />

      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header lv1={"customer"} />
        <div className="flex items-center justify-between gap-3 mt-6 md:mt-10">
          <div className="font-poppins font-semibold text-xl sm:text-2xl">
            Customers
          </div>
          {page_permission?.create && (
            <button
              onClick={() => handleNewMerchandise()}
              className="bg-primary hover:bg-primary-dark text-white text-sm font-poppins px-5 sm:w-[220px] h-11 rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              New Customer +
            </button>
          )}
        </div>
        <Filter
          setFilterScreen={setFilterScreen}
          filter_screen={filter_screen}
          page_name={"adMerch"}
        />
        <div className="mt-2">
          {merchandise?.length > 0 ? (
            <GridTable
              merchandise={merchandise}
              // all_pages={all_pages}
              // searchTerm={searchTerm}
              page_permission={page_permission}
              getMerchendise={getMerchendise}
            />
          ) : (
            <EmptyState
              loading={!merchandise_loaded}
              title="No customers found"
              className="min-h-[360px]"
            />
          )}
        </div>
      </div>
    </>
  );
};

export default Merchandise;
