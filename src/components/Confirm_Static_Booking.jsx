import React from "react";
import { useNavigate } from "react-router-dom";
import Modal from "./Modal";
import { PiWarningCircleFill } from "react-icons/pi";
import Swal from "sweetalert2";
import User from "../libs/admin";

const Confirm_Static_Booking = ({
  setOpenConfirmBookingModal,
  openConfirmBookingModal,
  bookingName,
  bookingSelect,
  merchandise,
  booking_slot,
  booking_date,
  screenData,
  booking_id,
}) => {
  const navigate = useNavigate();

  const handleConfirmBookingScreen = async () => {
    if (bookingSelect.length > 0) {
      const screen_with_booking_value = [...screenData];
      const group_data = GroupedData(bookingSelect);

      screen_with_booking_value.forEach((screen) => {
        const matchingGroupData = group_data.find(
          (group) => group.ScreenID === screen.ScreenID
        );
        if (matchingGroupData) {
          screen.screen_booking_amount =
            matchingGroupData.screen_booking_amount;
        } else {
          screen.screen_booking_amount = 0;
        }
      });

      const total_slot = bookingSelect.length * booking_slot;

      const obj = {
        bookingid: booking_id,
        bookingaction: "confirmed",
        bookingcontent: [],
      };

      screenData.forEach((screen) => {
        screen.booking.forEach((booking) => {
          const matchingBooking = bookingSelect.find(
            (select) =>
              select.ScreenID === screen.ScreenID &&
              select.BookingDateID === booking.BookingDateID
          );
          const sbdstatus = matchingBooking ? "saved" : "none";
          obj.bookingcontent.push({
            bookingdateid: booking.BookingDateID,
            screenid: screen.ScreenID,
            sbdstatus,
          });
        });
      });

      const booking_obj = {
        screen: screen_with_booking_value,
        booking_name: bookingName,
        period: booking_date,
        slot_per_days: booking_slot,
        merchandise,
        total_slot,
        publish_data: obj,
      };

      const { token } = User.getCookieData();
      const data = await User.getMerchandiseList(token);

      const advertiser = data.find(
        (item) => item.AdvertiserName === merchandise.AdvertiserName
      );
      const advertiserID = advertiser ? advertiser.AdvertiserID : null;

      const select_obj = {
        BookingID: parseInt(booking_id),
        BookingName: bookingName,
        AdvertiserID: advertiserID,
        AdvertiserName: merchandise.AdvertiserName,
        AdvertiserLogo: merchandise.AdvertiserLogo,
        TotalScreen: screen_with_booking_value.length,
        SlotPerDay: booking_slot.toString(),
      };

      navigate(`/static_booking/booking_static_pricing_summary`, {
        state: { data: booking_obj, select: select_obj },
      });
    } else {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณาเลือกหน้าจอที่ต้องการจอง ...",
      });
    }
  };

  const GroupedData = (data) => {
    const groupedData = data.reduce((acc, curr) => {
      const id = curr.ScreenID;
      acc[id] = acc[id] ? acc[id] + 1 : 1;
      return acc;
    }, {});

    const result = Object.keys(groupedData).map((id) => ({
      ScreenID: parseInt(id), // Convert id to integer
      screen_booking_amount: groupedData[id] * booking_slot,
    }));

    return result;
  };

  const closeModal = () => setOpenConfirmBookingModal(false);

  return (
    <Modal title="Confirm Booking" onClose={closeModal}>
      <div className="flex flex-col items-center justify-center text-center min-h-full py-4">
        <PiWarningCircleFill size={140} color="#2F3847" />
        <div className="font-poppins text-2xl sm:text-4xl font-bold mt-2">
          ยืนยัน Confirm Booking?
        </div>
        <div className="font-poppins text-base sm:text-lg mt-3 max-w-2xl">
          ยืนยัน Confirm Booking : {bookingName}
          <br /> <b>Important:</b> เมื่อ Confirm Booking แล้ว
          จะไม่สามารถแก้ไข Slot ของ Media ได้อีก <br /> กดปุ่ม ‘ยืนยัน’
          เพื่อดำเนินการต่อไป.
        </div>
        <div className="flex flex-col items-center gap-3 mt-6 w-full">
          <button
            onClick={() => handleConfirmBookingScreen()}
            className="bg-primary hover:bg-primary-dark w-full sm:w-[300px] h-12 rounded-lg text-white font-poppins font-bold transition-colors"
          >
            ยืนยัน
          </button>
          <button
            onClick={closeModal}
            className="border-2 border-primary hover:bg-primary/5 w-full sm:w-[300px] h-12 rounded-lg text-primary font-poppins font-bold transition-colors"
          >
            ยกเลิก
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default Confirm_Static_Booking;
