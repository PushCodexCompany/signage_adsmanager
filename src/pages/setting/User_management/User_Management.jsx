import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header, Navbar } from "../../../components";
import User from "../../../libs/admin";

import { GridTable } from "../../../libs/user_grid";
import useCheckPermission from "../../../libs/useCheckPermission";
import Permission from "../../../libs/permission";
import Encryption from "../../../libs/encryption";
import Swal from "sweetalert2";
import Filter from "../../../components/Custom_Filter";
import EmptyState from "../../../components/EmptyState";
import Modal, {
  Field,
  Section,
  inputCls,
  logoOf,
  SelectorButton,
  Thumbs,
  SelectCard,
} from "../../../components/Modal";

const User_Management = () => {
  useCheckPermission();
  const navigate = useNavigate();
  const [brand, setBrand] = useState([]);
  const [merchandise, setMerchandise] = useState([]);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  // const [isRoleOpen, setIsRoleOpen] = useState(false);
  // const [filterActive, setFilterActive] = useState([]);
  const [filterRole, setFilterRole] = useState([]);

  const [user_lists, setUserLists] = useState([]);
  const [users_loaded, setUsersLoaded] = useState(false);
  const [default_user_lists, set_default_user_lists] = useState([]);
  const [default_roles, setDefaultRoles] = useState([]);
  const [modalNewUser, setModalNewUser] = useState(false);
  const [showBrandModal, setShowBrandModal] = useState(false);
  const [showMerchandiseModal, setShowMerchandiseModal] = useState(false);

  const [reg_username, setRegUserName] = useState(null);
  const [reg_email, setRegEmail] = useState(null);
  const [reg_name, setRegName] = useState(null);
  const [reg_lastname, setRegLastname] = useState(null);
  const [reg_password, setRegPassword] = useState(null);
  const [reg_re_password, setRegRePassword] = useState(null);
  const [reg_role, setRegRole] = useState(null);
  const [reg_brand, setRegBrand] = useState([]);
  const [reg_merchandise, setRegMerchandise] = useState([]);

  const [page_permission, setPagePermission] = useState([]);
  const [permission_reset_password, setPermissionResetPassword] = useState([]);
  const [permission_change_password, setPermissionChangePassword] = useState(
    []
  );

  const [width, setWidth] = useState(window.innerWidth);

  const [searchTerm, setSearchTerm] = useState(null);
  const [filter_screen, setFilterScreen] = useState([]);

  const [all_pages, setAllPages] = useState(null);

  const { token } = User.getCookieData();

  const [isDisableNavbar, setIsDisableNavbar] = useState(false);

  useEffect(() => {
    fetchRoleData();
    fetchUsersList();
    setPermission();
    getBrandAndMerch();
  }, []);

  // useEffect(() => {
  //   if (filterActive?.length > 0 || filterRole?.length > 0) {
  //     filterList();
  //   } else {
  //     fetchUsersList();
  //   }
  // }, [filterActive, filterRole]);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    fetchUsersList();
  }, [searchTerm]);

  const fetchUsersList = async () => {
    try {
      const data =
        searchTerm === null
          ? await User.getUsersList(token, 1)
          : await User.getUsersList(token, 1, searchTerm);
      set_default_user_lists(data.users);
      setUserLists(data.users);
      if (data.pagination?.length > 0) {
        setAllPages(data.pagination[0].totalpage);
      }
    } finally {
      setUsersLoaded(true);
    }
  };

  // const filterList = () => {
  //   const mapFilterValues = (value) => {
  //     if (value === "Deactive") return 0;
  //     if (value === "Active") return 1;
  //     return value;
  //   };

  //   const filter = {
  //     Actived: filterActive.map(mapFilterValues),
  //     RoleName: filterRole,
  //   };

  //   const filterLists = default_user_lists.filter((user) => {
  //     const mappedActivated = mapFilterValues(user.Activated);

  //     const filterActived =
  //       filter.Actived?.length === 0 ||
  //       filter.Actived.includes(mappedActivated);
  //     const filterRoleName =
  //       filter.RoleName?.length === 0 ||
  //       filter.RoleName.includes(user.RoleName);

  //     return filterActived && filterRoleName;
  //   });

  //   setUserLists(filterLists);
  // };

  const fetchRoleData = async () => {
    const roles = await User.getUserRoles(token);
    setDefaultRoles(roles);
  };

  const setPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);

    if (!permissions.userMgt.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/dashboard");
      return;
    }
    setPermissionResetPassword(permissions?.repassMgt);
    setPermissionChangePassword(permissions?.chpassMgt);
    setPagePermission(permissions?.userMgt);
  };

  const getBrandAndMerch = async () => {
    const { brand_code } = User.getBrandCode();
    const brand = await User.getBrand(token);
    const merchandise = await User.getMerchandiseList(token);
    setBrand(brand);
    setMerchandise(merchandise);
  };

  const toggleStatusSelect = () => {
    setIsStatusOpen((prevIsOpen) => !prevIsOpen);
  };

  const findBrandImg = (id) => {
    const brand_img = brand.find((item) => item.BrandID === id);
    return brand_img
      ? brand_img.BrandLogo ||
          `https://ui-avatars.com/api/?name=${
            brand_img.BrandName
          }&background=${"000000"}&color=fff`
      : null;
  };

  const findMerchImg = (id) => {
    const merchandise_img = merchandise?.find(
      (item) => item.AdvertiserID === id
    );

    return merchandise_img.AdvertiserLogo
      ? merchandise_img.AdvertiserLogo
      : `https://ui-avatars.com/api/?name=${
          merchandise_img.AdvertiserName
        }&background=${"000000"}&color=fff`;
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
      if (reg_role) {
        const { account } = User.getAccount();

        const value = {
          username: reg_username,
          email: reg_email,
          profileemail: reg_email,
          password: reg_password,
          roleid: reg_role,
          firstname: reg_name,
          lastname: reg_lastname,
          accountcode: account.AccountCode,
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
        try {
          const data = await User.createUser(encrypted, token);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "สร้างผู้ใช้งานสำเร็จ!",
              text: `สร้างผู้ใช้งานสำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                fetchUsersList();
                resetRegister();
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
          console.error("Error:", error);
        }
      } else {
        Swal.fire({
          icon: "error",
          title: "Register Failed ...",
          text: "กรุณาเลือก Role!",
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
    if (reg_merchandise.length === merchandise.length) {
      // Deselect All
      setRegMerchandise([]);
    } else {
      // Select All
      const allCustomer = merchandise.map((item) => item.AdvertiserID);
      setRegMerchandise(allCustomer);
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
    setRegBrand([]);
    setRegMerchandise([]);
    setModalNewUser(false);
  };

  return (
    <>
      <Navbar
        setSearchTerm={setSearchTerm}
        searchTerm={searchTerm}
        isDisableNavbar={isDisableNavbar}
      />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header lv1={"Setting"} lv2={"User Management"} lv3={"user"} />
        <div className="flex items-center justify-between gap-3 mt-6 md:mt-10">
          <div className="font-poppins font-semibold text-xl sm:text-2xl">
            User
          </div>
          {page_permission?.create && (
            <button
              onClick={() => setModalNewUser(true)}
              className="bg-primary hover:bg-primary-dark text-white text-sm font-poppins px-5 sm:w-[220px] h-11 rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              New User +
            </button>
          )}
        </div>

        <Filter
          setFilterScreen={setFilterScreen}
          filter_screen={filter_screen}
          page_name={"userMgt"}
          searchTerm={searchTerm}
          fetchUsersList={fetchUsersList}
          setUserLists={setUserLists}
          setAllPages={setAllPages}
        />

        {user_lists?.length > 0 ? (
          <div className="mt-5">
            <GridTable
              user_lists={user_lists}
              page_permission={page_permission}
              brand={brand}
              merchandise={merchandise}
              bg={true}
              filter_screen={filter_screen}
              all_pages={all_pages}
              permission_reset_password={permission_reset_password}
              permission_change_password={permission_change_password}
              setIsDisableNavbar={setIsDisableNavbar}
            />
          </div>
        ) : (
          <EmptyState
            className="min-h-[400px]"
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

      {/* Create New User */}
      {modalNewUser && (
        <Modal
          title="Create New User"
          subtitle="Sign Up To Unleash The Power Of Digital Advertising"
          onClose={resetRegister}
          footer={
            <button
              type="button"
              onClick={() => registerNewUser()}
              className="w-full sm:w-[300px] h-[45px] bg-ink hover:bg-ink-hover rounded-md text-white font-semibold font-poppins transition-colors"
            >
              Sign Up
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
                  value={reg_role ?? ""}
                  className={inputCls}
                >
                  <option value="">-- Please Select Role ---</option>
                  {default_roles.map((items) => (
                    <option key={items.RoleID} value={items.RoleID}>
                      {items.RoleName}
                    </option>
                  ))}
                </select>
              </Field>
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
          level={2}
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
            {brand.map((item, index) => (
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
          level={2}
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
              {reg_merchandise.length === merchandise.length
                ? "Deselect All"
                : "Select All"}
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6 py-2">
            {merchandise.map((item, index) => (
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
