import React, { useState, useEffect } from "react";
import { Header, Navbar } from "../../components";
import { useNavigate } from "react-router-dom";
import User from "../../libs/admin";
import Swal from "sweetalert2";
import Permission from "../../libs/permission";
import { Section } from "../../components/Modal";
import EmptyState from "../../components/EmptyState";

const Configuration = () => {
  const { token } = User.getCookieData();
  const navigate = useNavigate();
  const [config_data, setConfigData] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [searchTerm, setSearchTerm] = useState(null);

  const [inputValues, setInputValues] = useState(
    config_data.reduce((acc, item) => {
      acc[item.ParameterKey] = "";
      return acc;
    }, {})
  );

  const [page_permission, setPagePermission] = useState([]);

  useEffect(() => {
    getConfigurationData();
    setPermission();
  }, []);

  const getConfigurationData = async () => {
    const {
      configuration: { brandconfig },
    } = await User.getConfiguration(token);
    setConfigData(brandconfig);
    const initialValues = brandconfig.reduce((acc, item) => {
      acc[item.ParameterKey] = item.ParameterValue;
      return acc;
    }, {});
    setInputValues(initialValues);
  };

  const setPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    if (!permissions.conf.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/");
      return;
    }
    setPagePermission(permissions?.conf);
  };

  const handleInputChange = (key, value, index) => {
    if (key === Object.keys(inputValues)[index]) {
      if (value !== config_data[index]?.ParameterValue) {
        setIsEdit(true);
      } else {
        setIsEdit(false);
      }
    }

    setInputValues({
      ...inputValues,
      [key]: value,
    });
  };

  const isNumber = (value) => {
    return /^\d+$/.test(value); // Matches whole numbers (integers only)
  };

  const handleSaveConfiguration = async () => {
    Swal.fire({
      text: `คุณยืนยันการแก้ไข Configuration `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#219ad1",
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        if (!inputValues.CONTENTPERSLOT_SEC) {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: " ค่า Configuration ไม่สามารถเป็นค่าว่างได้ ...",
          });
          return;
        }

        if (!isNumber(inputValues.CONTENTPERSLOT_SEC)) {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: " ค่า Configuration ต้องเป็นตัวเลขเท่านั้น ...",
          });
          return;
        }

        if (!inputValues.NOTIDELAY_SEC) {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: " ค่า Configuration ไม่สามารถเป็นค่าว่างได้ ...",
          });
          return;
        }

        if (!isNumber(inputValues.NOTIDELAY_SEC)) {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: " ค่า Configuration ต้องเป็นตัวเลขเท่านั้น ...",
          });
          return;
        }

        const obj = {
          configs: inputValues,
        };
        const newObj = {
          configs: Object.keys(obj.configs).map((key) => ({
            ParameterKey: key,
            ParameterValue: obj.configs[key],
          })),
        };

        try {
          const data = await User.updateConfiguration(newObj, token);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "Update Configuration Success ...",
              text: "แก้ไข Configuration สำเร็จ!",
            }).then(async (result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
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
          console.error(error);
        }
      }
    });
  };

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header lv1={"Setting"} lv2={"configuration"} />
        <div className="mt-6 md:mt-10 mb-5 font-poppins font-semibold text-xl sm:text-2xl">
          Configuration
        </div>

        <div className="max-w-3xl">
          <Section title="Brand Configuration">
            {config_data.length > 0 ? (
              config_data.map((items, index) => (
                <div
                  key={items.ParameterKey}
                  className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_200px] gap-2 sm:gap-4 sm:items-center"
                >
                  <div className="font-poppins font-bold text-ink">
                    {items.ParameterName}{" "}
                    {`(${items.ParameterKey.split("_")[1].toLowerCase()})`} :
                  </div>
                  <input
                    className="w-full h-11 rounded-lg px-3 font-poppins text-center border border-gray-300 bg-white shadow-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition disabled:bg-surface disabled:text-ink-soft disabled:cursor-not-allowed"
                    value={inputValues[items.ParameterKey] ?? ""}
                    onChange={(e) =>
                      handleInputChange(
                        items.ParameterKey,
                        e.target.value,
                        index
                      )
                    }
                    disabled={page_permission?.update ? false : true}
                  />
                </div>
              ))
            ) : (
              <EmptyState title="No configuration found" className="py-6" />
            )}
          </Section>

          {page_permission?.update && (
            <div className="mt-6 flex flex-col items-center">
              <button
                type="button"
                onClick={() => handleSaveConfiguration()}
                className={`w-full sm:w-[315px] h-12 ${
                  isEdit
                    ? "bg-primary hover:bg-primary-dark"
                    : "bg-gray-500 hover:bg-gray-600"
                } text-white font-bold font-poppins rounded-lg transition-colors`}
              >
                Save
              </button>
              <div className="mt-3 font-poppins text-xs text-muted text-center">
                Add screen details for precise ad targeting. Enter size,
                resolution, and operating hours to optimize your advertising
                strategy.
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Configuration;
