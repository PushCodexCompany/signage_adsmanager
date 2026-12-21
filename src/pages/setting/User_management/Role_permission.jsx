import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header, Navbar } from "../../../components";
import EmptyState from "../../../components/EmptyState";
import { RiDeleteBin5Line, RiEditLine } from "react-icons/ri";
import useCheckPermission from "../../../libs/useCheckPermission";
import Encryption from "../../../libs/encryption";
import User from "../../../libs/admin";
import Permission from "../../../libs/permission";
import Swal from "sweetalert2";
import Create_Role_Permission from "../../../components/Create_Role_Permission";
import Edit_Role_permission from "../../../components/Edit_Role_permission";

const Role_permission = () => {
  useCheckPermission();
  const [searchTerm, setSearchTerm] = useState(null);
  const navigate = useNavigate();
  const [child_permissions, setChildPermission] = useState([]);
  const [select_role, setSelectRole] = useState(0);
  const [modalCreateRole, setModalCreateRole] = useState(false);
  const [modalEditRole, setModalEditRole] = useState(false);

  const [selectRoleEdit, setSelectRoleEdit] = useState([]);

  const { token } = User.getCookieData();
  const { permission } = User.getPermission();

  const [page_permission, setPagePermission] = useState([]);
  const [roles_loaded, setRolesLoaded] = useState(false);

  useEffect(() => {
    getPermission();
    setPermission();
  }, []);

  const getPermission = async () => {
    try {
      await loadPermission();
    } finally {
      setRolesLoaded(true);
    }
  };

  const loadPermission = async () => {
    const user_permission = await User.getUserRoles(token);
    // const child_permission = user_permission?.map((item) => {
    //   const convertedPermissions =
    //     Permission.convertPermissionValuesToBooleanForPermissionPage(item);

    //   return {
    //     ...item,
    //     permissions: convertedPermissions.permissions,
    //     other_permission: item.other_permission
    //       ? convertedPermissions.other_permission
    //       : [],
    //   };
    // });

    const test_child_permission = user_permission?.map((item) => {
      const convertedPermissions =
        Permission.convertNewPermissionValuesToBooleanForPermissionPage(item);
      return {
        ...item,
        permissions: convertedPermissions.permissions,
        other_permission: item.other_permission
          ? convertedPermissions.other_permission
          : [],
      };
    });
    // const child_permission = user_permission?.map((item) => {
    //   return {
    //     ...item,
    //     permissions: Permission.convertPermissionValuesToBoolean([item])
    //       .permissions,
    //     other_permission: item.other_permission
    //       ? Permission.convertPermissionValuesToBoolean([item]).other_permission
    //       : [],
    //   };
    // });
    setChildPermission(test_child_permission);
  };

  const setPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);

    if (!permissions.roleMgt.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/dashboard");
      return;
    }
    setPagePermission(permissions?.roleMgt);
  };

  const selectRole = (key) => {
    setSelectRole(key);
  };

  const createNewRole = () => {
    setModalCreateRole(!modalCreateRole);
  };

  const handleEditRoleName = (items) => {
    setSelectRoleEdit(items);
    setModalEditRole(!modalEditRole);
  };

  const selectRolePermission = (key) => {
    selectRole(key);
  };

  //Delete
  const handleDeleteRoleName = async (key) => {
    Swal.fire({
      text: `คุณต้องการลบ ${child_permissions[key].RoleName} ออกจาก User Role`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "ลบข้อมูล",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { account } = User.getAccount();
        const obj = {
          roleid: child_permissions[key].RoleID,
          accountcode: account.AccountCode,
        };

        const encrypted = await Encryption.encryption(
          obj,
          "delete_role",
          false
        );
        const data = await User.deleteUserRole(encrypted, token);

        if (data.code === 200) {
          Swal.fire({
            icon: "success",
            title: "ลบ User Role สำเร็จ",
            text: `ลบ User Role ${child_permissions[key].RoleName} สำเร็จ`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              getPermission();
            }
          });
        } else {
          Swal.fire({
            icon: "error",
            title: "ลบ User Role ไม่สำเร็จ",
            text: data.message,
          });
        }
      }
    });
  };

  const Tabs = ({ roleData }) => {
    const [openTab, setOpenTab] = React.useState(1);

    const CheckboxGroup = ({
      title,
      fullTitle,
      items,
      data,
      conf,
      isLog,
      isBookingContMng,
      isDPM,
      isChgPassword,
    }) => {
      const header = ["create", "delete", "update", "view"];

      const [filteredItems, setFilteredItems] = useState(items);

      useEffect(() => {
        if (conf) {
          const result = items.filter(
            (item) => item === "view" || item === "update"
          );
          setFilteredItems(result);
        } else if (isLog) {
          const result = items.filter((item) => item === "view");
          setFilteredItems(result);
        } else if (isBookingContMng) {
          const result = items.filter(
            (item) => item === "view" || item === "update" || item === "delete"
          );
          setFilteredItems(result);
        } else if (isDPM) {
          const result = items.filter(
            (item) => item === "view" || item === "create" || item === "update"
          );
          setFilteredItems(result);
        } else if (isChgPassword) {
          const result = items.filter((item) => item === "update");
          setFilteredItems(result);
        } else {
          setFilteredItems(items);
        }
      }, [items, conf]);

      let data_check = data || {
        create: false,
        delete: false,
        update: false,
        view: false,
      };

      const [checkboxes, setCheckboxes] = useState(
        header.reduce((acc, item) => {
          acc[item] = data_check[item] !== undefined ? data_check[item] : false;
          return acc;
        }, {})
      );

      const toggleCheckbox = (itemName) => {
        setCheckboxes((prevCheckboxes) => ({
          ...prevCheckboxes,
          [itemName]: !prevCheckboxes[itemName],
        }));

        if (roleData.permissions[title]) {
          roleData.permissions[title][itemName] =
            !roleData.permissions[title][itemName];
        } else {
          const temp = {
            [title]: {
              [itemName]: true,
            },
          };

          const mergedPermissions = {
            ...roleData.permissions,
            ...temp,
          };

          roleData.permissions = mergedPermissions;
        }
      };

      return (
        <div className="col-span-1 rounded-xl border border-line p-4">
          <div className="flex flex-col gap-3">
            <div className="flex justify-start items-center group relative">
              <div className="font-poppins text-md font-bold">
                {fullTitle ? (
                  <>
                    {title}
                    <span className="absolute top-full left-0 mt-2 min-w-[200px] w-auto p-2 bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                      {fullTitle[0].toUpperCase() + fullTitle.slice(1)}
                    </span>
                  </>
                ) : (
                  <>{title[0].toUpperCase() + title.slice(1)}</>
                )}
              </div>
            </div>
            {filteredItems.map((item, index) => (
              <div
                className="flex items-center gap-3"
                key={index}
              >
                <div className="shrink-0">
                  <label className="inline-flex items-center space-x-2">
                    <input
                      type="checkbox"
                      className="opacity-0 absolute h-5 w-5 cursor-pointer"
                      checked={checkboxes[item]}
                      onChange={() => toggleCheckbox(item)}
                      disabled={true}
                    />
                    <span
                      className={`h-5 w-5 border-2 border-gray-300 hover:border-gray-500 rounded-sm cursor-pointer flex items-center justify-center ${
                        checkboxes[item] ? "bg-white" : ""
                      }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-6 w-6 text-white ${
                          checkboxes[item] ? "opacity-100" : "opacity-0"
                        } transition-opacity duration-300 ease-in-out`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="#828087"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="3"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </span>
                  </label>
                </div>
                <div>
                  <div className="font-poppins text-sm">
                    {item[0].toUpperCase() + item.slice(1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    };

    const OtherBoxGroup = ({ data = {} }) => {
      // Provide a default empty object for data
      const [checkboxes, setCheckboxes] = useState(
        Object.keys(data).reduce((acc, item) => {
          acc[item] = data[item]; // Initialize checkboxes based on the provided data
          return acc;
        }, {})
      );

      const toggleCheckbox = (itemName) => {
        setCheckboxes((prevCheckboxes) => ({
          ...prevCheckboxes,
          [itemName]: !prevCheckboxes[itemName],
        }));

        roleData.other_permission[itemName] =
          !roleData.other_permission[itemName];
      };

      return (
        <>
          <div className="mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {/* ------------------ */}
              {Object.keys(data).map((item, index) => (
                <div className="rounded-xl border border-line p-4" key={index}>
                  <div className="flex items-center gap-4">
                    <div className="shrink-0 flex items-center justify-center">
                      <label className="inline-flex items-center">
                        <input
                          type="checkbox"
                          className="opacity-0 absolute h-5 w-5 cursor-pointer"
                          disabled={permission.userrole?.update === false}
                          checked={checkboxes[item]}
                          onChange={() => toggleCheckbox(item)}
                        />
                        <span
                          className={`h-5 w-5 border-2 border-[#6425FE] hover:border-[#3b1694] rounded-sm cursor-pointer flex items-center justify-center ${
                            checkboxes[item] ? "bg-white" : ""
                          }`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className={`h-6 w-6 text-white ${
                              checkboxes[item] ? "opacity-100" : "opacity-0"
                            } transition-opacity duration-300 ease-in-out`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="#6425FE"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="3"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </span>
                      </label>
                    </div>
                    <div className="min-w-0">
                      <div className="font-poppins font-semibold text-sm">
                        {item
                          .replace(/_/g, " ")
                          .replace(
                            /\w+/g,
                            (w) => w[0].toUpperCase() + w.slice(1)
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {/* ------------------ */}
            </div>
          </div>
        </>
      );
    };

    const areAllFalse = (obj) => {
      return Object.values(obj).some((value) => value === true);
    };

    return (
      <>
        <div className="w-full">
          <div>
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                className={`flex-1 sm:flex-none sm:w-[240px] font-poppins text-sm sm:text-base font-semibold px-5 h-11 rounded-lg border transition-colors ${
                  openTab === 1
                    ? "text-white bg-primary border-primary"
                    : "text-primary bg-white border-gray-300 hover:bg-primary/5"
                }`}
                onClick={() => setOpenTab(1)}
              >
                Page Permission
              </button>
              <button
                type="button"
                className={`flex-1 sm:flex-none sm:w-[240px] font-poppins text-sm sm:text-base font-semibold px-5 h-11 rounded-lg border transition-colors ${
                  openTab === 2
                    ? "text-white bg-primary border-primary"
                    : "text-primary bg-white border-gray-300 hover:bg-primary/5"
                }`}
                onClick={() => setOpenTab(2)}
              >
                Other Permission
              </button>
            </div>
            <div className="flex flex-col min-w-0 w-full mb-2 ">
              <div className={openTab === 1 ? "block" : "hidden"} id="link1">
                <div className="pt-4">
                  <>
                    {/* 1st */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 mt-2">
                      {roleData?.permissions?.userMgt && (
                        // areAllFalse(roleData.permissions?.brand) &&
                        <CheckboxGroup
                          title="User Management"
                          items={Object.keys(roleData?.permissions?.userMgt)}
                          data={roleData?.permissions?.userMgt}
                        />
                      )}

                      {roleData?.permissions?.roleMgt && (
                        // areAllFalse(roleData.permissions?.brand) &&
                        <CheckboxGroup
                          title="User Role"
                          items={Object.keys(roleData?.permissions?.roleMgt)}
                          data={roleData?.permissions?.roleMgt}
                        />
                      )}

                      {roleData?.permissions?.brandMgt && (
                        // areAllFalse(roleData.permissions?.brand) &&
                        <CheckboxGroup
                          title="BU"
                          items={Object.keys(roleData?.permissions?.brandMgt)}
                          data={roleData?.permissions?.brandMgt}
                        />
                      )}

                      {roleData?.permissions?.digiScrnMgt && (
                        // areAllFalse(roleData.permissions?.brand) &&
                        <CheckboxGroup
                          title="Digital Screen"
                          items={Object.keys(
                            roleData?.permissions?.digiScrnMgt
                          )}
                          data={roleData?.permissions?.digiScrnMgt}
                        />
                      )}
                      {roleData?.permissions?.conf && (
                        // areAllFalse(roleData.permissions?.brand) &&
                        <CheckboxGroup
                          title="Configuration"
                          items={Object.keys(roleData?.permissions?.conf)}
                          data={roleData?.permissions?.conf}
                          conf={true}
                        />
                      )}

                      {roleData?.permissions?.tagMgt && (
                        // areAllFalse(roleData.permissions?.brand) &&
                        <CheckboxGroup
                          title="Tag Management"
                          items={Object.keys(roleData?.permissions?.tagMgt)}
                          data={roleData?.permissions?.tagMgt}
                        />
                      )}

                      {roleData?.permissions?.mdRule && (
                        // areAllFalse(roleData.permissions?.brand) &&
                        <CheckboxGroup
                          title="Media Rule"
                          items={Object.keys(roleData?.permissions?.mdRule)}
                          data={roleData?.permissions?.mdRule}
                        />
                      )}

                      {roleData?.permissions?.adMerch && (
                        // areAllFalse(roleData.permissions?.brand) &&
                        <CheckboxGroup
                          title="Customer"
                          items={Object.keys(roleData?.permissions?.adMerch)}
                          data={roleData?.permissions?.adMerch}
                        />
                      )}

                      {roleData?.permissions?.mdLib && (
                        // areAllFalse(roleData.permissions?.brand) &&
                        <CheckboxGroup
                          title="Media library"
                          items={Object.keys(roleData?.permissions?.mdLib)}
                          data={roleData?.permissions?.mdLib}
                        />
                      )}

                      {roleData?.permissions?.actLog && (
                        // areAllFalse(roleData.permissions?.userrole) &&
                        <CheckboxGroup
                          title="Activities Log"
                          items={Object.keys(roleData?.permissions?.actLog)}
                          data={roleData?.permissions?.actLog}
                          isLog={true}
                        />
                      )}

                      {roleData?.permissions?.mdLog && (
                        // areAllFalse(roleData.permissions?.userrole) &&
                        <CheckboxGroup
                          title="Media Log"
                          items={Object.keys(roleData?.permissions?.mdLog)}
                          data={roleData?.permissions?.mdLog}
                          isLog={true}
                        />
                      )}

                      {roleData?.permissions?.scrLog && (
                        // areAllFalse(roleData.permissions?.userrole) &&
                        <CheckboxGroup
                          title="Screen Log"
                          items={Object.keys(roleData?.permissions?.scrLog)}
                          data={roleData?.permissions?.scrLog}
                          isLog={true}
                        />
                      )}

                      {roleData?.permissions?.digiBookingMgt && (
                        // areAllFalse(roleData.permissions?.userrole) &&
                        <CheckboxGroup
                          title="DBM"
                          fullTitle="Digital Booking Management"
                          items={Object.keys(
                            roleData?.permissions?.digiBookingMgt
                          )}
                          data={roleData?.permissions?.digiBookingMgt}
                        />
                      )}

                      {roleData?.permissions?.digiBookContMgt && (
                        // areAllFalse(roleData.permissions?.userrole) &&
                        <CheckboxGroup
                          title="DBCM"
                          fullTitle="Digital Booking Content Management"
                          items={Object.keys(
                            roleData?.permissions?.digiBookContMgt
                          )}
                          data={roleData?.permissions?.digiBookContMgt}
                          isBookingContMng={true}
                        />
                      )}

                      {roleData?.permissions?.digiPlaylistMgt && (
                        // areAllFalse(roleData.permissions?.userrole) &&
                        <CheckboxGroup
                          title="DPM"
                          fullTitle="Digital Playlist Management"
                          items={Object.keys(
                            roleData?.permissions?.digiPlaylistMgt
                          )}
                          data={roleData?.permissions?.digiPlaylistMgt}
                          isDPM={true}
                        />
                      )}

                      {roleData?.permissions?.dBoard && (
                        // areAllFalse(roleData.permissions?.userrole) &&
                        <CheckboxGroup
                          title="Dashboard"
                          items={Object.keys(roleData?.permissions?.dBoard)}
                          data={roleData?.permissions?.dBoard}
                          isLog={true}
                        />
                      )}
                      {roleData?.permissions?.chpassMgt && (
                        // areAllFalse(roleData.permissions?.userrole) &&
                        <CheckboxGroup
                          title="Change Password"
                          items={Object.keys(roleData?.permissions?.chpassMgt)}
                          data={roleData?.permissions?.chpassMgt}
                          isChgPassword={true}
                        />
                      )}
                      {roleData?.permissions?.repassMgt && (
                        // areAllFalse(roleData.permissions?.userrole) &&
                        <CheckboxGroup
                          title="Reset Password"
                          items={Object.keys(roleData?.permissions?.repassMgt)}
                          data={roleData?.permissions?.repassMgt}
                          isChgPassword={true}
                        />
                      )}
                    </div>
                    {/* 1st */}
                  </>
                </div>
              </div>
              <div className={openTab === 2 ? "block" : "hidden"} id="link2">
                <div className="pt-4">
                  <OtherBoxGroup data={roleData?.other_permission} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header
          lv1={"Setting"}
          lv2={"User Management"}
          lv3={"role_permission"}
        />
        <div className="font-poppins font-semibold text-xl sm:text-2xl mt-6 md:mt-10">
          Role And Permission
        </div>
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-7 gap-4">
          {/* Left Panel */}
          <div className="lg:col-span-2 rounded-2xl border border-line bg-surface p-4 min-h-[240px] max-h-[420px] lg:max-h-none lg:h-[calc(100vh-280px)] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between gap-3">
              <div className="font-poppins font-semibold text-xl">User Role</div>
              {page_permission?.create && (
                <button
                  className="h-10 px-4 bg-primary hover:bg-primary-dark text-white text-sm font-poppins rounded-lg shadow-sm transition-colors whitespace-nowrap"
                  onClick={() => createNewRole()}
                >
                  New Role +
                </button>
              )}
            </div>
            <div className="mt-4 space-y-2">
              {child_permissions.map((items, index) => (
                <div
                  key={items.RoleID ?? index}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 min-h-[56px] cursor-pointer transition-colors ${
                    index === select_role
                      ? "text-white bg-primary shadow-sm"
                      : "bg-white hover:bg-primary/5"
                  }`}
                  onClick={() => selectRolePermission(index)}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-poppins text-base truncate" title={items.RoleName}>
                      {items.RoleName}
                    </div>
                    <div
                      className={`text-xs truncate ${
                        index === select_role ? "text-white/80" : "text-muted"
                      }`}
                      title={items.RoleDesc}
                    >
                      {items.RoleDesc ? items.RoleDesc : "No Description"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {page_permission?.update && (
                      <button
                        className="p-1.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditRoleName(items);
                        }}
                      >
                        <RiEditLine
                          size={20}
                          className={
                            index === select_role
                              ? "text-white hover:text-gray-300"
                              : "text-primary hover:text-primary-dark"
                          }
                        />
                      </button>
                    )}
                    {page_permission?.delete && (
                      <button
                        className="p-1.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRoleName(index);
                        }}
                      >
                        <RiDeleteBin5Line
                          size={20}
                          className={
                            index === select_role
                              ? "text-white hover:text-gray-300"
                              : "text-primary hover:text-primary-dark"
                          }
                        />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {child_permissions.length === 0 && (
                <EmptyState
                  loading={!roles_loaded}
                  title="No roles found"
                  className="py-8"
                />
              )}
            </div>
          </div>
          {/* Left Panel */}

          {/* Right Panel */}
          <div className="lg:col-span-5 rounded-2xl border border-line bg-white p-4 min-w-0">
            {child_permissions.length > 0 && (
              <Tabs roleData={child_permissions[select_role]} />
            )}
          </div>
          {/* Right Panel */}
        </div>
      </div>

      {modalCreateRole && (
        <Create_Role_Permission
          setModalCreateRole={setModalCreateRole}
          modalCreateRole={modalCreateRole}
          getPermission={getPermission}
          page_permission={page_permission}
        />
      )}

      {modalEditRole && (
        <Edit_Role_permission
          setModalEditRole={setModalEditRole}
          modalEditRole={modalEditRole}
          getPermission={getPermission}
          selectRoleEdit={selectRoleEdit}
          page_permission={page_permission}
        />
      )}
    </>
  );
};

export default Role_permission;
