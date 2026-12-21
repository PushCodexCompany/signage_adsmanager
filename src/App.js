import React, { useEffect, useRef } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { Sidebar } from "./components";
import { Login, Brands, User_Account } from "./pages";
import Routing from "./route/routing";
import cookie from "react-cookies";
import "./App.css";
import User, {
  SIGNAGE_ACCOUNT_COOKIE,
  SIGNAGE_BRAND_CODE_COOKIE,
  SIGNAGE_BRAND_COOKIE,
  SIGNAGE_MEMBER_COOKIE,
  SIGNAGE_MERCHANDISE_COOKIE,
  SIGNAGE_PERMISSION_COOKIE_TOKEN,
  SIGNAGE_STORAGE_COOKIE_TOKEN,
} from "./libs/admin";

import { useStateContext } from "./contexts/ContextProvider";
import { lockBodyScroll } from "./components/Modal";

const RedirectToAdsManager = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/");
  }, [navigate]);

  return null; // This component doesn't render anything
};

// breakpoint ที่ sidebar เปลี่ยนจาก drawer (มือถือ/แท็บเล็ต) เป็น docked (เดสก์ท็อป) = Tailwind `lg`
const DESKTOP_MIN_WIDTH = 1024;

// Layout shell หลังเข้าระบบ: Sidebar + พื้นที่เนื้อหา
//  - >= lg : sidebar ติดซ้าย (กดปุ่มเมนูเพื่อซ่อน/แสดง) เนื้อหาเลื่อนหนี
//  - <  lg : sidebar เป็น drawer ทับเนื้อหา มี backdrop กดเพื่อปิด
const Shell = ({ has_sidebar }) => {
  const { activeMenu, setActiveMenu, setScreenSize, screenSize } =
    useStateContext();
  const location = useLocation();
  const was_desktop = useRef(window.innerWidth >= DESKTOP_MIN_WIDTH);

  // ติดตามขนาดจอ: เปลี่ยนสถานะเมนูเฉพาะตอนข้าม breakpoint (ไม่ทับที่ผู้ใช้กดเปิด/ปิดเอง)
  useEffect(() => {
    const onResize = () => {
      const width = window.innerWidth;
      setScreenSize(width);
      const is_desktop = width >= DESKTOP_MIN_WIDTH;
      if (is_desktop !== was_desktop.current) {
        was_desktop.current = is_desktop;
        setActiveMenu(is_desktop);
      }
    };
    window.addEventListener("resize", onResize);
    onResize();
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // drawer: เปลี่ยนหน้าแล้วปิดเอง
  useEffect(() => {
    if (window.innerWidth < DESKTOP_MIN_WIDTH) setActiveMenu(false);
  }, [location.pathname]);

  const is_drawer = screenSize < DESKTOP_MIN_WIDTH;

  // drawer เปิดอยู่: ล็อกการเลื่อนของหน้าด้านหลัง
  useEffect(() => {
    if (!has_sidebar || !is_drawer || !activeMenu) return undefined;
    return lockBodyScroll();
  }, [has_sidebar, is_drawer, activeMenu]);

  return (
    <div className="relative min-h-screen min-h-[100dvh] bg-main-bg dark:bg-main-dark-bg">
      {has_sidebar && (
        <>
          <div
            className={`lg:hidden fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${
              activeMenu ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            onClick={() => setActiveMenu(false)}
            aria-hidden="true"
          />
          <aside
            className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white dark:bg-secondary-dark-bg shadow-xl lg:shadow-md transition-[transform,visibility] duration-300 ease-in-out ${
              activeMenu ? "translate-x-0 visible" : "-translate-x-full invisible"
            }`}
          >
            <Sidebar />
          </aside>
        </>
      )}

      <div
        className={`min-w-0 min-h-screen transition-[margin] duration-300 ease-in-out ${
          has_sidebar && activeMenu ? "lg:ml-72" : ""
        }`}
      >
        <main className="app-main">
          <Routing />
        </main>
      </div>
    </div>
  );
};

const App = () => {
  const {
    setCurrentColor,
    setCurrentMode,
    currentMode,
    activeMenu,
    currentColor,
    themeSettings,
    setThemeSettings,
  } = useStateContext();

  useEffect(() => {
    const currentThemeColor = localStorage.getItem("colorMode");
    const currentThemeMode = localStorage.getItem("themeMode");

    const pathname = window.location.pathname;
    if (pathname === "/") {
      clearCookiesOnUnload();
      window.location.href = "/adsmanager";
    }
    if (pathname === "/adsmanager") {
      const member_cookie = User.getCookieData();
      const permission_cookie = User.getPermission();
      if (member_cookie || permission_cookie) {
        clearCookiesOnUnload();
        window.location.reload();
      }
    }
    if (currentThemeColor && currentThemeMode) {
      setCurrentColor(currentThemeColor);
      setCurrentMode(currentThemeMode);
    }

    return () => {
      // Cleanup: Remove event listener
      window.removeEventListener("beforeunload", clearCookiesOnUnload);
    };
  }, []);

  const clearCookiesOnUnload = () => {
    cookie.remove(SIGNAGE_BRAND_COOKIE, { path: "/" });
    cookie.remove(SIGNAGE_ACCOUNT_COOKIE, { path: "/" });
    cookie.remove(SIGNAGE_MERCHANDISE_COOKIE, { path: "/" });
    cookie.remove(SIGNAGE_BRAND_CODE_COOKIE, { path: "/" });
    cookie.remove(SIGNAGE_MEMBER_COOKIE, { path: "/" });
    cookie.remove(SIGNAGE_PERMISSION_COOKIE_TOKEN, { path: "/" });
    cookie.remove(SIGNAGE_STORAGE_COOKIE_TOKEN, { path: "/" });
  };

  const user = User.getCookieData();
  const select_campaign = User.getCampaign();
  const select_merchandise = User.getMerchandise();

  return (
    <div className={currentMode === "Dark" ? "dark" : ""}>
      <BrowserRouter basename={`${process.env.REACT_APP_SUB_DIR}`}>
        {user ? (
          <Shell has_sidebar={!!select_campaign} />
        ) : (
          <>
            <Routes>
              <Route exact path={`/`} element={<Login />} />
              <Route exact path={`/brand`} element={<Brands />} />
              <Route exact path={`/user_account`} element={<User_Account />} />
              <Route path="*" element={<RedirectToAdsManager />} />
            </Routes>
          </>
        )}
      </BrowserRouter>
    </div>
  );
};

export default App;
