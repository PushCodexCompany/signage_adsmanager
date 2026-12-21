import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useStateContext } from "../contexts/ContextProvider";
import cookie from "react-cookies";
import User, {
  SIGNAGE_BRAND_COOKIE,
  SIGNAGE_BRAND_CODE_COOKIE,
} from "../libs/admin";

import { MdOutlineSettings, MdOutlineLogout, MdFolderOpen, MdOutlineMarkunreadMailbox, MdSettings } from "react-icons/md";
import { GrMultimedia } from "react-icons/gr";
import Permission from "../libs/permission";

import { SlScreenDesktop } from "react-icons/sl";
import { HiOutlineChartSquareBar, HiOutlineNewspaper } from "react-icons/hi";
import {
  IoDocumentTextOutline,
  IoShieldOutline,
  IoPersonOutline,
} from "react-icons/io5";
import { RiFileEditLine } from "react-icons/ri";
import { AiOutlineIdcard } from "react-icons/ai";
import { IoIosArrowDown, IoIosClose } from "react-icons/io";
import { BiPurchaseTag } from "react-icons/bi";
import { FaRegListAlt, FaRegCalendarCheck } from "react-icons/fa";
import { TbReport } from "react-icons/tb";

import default_logo from "../assets/img/codex_logo.png";

export const links = [
  {
    title: "Main menu",
    links: [
      {
        name: "Dashboard",
        link: "dashboard",
        icon: <HiOutlineChartSquareBar size={27} />,
        notification: { is_notification: false, amount: 0 },
        submenu: [
          {
            name: "Dashboard",
            link: "dashboard",
            icon: <HiOutlineChartSquareBar size={27} />,
          },
          {
            name: "Report",
            link: "report",
            icon: <TbReport size={27} />,
          },
        ],
      },
      {
        name: "Booking",
        link: "booking",
        icon: <RiFileEditLine size={27} />,
        notification: { is_notification: false, amount: 0 },
        submenu: [
          {
            name: "Digital Booking Screen",
            link: "booking",
            icon: <SlScreenDesktop size={27} />,
          },
          // {
          //   name: "Static Booking Screen",
          //   link: "static_booking",
          //   icon: <MdOutlineMarkunreadMailbox size={27} />,
          // },
        ],
      },
      {
        name: "Screens",
        link: "screen",
        icon: <SlScreenDesktop size={27} />,
        notification: { is_notification: false, amount: 0 },
        submenu: [
          {
            name: "Digital Screen",
            link: "screen",
            icon: <SlScreenDesktop size={27} />,
          },
          // {
          //   name: "Static Screen",
          //   link: "static_screen",
          //   icon: <MdOutlineMarkunreadMailbox size={27} />,
          // },
        ],
      },
      {
        name: "Log Management",
        link: "logmanagement",
        icon: <HiOutlineNewspaper size={27} />,
        notification: { is_notification: false, amount: 0 },
        submenu: [
          {
            name: "Activities Log",
            link: "log_management/activities_log",
            icon: <FaRegListAlt size={27} />,
          },
          {
            name: "Media Log",
            link: "log_management/media_log",
            icon: <GrMultimedia size={27} />,
          },
          {
            name: "Screen",
            link: "log_management/screen",
            icon: <SlScreenDesktop size={27} />,
          },
        ],
      },
      {
        name: "Media Libraly",
        link: "media_libraly",
        icon: <MdFolderOpen size={27} />,
        notification: { is_notification: false, amount: 0 },
      },
      {
        name: "Customer",
        link: "merchandise",
        icon: <IoDocumentTextOutline size={27} />,
        notification: { is_notification: false, amount: 0 },
      },
      // {
      //   name: "Analytics",
      //   link: "analytic",
      //   icon: <SlChart size={27} />,
      //   notification: { is_notification: false, amount: 0 },
      // },
    ],
  },
  {
    title: "Preference",
    links: [
      {
        name: "Setting",
        link: "setting",
        icon: <MdOutlineSettings size={27} />,
        notification: { is_notification: false, amount: 0 },
        submenu: [
          {
            name: "User Managament",
            icon: <AiOutlineIdcard size={27} />,
            submenu: [
              {
                name: "User",
                link: "setting/user_management/user",
                icon: <AiOutlineIdcard size={27} />,
              },
              {
                name: "Role And Permission",
                link: "setting/user_management/role_permission",
                icon: <IoPersonOutline size={27} />,
              },
            ],
          },
          {
            name: "Media Rule",
            link: "setting/media_rule",
            icon: <IoShieldOutline size={27} />,
          },
          // {
          //   name: "Content Type",
          //   link: "setting/content_type",
          //   icon: <BiShapeSquare size={27} />,
          // },
          {
            name: "Tag Management",
            link: "setting/tag_management",
            icon: <BiPurchaseTag size={27} />,
          },
          {
            name: "Configuration",
            link: "setting/configuration",
            icon: <MdSettings size={27} />,
          },
        ],
      },
      // {
      //   name: "Help & Center",
      //   link: "help_center",
      //   icon: <MdInfoOutline size={27} />,
      //   notification: { is_notification: false, amount: 0 },
      // },
      {
        name: "Log Out",
        link: "logout",
        icon: <MdOutlineLogout size={27} />,
        notification: { is_notification: false, amount: 0 },
      },
    ],
  },
];

// ---------- helpers ----------
const isPathActive = (link, pathname) =>
  !!link && (pathname === `/${link}` || pathname.startsWith(`/${link}/`));

// กลุ่ม (มี submenu) active เมื่อลูกตัวใดตัวหนึ่ง active, เมนูเดี่ยว active เมื่อ path ตรงกัน
const isItemActive = (item, pathname) =>
  Array.isArray(item.submenu)
    ? item.submenu.some((child) => isItemActive(child, pathname))
    : isPathActive(item.link, pathname);

// รวม key ของกลุ่มที่มีหน้าปัจจุบันอยู่ข้างใน เพื่อเปิดไว้อัตโนมัติ
const collectOpenKeys = (items, pathname, parentKey, acc) => {
  items.forEach((item) => {
    if (Array.isArray(item.submenu)) {
      const key = `${parentKey}/${item.name.trim()}`;
      if (isItemActive(item, pathname)) acc[key] = true;
      collectOpenKeys(item.submenu, pathname, key, acc);
    }
  });
  return acc;
};

const MenuItem = ({
  item,
  depth = 0,
  pathname,
  openMap,
  toggle,
  go,
  parentKey,
}) => {
  const hasSub = Array.isArray(item.submenu);
  if (hasSub && item.submenu.length === 0) return null; // ไม่มีสิทธิ์เห็นเมนูย่อยเลย

  const key = `${parentKey}/${item.name.trim()}`;
  const open = !!openMap[key];
  const active = isItemActive(item, pathname);

  return (
    <li>
      <button
        type="button"
        onClick={() => (hasSub ? toggle(key) : item.link && go(item.link))}
        aria-current={active && !hasSub ? "page" : undefined}
        aria-expanded={hasSub ? open : undefined}
        className={`w-full flex items-center gap-2 px-4 ${
          depth === 0 ? "py-3" : "py-2"
        } rounded-lg text-sm font-medium font-poppins text-left transition-colors ${
          active
            ? hasSub
              ? "text-primary"
              : "bg-primary/10 text-primary"
            : "text-ink-soft hover:bg-light-gray hover:text-primary"
        }`}
      >
        <span className="menu-icon shrink-0">{item.icon}</span>
        <div className="flex-1 truncate">{item.name}</div>
        {item.notification?.is_notification && (
          <div className="bg-red-500 text-white rounded-full px-2 py-0.5 text-xs">
            {item.notification.amount}
          </div>
        )}
        {hasSub && (
          <IoIosArrowDown
            size={20}
            className={`shrink-0 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        )}
      </button>
      {hasSub && open && (
        <ul className="mt-2 ml-8 space-y-1">
          {item.submenu.map((child, i) => (
            <MenuItem
              key={i}
              item={child}
              depth={depth + 1}
              pathname={pathname}
              openMap={openMap}
              toggle={toggle}
              go={go}
              parentKey={key}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

const SidebarMain = () => {
  const { setActiveMenu } = useStateContext();

  const [logo_img, setLogoImg] = useState(default_logo);
  const [menu, setMenu] = useState([]);
  const [openMap, setOpenMap] = useState({});
  const [can_switch_brand, setCanSwitchBrand] = useState(false);

  const navigate = useNavigate();
  const { pathname } = useLocation();

  const closeOnSmallScreen = () => {
    if (window.innerWidth < 1024) setActiveMenu(false);
  };

  // กดโลโก้: กลับไปหน้าเลือก BU
  // หน้า Brands จะเด้งกลับ dashboard ถ้ายังมี cookie BU ค้างอยู่ จึงต้องล้าง cookie BU ก่อน
  // แล้วโหลดหน้าใหม่ (Shell อ่านค่า BU จาก cookie ตอน render)
  // ผู้ใช้ที่ไม่มีสิทธิ์เข้าหน้า Brands จะกลับ dashboard แทน (กันหลุดจาก BU ที่เลือกอยู่)
  const handleBackToBrand = () => {
    if (!can_switch_brand) {
      closeOnSmallScreen();
      navigate("/dashboard");
      return;
    }
    cookie.remove(SIGNAGE_BRAND_COOKIE, { path: "/" });
    cookie.remove(SIGNAGE_BRAND_CODE_COOKIE, { path: "/" });
    window.location.href = `${process.env.REACT_APP_SUB_DIR}/brand`;
  };

  useEffect(() => {
    const loadLogo = async () => {
      try {
        const { token } = User.getCookieData();
        const { brand_id } = User.getCampaign();
        const data = await User.getBrand(token);
        const brand = Array.isArray(data)
          ? data.find((items) => items.BrandCode === brand_id)
          : null;
        setLogoImg(brand?.BrandLogo || default_logo);
      } catch (e) {
        setLogoImg(default_logo);
      }
    };
    loadLogo();
  }, []);

  useEffect(() => {
    checkPermissionView();
  }, []);

  // เปิดกลุ่มเมนูที่มีหน้าปัจจุบันอยู่ข้างในอัตโนมัติ (รวมตอน refresh / เข้าลิงก์ตรง)
  useEffect(() => {
    const keys = collectOpenKeys(menu.flatMap((c) => c.links), pathname, "", {});
    setOpenMap((prev) => ({ ...prev, ...keys }));
  }, [menu, pathname]);

  const toggleSubmenu = (key) =>
    setOpenMap((prev) => ({ ...prev, [key]: !prev[key] }));

  const checkPermissionView = () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    setCanSwitchBrand(!!permissions.brandMgt?.view);
    const menu = [
      {
        title: "Main menu",
        links: [
          {
            name: "Dashboard",
            link: "dashboard",
            icon: <HiOutlineChartSquareBar size={27} />,
            notification: { is_notification: false, amount: 0 },
            submenu: [
              {
                name: "Dashboard ",
                link: "dashboard",
                icon: <HiOutlineChartSquareBar size={27} />,
              },
              {
                name: "Report ",
                link: "report",
                icon: <TbReport size={27} />,
              },
            ],
          },
        ],
      },
      {
        title: "Preference",
        links: [
          {
            name: "Setting",
            link: "setting",
            icon: <MdOutlineSettings size={27} />,
            notification: { is_notification: false, amount: 0 },
            submenu: [
              {
                name: "User Managament",
                icon: <AiOutlineIdcard size={27} />,
                submenu: [],
              },
            ],
          },
          {
            name: "Log Out",
            link: "logout",
            icon: <MdOutlineLogout size={27} />,
            notification: { is_notification: false, amount: 0 },
          },
        ],
      },
    ];

    if (permissions.digiBookingMgt?.view) {
      menu[0].links.push({
        name: "Booking",
        link: "booking",
        icon: <RiFileEditLine size={27} />,
        notification: { is_notification: false, amount: 0 },
        submenu: [
          {
            name: "Digital Booking ",
            link: "booking",
            icon: <SlScreenDesktop size={27} />,
          },
          {
            name: "Static Booking",
            link: "static_booking",
            icon: <MdOutlineMarkunreadMailbox size={27} />,
          },
          {
            name: "Event Booking ",
            link: "event_booking",
            icon: <FaRegCalendarCheck size={27} />,
          },
        ],
      });
    }

    if (permissions.digiScrnMgt?.view) {
      menu[0].links.push({
        name: "Screens",
        link: "screen",
        icon: <SlScreenDesktop size={27} />,
        notification: { is_notification: false, amount: 0 },
        submenu: [
          {
            name: "Digital Screen",
            link: "screen",
            icon: <SlScreenDesktop size={27} />,
          },
          {
            name: "Static Screen",
            link: "static_screen",
            icon: <MdOutlineMarkunreadMailbox size={27} />,
          },
        ],
      });
    }

    let logManagementEntry = {
      name: "Log Management",
      link: "logmanagement",
      icon: <HiOutlineNewspaper size={27} />,
      notification: { is_notification: false, amount: 0 },
      submenu: [],
    };

    if (permissions.actLog?.view) {
      logManagementEntry.submenu.push({
        name: "Activities Log",
        link: "log_management/activities_log",
        icon: <FaRegListAlt size={27} />,
      });
    }

    if (permissions.mdLog?.view) {
      logManagementEntry.submenu.push({
        name: "Media Log",
        link: "log_management/media_log",
        icon: <GrMultimedia size={27} />,
      });
    }

    if (permissions.scrLog?.view) {
      logManagementEntry.submenu.push({
        name: "Screen",
        link: "log_management/screen",
        icon: <SlScreenDesktop size={27} />,
      });
    }

    if (logManagementEntry.submenu.length > 0) {
      menu[0].links.push(logManagementEntry);
    }

    if (permissions.mdLib?.view) {
      menu[0].links.push({
        name: "Media Libraly",
        link: "media_libraly",
        icon: <MdFolderOpen size={27} />,
        notification: { is_notification: false, amount: 0 },
      });
    }

    if (permissions.adMerch?.view) {
      menu[0].links.push({
        name: "Customer",
        link: "merchandise",
        icon: <IoDocumentTextOutline size={27} />,
        notification: { is_notification: false, amount: 0 },
      });
    }

    if (permissions.userMgt?.view) {
      menu[1].links[0].submenu[0].submenu.push({
        name: "User",
        link: "setting/user_management/user",
        icon: <AiOutlineIdcard size={27} />,
      });
    }

    if (permissions.roleMgt?.view) {
      menu[1].links[0].submenu[0].submenu.push({
        name: "Role And Permission",
        link: "setting/user_management/role_permission",
        icon: <IoPersonOutline size={27} />,
      });
    }

    if (permissions.mdRule?.view) {
      menu[1].links[0].submenu.push({
        name: "Media Rule",
        link: "setting/media_rule",
        icon: <IoShieldOutline size={27} />,
      });
    }

    if (permissions.tagMgt?.view) {
      menu[1].links[0].submenu.push({
        name: "Tag Management",
        link: "setting/tag_management",
        icon: <BiPurchaseTag size={27} />,
      });
    }

    if (permissions.conf?.view) {
      menu[1].links[0].submenu.push({
        name: "Configuration",
        link: "setting/configuration",
        icon: <MdSettings size={27} />,
      });
    }

    setMenu(menu);
  };

  return (
    <nav className="h-full flex flex-col" aria-label="Main navigation">
      <div className="shrink-0 flex items-center px-4 pt-8 pb-4 border-b border-line">
        <button
          type="button"
          onClick={handleBackToBrand}
          title={can_switch_brand ? "Back to BU selection" : "Dashboard"}
          className="flex-1 min-w-0 flex items-center justify-center"
        >
          <img
            src={logo_img}
            alt="Logo"
            className="w-1/2 max-h-28 h-auto object-contain"
          />
        </button>
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setActiveMenu(false)}
          className="lg:hidden ml-2 p-1.5 rounded-full text-primary hover:bg-light-gray"
        >
          <IoIosClose size={28} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 mt-2">
        {menu.map((category, index) => (
          <div key={index} className="mb-5">
            <h2 className="px-4 mb-2 text-sm uppercase text-gray-400 font-poppins">
              {category.title}
            </h2>
            <ul className="space-y-1">
              {category.links.map((link, i) => (
                <MenuItem
                  key={i}
                  item={link}
                  pathname={pathname}
                  openMap={openMap}
                  toggle={toggleSubmenu}
                  go={(to) => navigate(`/${to}`)}
                  parentKey=""
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
};

export default SidebarMain;
