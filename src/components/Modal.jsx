import React, { useEffect, useRef, useState, useCallback } from "react";
import ReactDOM from "react-dom";
import { IoIosClose, IoMdEye, IoMdEyeOff } from "react-icons/io";
import { PiCaretUpDown, PiUserCircleFill } from "react-icons/pi";

// stack ของ modal ที่เปิดอยู่ — กด Esc ปิดเฉพาะตัวบนสุด
const modalStack = [];

// ล็อกการเลื่อนของ body แบบนับจำนวน: ผู้ล็อกหลายตัว (modal ซ้อน, drawer) ปลดครบแล้วค่อยคืนค่า
// (เดิมเก็บ/คืนค่า overflow ต่อ modal ทำให้ค้าง "hidden" เมื่อ modal สลับกันแบบซ้อนจังหวะ จนหน้า scroll ไม่ได้)
let scrollLocks = 0;
let scrollPrev = "";
export const lockBodyScroll = () => {
  if (scrollLocks === 0) {
    scrollPrev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLocks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks -= 1;
    if (scrollLocks === 0) document.body.style.overflow = scrollPrev;
  };
};

/**
 * Modal กลางของระบบ
 * - render ผ่าน portal ที่ document.body (ไม่ถูก stacking context ของ navbar/sidebar กดทับ)
 * - ปิดได้ด้วยปุ่ม X, กด Esc, หรือคลิกพื้นหลัง (closeOnBackdrop)
 * - ส่วนเนื้อหาเลื่อนได้เอง ไม่ใช้ความสูงตายตัว
 * - ทุก modal มีขนาดกรอบเท่ากัน (กว้างสูงสุด 7xl, สูง 88vh) ต่างกันแค่ layout ภายใน
 * - level: modal ซ้อน modal ให้ส่ง level={2} เพื่อให้อยู่ชั้นบน
 */
const Modal = ({
  title,
  subtitle,
  onClose,
  level = 1,
  closeOnBackdrop = true,
  footer,
  children,
}) => {
  const [closing, setClosing] = useState(false);
  const onCloseRef = useRef(onClose);
  const timerRef = useRef(null);
  onCloseRef.current = onClose;

  // เล่นแอนิเมชันปิดก่อน แล้วค่อยเรียก onClose จริง (parent จะ unmount modal)
  const requestClose = useCallback(() => {
    if (timerRef.current) return;
    setClosing(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      onCloseRef.current();
    }, 160);
  }, []);

  useEffect(() => {
    const id = {};
    modalStack.push(id);
    const onKey = (e) => {
      if (e.key === "Escape" && modalStack[modalStack.length - 1] === id)
        requestClose();
    };
    document.addEventListener("keydown", onKey);
    const unlock = lockBodyScroll();
    return () => {
      document.removeEventListener("keydown", onKey);
      modalStack.splice(modalStack.indexOf(id), 1);
      unlock();
      clearTimeout(timerRef.current);
    };
  }, [requestClose]);

  return ReactDOM.createPortal(
    <div
      className={`fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 motion-reduce:animate-none ${
        closing ? "animate-fade-out" : "animate-fade-in"
      }`}
      style={{ zIndex: 1000 + level * 10 }}
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) requestClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`relative flex flex-col w-full max-w-7xl h-[92vh] sm:h-[88vh] max-h-[860px] bg-white rounded-xl shadow-xl motion-reduce:animate-none ${
          closing ? "animate-modal-out" : "animate-modal-in"
        }`}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={requestClose}
          className="absolute top-3 right-3 z-10 bg-[#E8E8E8] hover:bg-[#dcdcdc] rounded-full w-10 h-10 flex justify-center items-center transition-colors"
        >
          <IoIosClose size={25} color={"#6425FE"} />
        </button>

        {(title || subtitle) && (
          <div className="shrink-0 text-center px-14 pt-8 pb-4 sm:pt-10">
            {title && (
              <h2 className="font-poppins text-3xl md:text-5xl font-bold text-ink">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="font-poppins text-sm lg:text-lg text-muted mt-2">
                {subtitle}
              </p>
            )}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 py-4">
          {children}
        </div>

        {footer && (
          <div className="shrink-0 flex justify-center gap-3 px-4 sm:px-8 py-4 border-t border-line">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

// ช่องฟอร์มแบบ label อยู่บน (ใช้ร่วมกันในทุก modal แบบฟอร์ม)
export const Field = ({ label, children }) => (
  <div>
    <label className="block font-poppins text-sm font-semibold text-ink-soft mb-1.5">
      {label}
    </label>
    {children}
  </div>
);

// การ์ดจัดกลุ่มฟิลด์ในฟอร์ม
export const Section = ({ title, children, className = "" }) => (
  <section className={`border border-line rounded-xl p-4 sm:p-6 ${className}`}>
    {title && (
      <h3 className="font-poppins font-bold text-xl text-ink mb-4">{title}</h3>
    )}
    <div className="space-y-4">{children}</div>
  </section>
);

// ---- ส่วนประกอบฟอร์มที่ใช้ร่วมกันในทุก modal ----
export const inputCls =
  "w-full py-2 px-3 text-base border-2 rounded-2xl outline-none font-poppins focus:border-primary transition-colors";

export const logoOf = (name, logo) =>
  logo ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(
    name || ""
  )}&background=000000&color=fff`;

export const PasswordInput = ({
  value,
  onChange,
  placeholder,
  visible,
  onToggle,
  autoComplete,
}) => (
  <div className="flex items-center gap-2">
    <input
      className={inputCls}
      type={visible ? "text" : "password"}
      placeholder={placeholder}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      autoComplete={autoComplete}
    />
    <button
      type="button"
      aria-label={visible ? "Hide password" : "Show password"}
      className="shrink-0 p-1"
      onClick={onToggle}
    >
      {visible ? (
        <IoMdEyeOff className="text-primary hover:text-primary-dark" size={26} />
      ) : (
        <IoMdEye className="text-primary hover:text-primary-dark" size={26} />
      )}
    </button>
  </div>
);

// ปุ่มเปิดหน้าเลือก (BU / Customer)
export const SelectorButton = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`${inputCls} relative text-left bg-white`}
  >
    {label}
    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
      <PiCaretUpDown size={20} color="#6425FE" />
    </span>
  </button>
);

// รูปย่อของรายการที่เลือกไว้
export const Thumbs = ({ ids, getImg }) =>
  ids.length > 0 ? (
    <div className="flex flex-wrap items-center gap-3 mt-2">
      {ids.map((item, index) => (
        <img
          key={index}
          className="w-12 h-12 rounded-lg object-contain border border-line"
          src={getImg(item)}
          alt=""
        />
      ))}
    </div>
  ) : null;

// การ์ดผู้ใช้ฝั่งซ้ายของ modal รหัสผ่าน
export const UserBadge = ({ username, name, role }) => (
  <div className="md:col-span-2 bg-surface rounded-xl p-6 flex flex-col items-center text-center justify-center">
    <PiUserCircleFill size={96} className="text-primary" />
    <div className="font-poppins font-bold text-xl text-ink mt-2 break-all">
      {name || username}
    </div>
    {name && <div className="font-poppins text-muted break-all">{username}</div>}
    {role && <div className="font-poppins text-sm text-muted mt-1">{role}</div>}
  </div>
);

// การ์ดเลือกรายการ (checkbox + รูป + ชื่อ) ใช้ใน Select BU / Select Customer
export const SelectCard = ({ name, sub, img, checked, onToggle }) => (
  <div className="flex flex-col items-center text-center">
    <div className="relative w-full max-w-[240px]">
      <input
        type="checkbox"
        aria-label={name}
        className="absolute top-3 left-3 w-5 h-5 accent-[#6425FE]"
        onChange={onToggle}
        checked={checked}
      />
      <img
        className="w-full aspect-square object-contain border border-gray-200 rounded-lg"
        src={img}
        alt={name}
      />
    </div>
    <button onClick={onToggle} className="w-full mt-2">
      <div className="font-poppins text-base sm:text-xl font-bold hover:text-primary break-words">
        {name}
      </div>
      <div className="font-poppins text-[#6F6F6F] text-sm">{sub}</div>
    </button>
  </div>
);

export default Modal;
