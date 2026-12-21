import React, { useState } from "react";
import { AiOutlineSearch } from "react-icons/ai";
import { TooltipComponent } from "@syncfusion/ej2-react-popups";

import { useStateContext } from "../contexts/ContextProvider";
import User from "../libs/admin";
import "./css/navbar.css";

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

const Navbar = ({ setSearchTerm, searchTerm }) => {
  const {
    currentColor,
    activeMenu,
    setActiveMenu,
    handleClick,
    isClicked,
    setScreenSize,
    screenSize,
  } = useStateContext();

  const user = User.getCookieData();
  const select_campaign = User.getCampaign();

  const [showModal, setShowModal] = useState(false);

  // การปรับ screenSize / activeMenu ตามขนาดจอย้ายไปที่ Layout shell (App.js) แล้ว

  const handleActiveMenu = () => setActiveMenu(!activeMenu);

  const searchByName = async (value) => {
    setSearchTerm(value);
  };

  return (
    <div className="w-full">
      <div className="py-2 relative">
        <div className="flex flex-row space-x-1">
          <div className="basis-full lg:basis-full h-[52px] rounded-lg border border-gray-200">
            <div className="flex">
              <NavButton
                customFunc={search}
                title="Search"
                color="grey"
                icon={<AiOutlineSearch />}
              />
              <input
                className="w-full h-[50px] rounded transition-all font-poppins focus:border-transparent focus:outline-none"
                type="text"
                name="search"
                placeholder="Search..."
                value={searchTerm ?? ""}
                onChange={(e) => searchByName(e.target.value)}
                autocomplete="off"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
