import React, { useState, useEffect } from "react";
import { Header, Navbar } from "../components";
import { useNavigate, useLocation } from "react-router-dom";
import useCheckPermission from "../libs/useCheckPermission";
import { PiMonitor } from "react-icons/pi";
import { format } from "date-fns";
import User from "../libs/admin";
import Swal from "sweetalert2";

const Booking_Summary = () => {
  useCheckPermission();
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = User.getCookieData();
  const [screen, setScreen] = useState([]);
  const [booking_name, setBookingName] = useState(null);
  const [period, setPeriod] = useState([]);
  const [slotPerDays, setSlotPerDays] = useState(null);
  const [merchandise, setMerchandise] = useState([]);
  const [total_slot, setTotalSlot] = useState(null);
  const [publish_data, setPublishData] = useState([]);

  const [searchTerm, setSearchTerm] = useState(null);

  useEffect(() => {
    setBookingData();
  }, []);

  const setBookingData = () => {
    const {
      screen,
      booking_name,
      period,
      slot_per_days,
      merchandise,
      total_slot,
      publish_data,
    } = location.state.data;
    setScreen(screen);
    setBookingName(booking_name);

    const booking_date = period.map((timestamp) =>
      format(timestamp, "yyyy-MM-dd")
    );

    setPeriod(booking_date);
    setSlotPerDays(slot_per_days);
    setMerchandise(merchandise);
    setTotalSlot(total_slot);
    setPublishData(publish_data);
  };

  const handleConfirmBooking = async () => {
    if (publish_data) {
      try {
        const data = await User.updateBookingSlots(publish_data, token, 3);
        if (data.code === 200) {
          Swal.fire({
            icon: "success",
            title: "บันทึกสำเร็จ!",
            text: `บันทึกสำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              const replacedString = booking_name.replace(/\//g, "_");
              navigate(`/static_booking/select/${replacedString}`, {
                state: { data: location.state.select },
              });
            }
          });
        } else {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: data.message,
          });
        }
      } catch (error) {
        console.log(error);
      }
    }
  };

  // const generateStatus = async () => {
  //   screens_data.map(async (items) => {
  //     const screen_status = await firebase_func.getStatusScreen(items);
  //     items.screen_status = screen_status;
  //   });
  //   setData(screens_data);
  // };

  const logo = merchandise?.AdvertiserLogo
    ? merchandise.AdvertiserLogo
    : `https://ui-avatars.com/api/?name=${merchandise?.AdvertiserName}&background=000000&color=fff`;

  const SummaryRow = ({ label, children }) => (
    <div className="grid grid-cols-1 sm:grid-cols-[160px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)] gap-1 sm:gap-4 items-center py-4 border-b border-line last:border-0">
      <div className="font-poppins text-base lg:text-xl font-bold text-ink-soft">
        {label}
      </div>
      <div className="font-poppins text-base lg:text-xl font-bold min-w-0 break-words">
        {children}
      </div>
    </div>
  );

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header
          lv1={"Static Booking"}
          lv1Url={"/static_booking"}
          lv2={"booking_static_pricing_summary"}
        />
        <div className="mt-6 md:mt-10 font-poppins font-semibold text-xl sm:text-2xl">
          Booking Static Pricing Summary
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-4 lg:gap-6 items-start">
          {/* Left Panel */}
          <div className="rounded-2xl border border-line p-4">
            <div className="flex items-center gap-4">
              <img
                className="shrink-0 w-[64px] h-[64px] rounded-xl object-cover border border-gray-300"
                src={logo}
                alt={merchandise?.AdvertiserName}
              />
              <div
                className="font-poppins text-lg font-bold break-words min-w-0"
                title={booking_name}
              >
                {booking_name}
              </div>
            </div>
            <div className="mt-4 space-y-2 lg:max-h-[560px] overflow-y-auto pr-1">
              {screen.length > 0 &&
                screen.map((items, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 border border-gray-300 rounded-lg p-2 shadow-sm"
                  >
                    <PiMonitor size={40} color={"#59606C"} className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div
                        className="font-poppins font-bold truncate"
                        title={items.ScreenName}
                      >
                        {items.ScreenName}
                      </div>
                      <div
                        className="font-poppins text-sm text-[#8A8A8A] truncate"
                        title={items.ScreenLocation}
                      >
                        {items.ScreenLocation || "No Location ..."}
                      </div>
                      <div className="flex items-center gap-1">
                        <div
                          className={`w-[6px] h-[6px] rounded-full ${
                            items.screen_status === 0
                              ? "bg-red-500"
                              : "bg-[#00C32B]"
                          }`}
                        />
                        <div className="font-poppins text-xs">
                          {items.screen_status === 0 ? "Offline" : "Online"}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 border border-primary rounded-md px-2 py-0.5 font-poppins text-xs font-bold whitespace-nowrap">
                      {items.screen_booking_amount} Slots
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Right Panel */}
          <div className="rounded-2xl border border-line p-4 sm:p-6 lg:p-8">
            <div className="text-center">
              <div className="font-poppins text-2xl sm:text-4xl font-bold break-words">
                {booking_name} Summary
              </div>
              <div className="mt-2 font-poppins text-[#8A8A8A] text-base sm:text-lg">
                Review an Estimated Advertising Costs for Your Booking
              </div>
            </div>

            <div className="mt-8 max-w-3xl mx-auto">
              <SummaryRow label="Period:">
                {period.length > 0 &&
                  `${format(period[0], "EEE dd MMM yyyy")} - ${format(
                    period[period.length - 1],
                    "EEE dd MMM yyyy"
                  )}`}
              </SummaryRow>
              <SummaryRow label="Slot Per Day:">{slotPerDays}</SummaryRow>
              <SummaryRow label="Customer:">
                <img
                  className="w-[56px] h-[56px] rounded-lg object-cover border border-gray-300"
                  src={logo}
                  alt={merchandise?.AdvertiserName}
                />
              </SummaryRow>
              <SummaryRow label="Total Slot:">{total_slot}</SummaryRow>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="border border-primary hover:bg-primary/5 w-full sm:w-[187px] h-12 rounded-lg font-poppins font-bold text-primary transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => handleConfirmBooking()}
                className="bg-primary hover:bg-primary-dark w-full sm:w-[187px] h-12 rounded-lg font-poppins font-bold text-white transition-colors"
              >
                Confirm
              </button>
            </div>
            <div className="mt-3 text-center font-poppins text-sm">
              Please Confirm to Proceed
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Booking_Summary;
