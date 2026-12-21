import React, { useState } from "react";
import { AiOutlineMenu, AiOutlineSearch } from "react-icons/ai";
import { PiUserCircleFill } from "react-icons/pi";
import { MdKeyboardArrowDown } from "react-icons/md";
import { TooltipComponent } from "@syncfusion/ej2-react-popups";

import { UserProfile } from ".";
import { useStateContext } from "../contexts/ContextProvider";
import User from "../libs/admin";

const NavButton = ({ title, customFunc, icon, color, dotColor }) => (
  <TooltipComponent content={title} position="BottomCenter">
    <button
      type="button"
      onClick={() => customFunc()}
      style={{ color }}
      className="relative text-xl rounded-full p-3 hover:bg-light-gray"
    >
      <span
        style={{ background: dotColor }}
        className="absolute inline-flex rounded-full h-2 w-2 right-2 top-2"
      />
      {icon}
    </button>
  </TooltipComponent>
);

const search = () => {};

const Navbar = ({
  searchTerm = "",
  onSearch = () => {},
  placeholder = "Search...",
}) => {
  const {
    currentColor,
    activeMenu,
    setActiveMenu,
    handleClick,
    isClicked,
  } = useStateContext();

  const user = User.getCookieData();
  const select_campaign = User.getCampaign();

  const [showModal, setShowModal] = useState(false);

  const handleActiveMenu = () => setActiveMenu(!activeMenu);

  return (
    <div className="sticky top-0 z-[5] bg-main-bg dark:bg-main-dark-bg w-full">
      <div className="p-2 md:px-6 flex items-center gap-2">
        {select_campaign && (
          <div className="lg:hidden shrink-0">
            <NavButton
              title="Menu"
              customFunc={handleActiveMenu}
              color={"#6425FE"}
              icon={<AiOutlineMenu />}
            />
          </div>
        )}

        {/* Search */}
        <div className="flex-1 min-w-0 h-[52px] rounded-lg border border-gray-200 bg-white flex items-center px-3 gap-2">
          <AiOutlineSearch className="text-xl text-gray-400 shrink-0" />
          <input
            className="w-full h-full bg-transparent text-base font-poppins focus:outline-none"
            type="text"
            name="search"
            placeholder={placeholder}
            aria-label={placeholder}
            value={searchTerm}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>

        {/* Profile */}
        <div className="shrink-0">
          <TooltipComponent content="Profile" position="BottomCenter">
            <div
              className="flex items-center gap-2 cursor-pointer p-1 hover:bg-light-gray rounded-lg"
              onClick={() => setShowModal(!showModal)}
            >
              <PiUserCircleFill size={40} className="text-primary shrink-0" />
              <div className="hidden sm:block leading-tight">
                <div className="text-black font-bold text-14 font-poppins">
                  {user
                    ? `${user.user.firstname || "Name"} ${
                        user.user.lastname || "LastName"
                      }`
                    : ""}
                </div>
                <div className="text-gray-400 text-xs font-poppins">
                  {user ? user.user.role : ""}
                </div>
              </div>
              {!select_campaign && (
                <MdKeyboardArrowDown className="hidden sm:block text-gray-400 text-lg" />
              )}
            </div>
          </TooltipComponent>
          {!select_campaign && showModal && user && (
            <UserProfile
              user={user}
              after_login={false}
              setShowModal={setShowModal}
              showModal={showModal}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
