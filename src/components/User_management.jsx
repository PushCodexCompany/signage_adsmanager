import React, { useState, useEffect } from "react";

import Modal, {
  Field,
  Section,
  inputCls,
  logoOf,
  SelectorButton,
  Thumbs,
  SelectCard,
} from "./Modal";
import { GridTable } from "../libs/user_grid";
import Swal from "sweetalert2";
import Permission from "../libs/permission";
import Encryption from "../libs/encryption";
import User from "../libs/admin";
import Filter from "../components/Custom_Filter";
import EmptyState from "./EmptyState";

const User_Management = ({
  setShowUserMng,
  showUserMng,
  setFactChgPassword,
  fact_chgPassword,
}) => {
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [filter, setFilter] = useState([]);

  const [user_lists, setUserLists] = useState([]);
  const [default_account, setDefaultAccount] = useState([]);
  const [default_roles, setDefaultRoles] = useState([]);
  const [default_brand, setDefaultBrand] = useState([]);
  const [default_merchandise, setDefaultMerchandise] = useState([]);

  //Register
  const [reg_username, setRegUserName] = useState(null);
  const [reg_email, setRegEmail] = useState(null);
  const [reg_name, setRegName] = useState(null);
  const [reg_lastname, setRegLastname] = useState(null);
  const [reg_password, setRegPassword] = useState(null);
  const [reg_re_password, setRegRePassword] = useState(null);
  const [reg_role, setRegRole] = useState(null);
  const [reg_account, setRegAccount] = useState(null);
  const [reg_brand, setRegBrand] = useState([]);
  const [reg_merchandise, setRegMerchandise] = useState([]);

  const [showRegister, setShowRegister] = useState(false);
  const [showBrandModal, setShowBrandModal] = useState(false);
  const [showMerchandiseModal, setShowMerchandiseModal] = useState(false);
  const [page_permission, setPagePermission] = useState([]);

  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [filter_screen, setFilterScreen] = useState([]);
  const [all_pages, setAllPages] = useState(null);
  const [searchTerm, setSearchTerm] = useState(null);
  const [users_loaded, setUsersLoaded] = useState(false);

  const { token } = User.getCookieData();

  useEffect(() => {
    fetchBrandAndMerchandise();
    fetchRoleData();
    fetchAccount();
    setPermission();
  }, []);

  useEffect(() => {
    fetchUsersList();
  }, []);

  const fetchUsersList = async () => {
    try {
      const data =
        searchTerm === null
          ? await User.getUsersList(token, 1)
          : await User.getUsersList(token, 1, searchTerm);
      setUserLists(data.users);
      if (data.pagination.length > 0) {
        setAllPages(data.pagination[0].totalpage);
      }
    } finally {
      setUsersLoaded(true);
    }
  };

  const findBrandByID = (brandID, brand) => {
    const value = brand.filter((brand) => brandID.includes(brand.BrandID));
    return value;
  };

  const fetchAccount = async () => {
    const lists = await User.getUserAccount(token);
    setDefaultAccount(lists);
  };

  const fetchRoleData = async () => {
    const roles = await User.getUserRoles(token);
    setDefaultRoles(roles);
  };

  const fetchBrandAndMerchandise = async () => {
    const brand = await User.getBrand(token);
    const merchandise = await User.getMerchandiseList(token);
    setDefaultBrand(brand);
    setDefaultMerchandise(merchandise);
  };

  const setPermission = async () => {
    const { user } = User.getCookieData();
    if (user.role === "Super Admin") {
      setIsSuperAdmin(true);
    }
    const { permissions } = Permission.convertPermissionValuesToBoolean([user]);
    setPagePermission(permissions?.user);
  };

  const toggleStatusSelect = () => {
    setIsStatusOpen((prevIsOpen) => !prevIsOpen);
  };

  const toggleRoleSelect = () => {
    setIsRoleOpen((prevIsOpen) => !prevIsOpen);
  };

  const handleStatusChange = (event) => {
    const selectedValue = event.target.value;
    if (selectedValue === "0") {
      alert("Please select a valid status.");
    } else {
      setFilter((prevFilter) => {
        if (prevFilter.includes(selectedValue)) {
          return prevFilter; // Already selected, no change
        } else {
          return [...prevFilter, selectedValue]; // Add the selected value to the filter state
        }
      });
    }
  };

  const removeFilter = (event) => {
    const selectedValue = event;
    const updatedFilter = filter.filter((value) => value !== selectedValue);
    setFilter(updatedFilter);
  };

  const clearFilter = () => {
    setFilter([]);
  };

  const handleCheckboxChange = (id, type) => {
    if (type === "brand") {
      const newCheckedItems = [...reg_brand];
      if (newCheckedItems.includes(id)) {
        const indexToRemove = newCheckedItems.indexOf(id);
        newCheckedItems.splice(indexToRemove, 1);
      } else {
        newCheckedItems.push(id);
      }
      setRegBrand(newCheckedItems);
    } else if (type === "merchandise") {
      const newCheckedItems = [...reg_merchandise];
      if (newCheckedItems.includes(id)) {
        const indexToRemove = newCheckedItems.indexOf(id);
        newCheckedItems.splice(indexToRemove, 1);
      } else {
        newCheckedItems.push(id);
      }
      setRegMerchandise(newCheckedItems);
    }
  };

  const saveBrandReg = () => {
    const sortBrand = reg_brand.slice().sort((a, b) => a - b);
    setRegBrand(sortBrand);
    setShowBrandModal(!showBrandModal);
  };

  const saveBrandMerchandise = () => {
    const sortMerch = reg_merchandise.slice().sort((a, b) => a - b);
    setRegMerchandise(sortMerch);
    setShowMerchandiseModal(!showMerchandiseModal);
  };

  const toggleSelectAllCustomers = () => {
    if (reg_merchandise.length === default_merchandise.length) {
      // Deselect All
      setRegMerchandise([]);
    } else {
      // Select All
      const allCustomer = default_merchandise.map((item) => item.AdvertiserID);
      setRegMerchandise(allCustomer);
    }
  };

  const findBrandImg = (id) => {
    const brand = default_brand?.find((item) => item.BrandID === id);
    return brand
      ? brand.BrandLogo ||
          `https://ui-avatars.com/api/?name=${
            brand.BrandName
          }&background=${"000000"}&color=fff`
      : null;
  };

  const findMerchImg = (id) => {
    const merchandise = default_merchandise?.find(
      (item) => item.AdvertiserID === id
    );
    return merchandise ? merchandise.AdvertiserLogo : null;
  };

  const registerNewUser = async () => {
    if (!reg_username) {
      Swal.fire({
        icon: "error",
        title: "Register Failed ...",
        text: "กรุณากรอกชื่อผู้ใช้งาน!",
      });
      return;
    }

    if (!reg_name) {
      Swal.fire({
        icon: "error",
        title: "Register Failed ...",
        text: "กรุณากรอกชื่อ!",
      });
      return;
    }

    if (!reg_password) {
      Swal.fire({
        icon: "error",
        title: "Register Failed ...",
        text: "กรุณากรอกรหัสผ่าน!",
      });
    }

    if (!reg_re_password) {
      Swal.fire({
        icon: "error",
        title: "Register Failed ...",
        text: "กรุณายืนยันรหัสผ่าน!",
      });
    }

    if (reg_password === reg_re_password) {
      const value = {
        username: reg_username,
        firstname: reg_name,
        lastname: reg_lastname,
        email: reg_email,
        profileemail: reg_email,
        password: reg_password,
        roleid: reg_role,
        accountcode: reg_account,
        accesscontent: {
          brands: reg_brand.map(String),
          merchandise: reg_merchandise,
        },
      };

      const { token } = User.getCookieData();
      const encrypted = await Encryption.encryption(
        value,
        "create_user",
        false
      );

      const data = await User.createUser(encrypted, token);
      if (data.code === 200) {
        Swal.fire({
          icon: "success",
          title: "สร้างผู้ใช้งานสำเร็จ!",
          text: `สร้างผู้ใช้งานสำเร็จ!`,
        }).then(async (result) => {
          if (
            result.isConfirmed ||
            result.dismiss === Swal.DismissReason.backdrop
          ) {
            const freshToken = User.getCookieData().token;
            const lists = await User.getUsersList(freshToken);
            setUserLists(lists);
            setShowRegister(!showRegister);
          }
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด!",
          text: data.message,
        });
      }
    } else {
      Swal.fire({
        icon: "error",
        title: "Register Failed ...",
        text: "กรุณากรอกรหัสผ่านให้เหมือนกัน!",
      });
    }
  };

  const resetRegister = () => {
    setRegUserName(null);
    setRegName(null);
    setRegLastname(null);
    setRegEmail(null);
    setRegPassword(null);
    setRegRePassword(null);
    setRegRole(null);
    setRegAccount(null);
    setRegBrand([]);
    setRegMerchandise([]);
    setShowRegister(false);
  };

  const closeUserMng = () => {
    setShowUserMng(!showUserMng);
    setFactChgPassword(!fact_chgPassword);
  };

  return (
    <>
      {/* User Management */}
      <Modal title="User" onClose={closeUserMng}>
        {page_permission?.create && (
          <div className="flex justify-end mb-3">
            <button
              onClick={() => setShowRegister(true)}
              className="bg-primary hover:bg-primary-dark text-white text-sm font-poppins w-full sm:w-[220px] h-[45px] rounded-md shadow-sm transition-colors"
            >
              New User +
            </button>
          </div>
        )}

        <Filter
          setFilterScreen={setFilterScreen}
          filter_screen={filter_screen}
          page_name={"userMgt"}
          searchTerm={searchTerm}
          fetchUsersList={fetchUsersList}
          setUserLists={setUserLists}
          setAllPages={setAllPages}
        />

        <div className="w-auto rounded-lg p-2 overflow-x-auto">
          {user_lists.length > 0 ? (
            <GridTable
              user_lists={user_lists}
              page_permission={page_permission}
              brand={default_brand}
              merchandise={default_merchandise}
              bg={false}
              filter_screen={filter_screen}
              all_pages={all_pages}
            />
          ) : (
            <EmptyState
              loading={!users_loaded}
              title="No users found"
              description={
                filter_screen.length > 0
                  ? "Try changing or clearing the filters."
                  : "There are no users to display yet."
              }
            />
          )}
        </div>
      </Modal>

      {/* Create New User */}
      {showRegister && (
        <Modal
          level={2}
          title="Create New User"
          subtitle="Create User To Unleash The Power Of Digital Advertising"
          onClose={resetRegister}
          footer={
            <button
              type="button"
              onClick={() => registerNewUser()}
              className="w-full sm:w-[300px] h-[45px] bg-primary hover:bg-primary-dark py-2 rounded-md text-white font-semibold font-poppins transition-colors"
            >
              Create
            </button>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6 py-2">
            <Section title="Account">
              <Field label="Username">
                <input
                  className={inputCls}
                  onChange={(e) => setRegUserName(e.target.value)}
                  type="text"
                  placeholder="Your Username"
                  value={reg_username === null ? "" : reg_username}
                  autoFocus
                />
              </Field>
              <Field label="Password">
                <input
                  className={inputCls}
                  onChange={(e) => setRegPassword(e.target.value)}
                  type="password"
                  placeholder="Your Password"
                  value={reg_password === null ? "" : reg_password}
                  autoComplete="new-password"
                />
              </Field>
              <Field label="Confirm Password">
                <input
                  className={inputCls}
                  onChange={(e) => setRegRePassword(e.target.value)}
                  type="password"
                  placeholder="Confirm Password"
                  value={reg_re_password === null ? "" : reg_re_password}
                  autoComplete="new-password"
                />
              </Field>
            </Section>

            <Section title="Profile">
              <Field label="Name">
                <input
                  className={inputCls}
                  onChange={(e) => setRegName(e.target.value)}
                  type="text"
                  placeholder="Your Name"
                  value={reg_name === null ? "" : reg_name}
                />
              </Field>
              <Field label="Last Name">
                <input
                  className={inputCls}
                  onChange={(e) => setRegLastname(e.target.value)}
                  type="text"
                  placeholder="Your Lastname"
                  value={reg_lastname === null ? "" : reg_lastname}
                />
              </Field>
              <Field label="Email">
                <input
                  className={inputCls}
                  onChange={(e) => setRegEmail(e.target.value)}
                  type="text"
                  placeholder="Your Email"
                  value={reg_email === null ? "" : reg_email}
                />
              </Field>
            </Section>

            <Section title="Access" className="md:col-span-2 xl:col-span-1">
              <Field label="Role">
                <select
                  name="role"
                  id="role"
                  onClick={toggleStatusSelect}
                  onChange={(e) => setRegRole(e.target.value)}
                  value={reg_role}
                  className={inputCls}
                >
                  <option value={null}>-- Please Select Role ---</option>
                  {default_roles.map((items) => (
                    <option key={items.RoleID} value={items.RoleID}>
                      {items.RoleName}
                    </option>
                  ))}
                </select>
              </Field>
              {isSuperAdmin && (
                <Field label="Account">
                  <select
                    name="account"
                    id="account"
                    onClick={toggleStatusSelect}
                    onChange={(e) => setRegAccount(e.target.value)}
                    value={reg_account}
                    className={inputCls}
                  >
                    <option value={null}>-- Please Select Account ---</option>
                    {default_account.map((items) => (
                      <option key={items.AccountCode} value={items.AccountCode}>
                        {items.AccountName}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              <Field label="BU">
                <SelectorButton
                  label="Select BU"
                  onClick={() => setShowBrandModal(true)}
                />
                <Thumbs ids={reg_brand} getImg={findBrandImg} />
              </Field>
              <Field label="Customer">
                <SelectorButton
                  label="Select Customer"
                  onClick={() => setShowMerchandiseModal(true)}
                />
                <Thumbs ids={reg_merchandise} getImg={findMerchImg} />
              </Field>
            </Section>
          </div>
        </Modal>
      )}

      {/* Select BU */}
      {showBrandModal && (
        <Modal
          level={3}
          title="Select BU"
          subtitle="Select BU To Unleash The Power Of Digital Advertising"
          onClose={() => setShowBrandModal(false)}
          footer={
            <button
              onClick={() => saveBrandReg()}
              className="w-full sm:w-52 h-11 bg-primary hover:bg-primary-dark rounded-lg text-white font-poppins transition-colors"
            >
              Save
            </button>
          }
        >
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6 py-2">
            {default_brand.map((item, index) => (
              <SelectCard
                key={index}
                name={item.BrandName}
                sub={item.BrandDesc}
                img={logoOf(item.BrandName, item.BrandLogo)}
                checked={reg_brand.includes(item.BrandID)}
                onToggle={() => handleCheckboxChange(item.BrandID, "brand")}
              />
            ))}
          </div>
        </Modal>
      )}

      {/* Select Customer */}
      {showMerchandiseModal && (
        <Modal
          level={3}
          title="Select Customer"
          subtitle="Select Customer to unleash the power of digital advertising"
          onClose={() => setShowMerchandiseModal(false)}
          footer={
            <button
              onClick={() => saveBrandMerchandise()}
              className="w-full sm:w-52 h-11 bg-primary hover:bg-primary-dark rounded-lg text-white font-poppins transition-colors"
            >
              Save
            </button>
          }
        >
          <div className="flex justify-end mb-3">
            <button
              onClick={toggleSelectAllCustomers}
              className="w-full sm:w-52 h-10 bg-blue-600 hover:bg-blue-900 rounded-lg text-white font-poppins transition-colors"
            >
              {reg_merchandise.length === default_merchandise.length
                ? "Deselect All"
                : "Select All"}
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6 py-2">
            {default_merchandise.map((item, index) => (
              <SelectCard
                key={index}
                name={item.AdvertiserName}
                sub={item.AccountCode}
                img={logoOf(item.AdvertiserName, item.AdvertiserLogo)}
                checked={reg_merchandise.includes(item.AdvertiserID)}
                onToggle={() =>
                  handleCheckboxChange(item.AdvertiserID, "merchandise")
                }
              />
            ))}
          </div>
        </Modal>
      )}
    </>
  );
};

export default User_Management;
