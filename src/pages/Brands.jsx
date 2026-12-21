import React, { useState, useEffect, useMemo } from "react";
import User, {
  SIGNAGE_BRAND_CODE_COOKIE,
  SIGNAGE_BRAND_COOKIE,
} from "../libs/admin";
import { useNavigate } from "react-router-dom";
import { TbDots } from "react-icons/tb";
import cookie from "react-cookies";
import New_Brand from "../components/New_Brand";
import Encryption from "../libs/encryption";
import Swal from "sweetalert2";
import plus_brand from "../assets/img/plus_brand.png";

import Navbar from "../components/Navbar_brand";
import EmptyState from "../components/EmptyState";
import Permission from "../libs/permission";

const Brands = () => {
  const cookie_data = User.getCookieData(); // false เมื่อ cookie หมดอายุ/ไม่ได้ login
  const user = cookie_data ? cookie_data.user : null;
  const select_campaign = User.getCampaign();
  const select_account = User.getAccount();

  const [showModalAddNewBrand, setShowModalAddNewBrand] = useState(false);
  const [dropdownStates, setDropdownStates] = useState({});
  const [edit_brand, setEditBrand] = useState([]);

  const navigate = useNavigate();

  const [full_brand, setFullBrand] = useState([]);
  const [search_term, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [load_error, setLoadError] = useState(false);

  // null = ยังเช็กสิทธิ์ไม่เสร็จ (ไม่แสดงรายการจนกว่าจะรู้สิทธิ์ กันหน้ากะพริบ)
  const [page_permission, setPagePermission] = useState(null);

  // ผลค้นหา: คำนวณจากข้อมูลเต็มเสมอ จึงไม่หายเมื่อโหลดข้อมูลใหม่หลังบันทึก/ลบ
  const brand = useMemo(() => {
    const term = search_term.trim().toLowerCase();
    if (!term) return full_brand;
    return full_brand.filter((item) =>
      (item.BrandName || "").toLowerCase().includes(term),
    );
  }, [full_brand, search_term]);

  useEffect(() => {
    if (!user) {
      window.location.href = "/adsmanager";
      return;
    }

    if (user.role === "Super Admin" && !select_account) {
      navigate("/user_account");
    }

    cookie.remove(SIGNAGE_BRAND_COOKIE, { path: "/" });
    cookie.remove(SIGNAGE_BRAND_CODE_COOKIE, { path: "/" });

    if (select_campaign) {
      window.location.href = `${process.env.REACT_APP_SUB_DIR}/dashboard`;
      return;
    }

    checkPermission();
    fetchData();
  }, []);

  const checkPermission = () => {
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    if (!permissions.brandMgt.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/");
      return;
    }
    setPagePermission(permissions?.brandMgt);
  };

  const fetchData = async () => {
    const { token } = User.getCookieData();
    setLoading(true);
    setLoadError(false);
    try {
      const data = await User.getBrand(token);
      if (Array.isArray(data)) {
        setFullBrand(data);
      } else {
        setLoadError(true); // getBrand คืน false เมื่อ API ไม่ตอบ 200
      }
    } catch (error) {
      console.error("Error : ", error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  // บันทึก BU สำเร็จ: ปิด modal แล้วโหลดรายการใหม่ (ไม่รีโหลดทั้งหน้า)
  const handleSaved = () => {
    setShowModalAddNewBrand(false);
    fetchData();
  };

  const selectCampaign = (items) => {
    const status = User.saveSelectedBrand(items.BrandCode);
    const acc = {
      AccountCode: items.AccountCode,
    };
    User.saveSelectedAccount(acc);
    User.saveBrandCode(items.BrandCode);
    if (status) {
      window.location.href = `${process.env.REACT_APP_SUB_DIR}/dashboard`;
    } else {
      console.log("error select brand");
    }
  };

  // ปิดเมนู Edit/Delete เมื่อคลิกที่อื่น
  useEffect(() => {
    const close = () => setDropdownStates({});
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const toggleDropdown = (brandId) => {
    setDropdownStates((prevStates) => ({
      [brandId]: !prevStates[brandId],
    }));
  };

  const handleNewBrand = () => {
    setEditBrand([]);
    setShowModalAddNewBrand(!showModalAddNewBrand);
  };

  const handleDeleteBrand = async (brand_id) => {
    try {
      Swal.fire({
        title: "คุณแน่ใจแล้วหรือไม่?",
        text: "คุณต้องการลบข้อมูล BU!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "ลบข้อมูล",
        cancelButtonText: "ยกเลิก",
        reverseButtons: true,
      }).then(async (result) => {
        if (result.isConfirmed) {
          const obj = {
            brandid: brand_id,
          };
          const { token } = User.getCookieData();
          const encrypted = await Encryption.encryption(
            obj,
            "delete_brand",
            false,
          );
          const data = await User.deleteBrand(encrypted, token);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "ลบ BU สำเร็จ!",
              text: `ลบ BU สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                fetchData();
              }
            });
          } else {
            Swal.fire({
              icon: "error",
              title: "เกิดข้อผิดพลาด!",
              text: data.message,
            });
          }
        }
      });
    } catch (error) {
      console.error("Error save account:", error);
    }
  };

  if (!user) return null;

  const ready = !loading && page_permission !== null;

  return (
    <div className="min-h-screen min-h-[100dvh] bg-main-bg">
      <Navbar searchTerm={search_term} onSearch={setSearchTerm} />

      <main className="mx-2 sm:mx-4 md:mx-6 my-3 md:my-5 p-4 sm:p-6 md:p-8 bg-white rounded-3xl">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center font-poppins text-ink">
          Select Your BU
        </h1>
        <p className="text-base md:text-xl text-center text-slate-500 mt-2 mb-8 md:mb-12 font-poppins font-medium">
          Choose your brand from the list to access brand-specific content and
          bookings.
        </p>

        {!ready && !load_error && <EmptyState loading />}

        {load_error && (
          <EmptyState
            title="Unable to load BU"
            description="Something went wrong while loading the list. Please try again."
          >
            <button
              type="button"
              onClick={fetchData}
              className="bg-primary hover:bg-primary-dark text-white font-poppins px-6 h-10 rounded-md transition-colors"
            >
              Retry
            </button>
          </EmptyState>
        )}

        {ready && !load_error && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
              {page_permission?.create && (
                <button
                  type="button"
                  onClick={() => handleNewBrand()}
                  className="group flex flex-col items-center text-center"
                >
                  <img
                    className="w-full max-w-[250px] aspect-square rounded-3xl object-cover border border-[#DFDFDF] group-hover:shadow-md transition-shadow"
                    src={plus_brand}
                    alt="Add new BU"
                  />
                  <div className="font-bold text-base sm:text-xl mt-3 font-poppins group-hover:text-primary transition-colors">
                    Add new BU
                  </div>
                </button>
              )}

              {brand.map((items, key) => (
                <div
                  key={key}
                  className="flex flex-col items-center text-center"
                >
                  <div className="relative w-full max-w-[250px]">
                    <img
                      className="w-full aspect-square rounded-3xl cursor-pointer object-contain bg-white border border-[#DFDFDF] shadow-sm hover:shadow-md transition-shadow"
                      src={
                        items.BrandLogo
                          ? items.BrandLogo
                          : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              items.BrandName,
                            )}&background=000000&color=fff`
                      }
                      alt={items.BrandName}
                      onClick={() => selectCampaign(items)}
                    />
                    {(page_permission?.update || page_permission?.delete) && (
                      <button
                        type="button"
                        aria-label="BU options"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDropdown(items.BrandID);
                        }}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 text-[#8A8A8A] hover:text-primary"
                      >
                        <TbDots size={22} />
                      </button>
                    )}

                    {dropdownStates[items.BrandID] && (
                      <div className="absolute top-12 right-2 z-10 min-w-[110px] bg-white border border-gray-200 rounded-lg shadow-md py-1 text-left">
                        {page_permission?.update && (
                          <button
                            onClick={() => {
                              toggleDropdown(items.BrandID);
                              setEditBrand(items);
                              setShowModalAddNewBrand(true);
                            }}
                            className="block w-full text-left font-poppins hover:text-primary hover:bg-surface px-4 py-2"
                          >
                            Edit
                          </button>
                        )}
                        {page_permission?.delete && (
                          <button
                            onClick={() => {
                              handleDeleteBrand(items.BrandID);
                              toggleDropdown(items.BrandID);
                            }}
                            className="block w-full text-left font-poppins hover:text-primary hover:bg-surface px-4 py-2"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => selectCampaign(items)}
                    className="w-full max-w-[250px] mt-3 font-bold text-base sm:text-xl font-poppins hover:text-primary transition-colors break-words"
                  >
                    {items.BrandName}
                  </button>
                </div>
              ))}
            </div>

            {brand.length === 0 && !page_permission?.create && (
              <EmptyState
                title="No BU found"
                description={
                  search_term
                    ? "No BU matches your search."
                    : "There are no BU to display yet."
                }
              />
            )}
          </>
        )}
      </main>

      {showModalAddNewBrand && (
        <New_Brand
          setShowModalAddNewBrand={setShowModalAddNewBrand}
          edit_brand={edit_brand}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};

export default Brands;
