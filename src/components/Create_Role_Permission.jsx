import React, { useState, useEffect } from "react";
import Modal, { Field, Section, inputCls } from "./Modal";
import User from "../libs/admin";
import Encryption from "../libs/encryption";
import Swal from "sweetalert2";

const Create_Role_Permission = ({
  setModalCreateRole,
  modalCreateRole,
  getPermission,
  page_permission,
}) => {
  const { token } = User.getCookieData();

  const [newRole, setNewRole] = useState({
    name: null,
    description: null,
    permissions: {
      userMgt: { view: false, create: false, update: false, delete: false },
      roleMgt: { view: false, create: false, update: false, delete: false },
      brandMgt: { view: true, create: false, update: false, delete: false },
      digiScrnMgt: { view: false, create: false, update: false, delete: false },
      conf: { view: false, create: false, update: false, delete: false },
      tagMgt: { view: false, create: false, update: false, delete: false },
      mdRule: { view: false, create: false, update: false, delete: false },
      adMerch: { view: false, create: false, update: false, delete: false },
      mdLib: { view: false, create: false, update: false, delete: false },
      actLog: { view: false, create: false, update: false, delete: false },
      mdLog: { view: false, create: false, update: false, delete: false },
      scrLog: { view: false, create: false, update: false, delete: false },
      digiBookingMgt: {
        view: false,
        create: false,
        update: false,
        delete: false,
      },
      digiBookContMgt: {
        view: false,
        create: false,
        update: false,
        delete: false,
      },
      digiPlaylistMgt: {
        view: false,
        create: false,
        update: false,
        delete: false,
      },
      dBoard: { view: false, create: false, update: false, delete: false },
      chpassMgt: { view: false, create: false, update: false, delete: false },
      repassMgt: { view: false, create: false, update: false, delete: false },
    },
    other_permission: {
      assign_booking: 0,
      assign_screen: 0,
      publish: 0,
    },
  });

  const [isSelectAll, setIsSelectAll] = useState(false);

  const handleRoleChange = (e, fieldName) => {
    setNewRole({
      ...newRole,
      [fieldName]: e.target.value,
    });
  };

  const handleSaveNewRole = async () => {
    Swal.fire({
      text: `คุณต้องการเพิ่ม Role : ${newRole.name} ?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#219ad1",
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        const summary = convertBooleanToPermissionSummary(newRole);
        const isAnyValueGreaterThanZero = Object.values(
          summary.permissions
        ).some((value) => value > 0);
        let obj;

        const { account } = User.getAccount();
        if (isAnyValueGreaterThanZero) {
          obj = {
            rolename: newRole.name,
            roledesc: newRole.description,
            permissions: summary.permissions,
            accountcode: account.AccountCode,
          };
        } else {
          obj = {
            rolename: newRole.name,
            roledesc: newRole.description,
            permissions: "",
            accountcode: account.AccountCode,
          };
        }
        const value = removeZeroPermissions(obj);
        const encrypted = await Encryption.encryption(
          value,
          "add_permission_role",
          false
        );

        try {
          const data = await User.createUserRole(encrypted, token);

          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "สร้าง User Role สำเร็จ ",
              text: `สร้าง User Role "${newRole.name}" สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                getPermission();
                setModalCreateRole(!modalCreateRole);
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
      }
    });
  };

  const convertBooleanToPermissionSummary = (data) => {
    const summary = {};

    for (const resource in data.permissions) {
      let resourceValue = 0;
      for (const action in data.permissions[resource]) {
        resourceValue += data.permissions[resource][action]
          ? 2 ** actionToBitIndex(action)
          : 0;
      }
      summary[resource] = resourceValue;
    }

    const otherPermissionSummary = {};
    for (const permissions in data.other_permission) {
      otherPermissionSummary[permissions] = data.other_permission[permissions]
        ? 1
        : 0;
    }

    return {
      ...data,
      permissions: summary,
      other_permission: otherPermissionSummary,
    };
  };

  const removeZeroPermissions = (data) => {
    const updatedPermissions = {};
    for (const key in data.permissions) {
      if (data.permissions[key] !== 0) {
        updatedPermissions[key] = data.permissions[key];
      }
    }

    // Create a new object with updated permissions
    const updatedData = {
      ...data,
      permissions: updatedPermissions,
    };

    return updatedData;
  };

  const actionToBitIndex = (action) => {
    switch (action) {
      case "view":
        return 1; // 2^1
      case "create":
        return 2; // 2^2
      case "update":
        return 3; // 2^3
      case "delete":
        return 4; // 2^4
      default:
        throw new Error(`Invalid action: ${action}`);
    }
  };

  const Tabs = ({ roleData }) => {
    const [openTab, setOpenTab] = React.useState(1);

    const handleSelectAllRole = () => {
      Object.keys(roleData.permissions).forEach((key) => {
        Object.keys(roleData.permissions[key]).forEach((action) => {
          roleData.permissions[key][action] = true;
        });
      });
      setNewRole(roleData);
      setIsSelectAll(!isSelectAll);
    };

    const handleDeSelectAllRole = () => {
      Object.keys(roleData.permissions).forEach((key) => {
        Object.keys(roleData.permissions[key]).forEach((action) => {
          roleData.permissions[key][action] = false;
        });
      });
      setNewRole(roleData);
      setIsSelectAll(!isSelectAll);
    };

    const CheckboxGroup = ({
      title,
      name,
      fullname,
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
        <>
          <div className="col-span-1 rounded-xl border border-line p-4">
            <div className="flex flex-col gap-3">
              <div className="flex justify-start items-center group relative">
                <div className="font-poppins text-md  font-bold ">
                  {fullname ? (
                    <>
                      {name}
                      <span className="absolute top-full left-0 mt-2 min-w-[200px] w-auto p-2 bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                        {fullname[0].toUpperCase() + fullname.slice(1)}
                      </span>
                    </>
                  ) : (
                    <>{name[0].toUpperCase() + name.slice(1)}</>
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
                        disabled={
                          page_permission?.create === false ? true : false
                        }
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
                  <div>
                    <div className="font-poppins text-sm">
                      {item[0].toUpperCase() + item.slice(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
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
                          disabled={page_permission?.create === false}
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

    // const areAllFalse = (obj) => {
    //   return Object.values(obj).some((value) => value === true);
    // };

    return (
      <>
        <div className="w-full">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mt-1">
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  className={`flex-1 sm:flex-none sm:w-[220px] font-poppins text-sm sm:text-base font-semibold px-4 h-11 rounded-lg border transition-colors ${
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
                  className={`flex-1 sm:flex-none sm:w-[220px] font-poppins text-sm sm:text-base font-semibold px-4 h-11 rounded-lg border transition-colors ${
                    openTab === 2
                      ? "text-white bg-primary border-primary"
                      : "text-primary bg-white border-gray-300 hover:bg-primary/5"
                  }`}
                  onClick={() => setOpenTab(2)}
                >
                  Other Permission
                </button>
              </div>
              <div className="flex justify-end items-center shrink-0">
                {!isSelectAll ? (
                  <button
                    onClick={() => handleSelectAllRole()}
                    className="text-white font-poppins rounded-lg bg-primary hover:bg-primary-dark px-4 h-11 text-sm whitespace-nowrap shadow-sm transition-colors"
                  >
                    Select All
                  </button>
                ) : (
                  <button
                    onClick={() => handleDeSelectAllRole()}
                    className="text-white font-poppins rounded-lg bg-primary hover:bg-primary-dark px-4 h-11 text-sm whitespace-nowrap shadow-sm transition-colors"
                  >
                    Deselect All
                  </button>
                )}
              </div>
            </div>
            <div className="flex flex-col min-w-0 w-full mb-2 ">
              <div className={openTab === 1 ? "block" : "hidden"} id="link1">
                <div className="pt-4">
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 mt-2">
                      <CheckboxGroup
                        title="userMgt"
                        name="User Management"
                        items={Object.keys(roleData.permissions?.userMgt)}
                        data={roleData.permissions?.userMgt}
                      />
                      <CheckboxGroup
                        title="roleMgt"
                        name="User Role"
                        items={Object.keys(roleData.permissions?.roleMgt)}
                        data={roleData.permissions?.roleMgt}
                      />
                      <CheckboxGroup
                        title="brandMgt"
                        name="BU"
                        items={Object.keys(roleData.permissions?.brandMgt)}
                        data={roleData.permissions?.brandMgt}
                      />
                      <CheckboxGroup
                        title="digiScrnMgt"
                        name="Digital Screen"
                        items={Object.keys(roleData.permissions?.digiScrnMgt)}
                        data={roleData.permissions?.digiScrnMgt}
                      />
                      <CheckboxGroup
                        title="conf"
                        name="Configuration"
                        items={Object.keys(roleData.permissions?.conf)}
                        data={roleData.permissions?.conf}
                        conf={true}
                      />
                      <CheckboxGroup
                        title="tagMgt"
                        name="Tag Management"
                        items={Object.keys(roleData.permissions?.tagMgt)}
                        data={roleData.permissions?.tagMgt}
                      />
                      <CheckboxGroup
                        title="mdRule"
                        name="Media Rule"
                        items={Object.keys(roleData.permissions?.mdRule)}
                        data={roleData.permissions?.mdRule}
                      />
                      <CheckboxGroup
                        title="adMerch"
                        name="Customer"
                        items={Object.keys(roleData.permissions?.adMerch)}
                        data={roleData.permissions?.adMerch}
                      />
                      <CheckboxGroup
                        title="mdLib"
                        name="Media library"
                        items={Object.keys(roleData.permissions?.mdLib)}
                        data={roleData.permissions?.mdLib}
                      />
                      <CheckboxGroup
                        title="actLog"
                        name="Activities Log"
                        items={Object.keys(roleData.permissions?.actLog)}
                        data={roleData.permissions?.actLog}
                        isLog={true}
                      />
                      <CheckboxGroup
                        title="mdLog"
                        name="Media Log"
                        items={Object.keys(roleData.permissions?.mdLog)}
                        data={roleData.permissions?.mdLog}
                        isLog={true}
                      />
                      <CheckboxGroup
                        title="scrLog"
                        name="Screen Log"
                        items={Object.keys(roleData.permissions?.scrLog)}
                        data={roleData.permissions?.scrLog}
                        isLog={true}
                      />
                      <CheckboxGroup
                        title="digiBookingMgt"
                        name="DBM"
                        fullname="Digital Booking Management"
                        items={Object.keys(
                          roleData.permissions?.digiBookingMgt
                        )}
                        data={roleData.permissions?.digiBookingMgt}
                      />
                      <CheckboxGroup
                        title="digiBookContMgt"
                        name="DBCM"
                        fullname="Digital Booking Content Management"
                        items={Object.keys(
                          roleData.permissions?.digiBookContMgt
                        )}
                        data={roleData.permissions?.digiBookContMgt}
                        isBookingContMng={true}
                      />
                      <CheckboxGroup
                        title="digiPlaylistMgt"
                        name="DPM"
                        fullname="Digital Playlist Management"
                        items={Object.keys(
                          roleData.permissions?.digiPlaylistMgt
                        )}
                        data={roleData.permissions?.digiPlaylistMgt}
                        isDPM={true}
                      />
                      <CheckboxGroup
                        title="dBoard"
                        name="Dashboard"
                        items={Object.keys(roleData.permissions?.dBoard)}
                        data={roleData.permissions?.dBoard}
                        isLog={true}
                      />
                      <CheckboxGroup
                        title="chpassMgt"
                        name="Change Password"
                        items={Object.keys(roleData.permissions?.chpassMgt)}
                        data={roleData.permissions?.chpassMgt}
                        isChgPassword={true}
                      />
                      <CheckboxGroup
                        title="repassMgt"
                        name="Reset Password"
                        items={Object.keys(roleData.permissions?.repassMgt)}
                        data={roleData.permissions?.repassMgt}
                        isChgPassword={true}
                      />
                    </div>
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
    <Modal
      title="New Role"
      onClose={() => setModalCreateRole(false)}
      footer={
        page_permission?.create ? (
          <button
            onClick={() => handleSaveNewRole()}
            className="bg-primary hover:bg-primary-dark text-white w-full sm:w-[220px] h-12 font-poppins font-semibold rounded-lg shadow-sm transition-colors"
          >
            Save
          </button>
        ) : null
      }
    >
      <div className="space-y-4">
        <Section>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Role Name">
              <input
                type="text"
                value={newRole.name ?? ""}
                onChange={(e) => handleRoleChange(e, "name")}
                className={inputCls}
              />
            </Field>
            <Field label="Role Description">
              <input
                type="text"
                value={newRole.description ?? ""}
                onChange={(e) => handleRoleChange(e, "description")}
                className={inputCls}
              />
            </Field>
          </div>
        </Section>
        <Section>
          <Tabs page_permission={{ update: true }} roleData={newRole} />
        </Section>
      </div>
    </Modal>
  );
};

export default Create_Role_Permission;
