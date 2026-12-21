import React, { useState, useEffect } from "react";
import { Header, Navbar } from "../components";
import { useNavigate } from "react-router-dom";
import { GridTable } from "../libs/booking_grid";
import useCheckPermission from "../libs/useCheckPermission";
import New_Booking from "../components/New_Booking";
import Filter from "../components/Filter";
import EmptyState from "../components/EmptyState";
import User from "../libs/admin";
import Permission from "../libs/permission";
import Swal from "sweetalert2";

const Booking = () => {
  useCheckPermission();
  const { token } = User.getCookieData();
  const [showModalAddNewBooking, setShowModalAddNewBooking] = useState(false);
  const [booking_data, setBookingData] = useState([]);
  const [booking_loaded, setBookingLoaded] = useState(false);
  const [all_pages, setAllPages] = useState(null);
  const [filter_screen, setFilterScreen] = useState([]);
  const [searchTerm, setSearchTerm] = useState(null);
  const [page_permission, setPagePermission] = useState([]);
  const [page_permission_content, setPagePermissionContent] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getBookingData();
  }, [searchTerm]);

  useEffect(() => {
    getPermission();
  }, []);

  const getBookingData = async () => {
    try {
      await loadBookingData();
    } finally {
      setBookingLoaded(true);
    }
  };

  const loadBookingData = async () => {
    if (searchTerm === null) {
      const data = await User.getBooking(token, 1);
      setBookingData(data.booking);
      if (data.pagination.length > 0) {
        setAllPages(data.pagination[0].totalpage);
      }
    } else {
      let data;

      if (filter_screen.length > 0) {
        const result = filter_screen.join(",");
        const obj = {
          tagids: result,
        };
        data = await User.getBooking(token, 1, searchTerm, obj);
      } else {
        data = await User.getBooking(token, 1, searchTerm);
      }
      setBookingData(data.booking);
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
    if (!permissions.digiBookingMgt.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/dashboard");
      return;
    }

    setPagePermission(permissions?.digiBookingMgt);
    setPagePermissionContent(permissions?.digiBookContMgt);
  };

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />

      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header lv1={"Digital Booking"} />
        <div className="flex items-center justify-between gap-3 mt-6 md:mt-10">
          <div className="font-poppins font-semibold text-xl sm:text-2xl">
            Digital Booking
          </div>
          {page_permission?.create && (
            <button
              onClick={() => setShowModalAddNewBooking(true)}
              className="bg-primary hover:bg-primary-dark text-white text-sm font-poppins px-5 sm:w-[220px] h-11 rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              New Booking +
            </button>
          )}
        </div>

        <Filter
          setFilterScreen={setFilterScreen}
          filter_screen={filter_screen}
          page_name={"digiBookingMgt"}
          setBookingData={setBookingData}
          setAllPages={setAllPages}
          getBookingData={getBookingData}
        />

        {booking_data.length > 0 ? (
          <div className="mt-5">
            <GridTable
              booking_data={booking_data}
              all_pages={all_pages}
              searchTerm={searchTerm}
              page_permission={page_permission}
              page_permission_content={page_permission_content}
              filter_screen={filter_screen}
              getBookingData={getBookingData}
            />
          </div>
        ) : (
          <EmptyState
            loading={!booking_loaded}
            title="No bookings found"
            description={
              filter_screen.length > 0 || searchTerm
                ? "No bookings match your search or filter."
                : "There are no bookings to display yet."
            }
            className="min-h-[360px]"
          />
        )}
      </div>

      {showModalAddNewBooking && (
        <New_Booking setShowModalAddNewBooking={setShowModalAddNewBooking} />
      )}
    </>
  );
};

export default Booking;
