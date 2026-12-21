import React from "react";
import empty_img from "../assets/img/empty_img.png";

/**
 * แสดงเมื่อไม่มีข้อมูล (ตาราง/รายการว่าง)
 * - loading: แสดงสถานะกำลังโหลดแทน (กันกะพริบ "ไม่มีข้อมูล" ก่อนโหลดเสร็จ)
 */
const EmptyState = ({
  title = "No data found",
  description,
  loading = false,
  className = "",
  children,
}) => (
  <div
    className={`flex flex-col items-center justify-center text-center py-16 px-4 ${className}`}
  >
    {loading ? (
      <>
        <div className="w-10 h-10 rounded-full border-4 border-line border-t-primary animate-spin" />
        <p className="font-poppins text-muted mt-4">Loading...</p>
      </>
    ) : (
      <>
        <img
          src={empty_img}
          alt=""
          className="w-24 h-24 object-contain opacity-50"
        />
        <h3 className="font-poppins font-bold text-xl text-ink mt-4">
          {title}
        </h3>
        {description && (
          <p className="font-poppins text-sm text-muted mt-1 max-w-sm">
            {description}
          </p>
        )}
        {children && <div className="mt-4">{children}</div>}
      </>
    )}
  </div>
);

export default EmptyState;
