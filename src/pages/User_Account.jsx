import React, { useState, useEffect, useMemo } from "react";
import User, {
  SIGNAGE_ACCOUNT_COOKIE,
  SIGNAGE_BRAND_COOKIE,
} from "../libs/admin";
import { useNavigate } from "react-router-dom";
import cookie from "react-cookies";
import { FaPlus } from "react-icons/fa";
import Navbar from "../components/Navbar_brand";
import EmptyState from "../components/EmptyState";
import New_Account from "../components/New_Account";
import { TbDots } from "react-icons/tb";
import Encryption from "../libs/encryption";
import Swal from "sweetalert2";

// ---- Dev preview (เฉพาะ npm start) ----
// เปิดด้วย /adsmanager/user_account?mock=1 เพื่อดูหน้านี้โดยไม่ต้อง login เป็น Super Admin
// ใช้ข้อมูลตัวอย่าง ไม่ยิง API / ไม่แตะ cookie ใน build จริงเงื่อนไขนี้เป็น false เสมอ
const DEV_MOCK =
  process.env.NODE_ENV === "development" &&
  new URLSearchParams(window.location.search).has("mock");

const MOCK_LOGO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="250" height="250"><rect width="250" height="250" fill="#6425FE"/><text x="125" y="150" font-size="90" text-anchor="middle" fill="#fff" font-family="sans-serif">CG</text></svg>'
  );

const MOCK_ACCOUNTS = [
  { AccountID: 1, AccountName: "Central Group", AccountCode: "CG", AccountLogo: MOCK_LOGO },
  { AccountID: 2, AccountName: "Robinson", AccountCode: "RBS", AccountLogo: null },
  { AccountID: 3, AccountName: "Account With A Very Long Name To Test Wrapping", AccountCode: "LONG-NAME-CODE-001", AccountLogo: null },
  { AccountID: 4, AccountName: "Test", AccountCode: "T", AccountLogo: null },
];

const User_Account = () => {
  const navigate = useNavigate();
  const select_campaign = User.getCampaign();
  const select_account = User.getAccount();

  const [full_account, setFullAccount] = useState([]);
  const [showModalAddNewAccount, setShowModalAddNewAccount] = useState(false);
  const [dropdownStates, setDropdownStates] = useState({});

  const [edit_account, setEditAccount] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [load_error, setLoadError] = useState(false);

  // ผลค้นหา: คำนวณจากข้อมูลเต็ม จึงไม่หายเมื่อโหลดข้อมูลใหม่
  const account = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return full_account;
    return full_account.filter(
      (item) =>
        (item.AccountName || "").toLowerCase().includes(term) ||
        (item.AccountCode || "").toLowerCase().includes(term)
    );
  }, [full_account, searchTerm]);

  useEffect(() => {
    if (DEV_MOCK) {
      setFullAccount(MOCK_ACCOUNTS);
      setLoading(false);
      return;
    }
    const user = User.getCookieData();

    if (!user) {
      cookie.remove(SIGNAGE_BRAND_COOKIE, { path: "/" });
      cookie.remove(SIGNAGE_ACCOUNT_COOKIE, { path: "/" });
      window.location.href = "/adsmanager";
      return;
    }

    if (select_account) {
      navigate("/brand");
      return;
    }

    if (select_campaign) {
      navigate("/dashboard");
      return;
    }

    fetchData();
  }, []);

  // ปิดเมนู Edit/Delete เมื่อคลิกที่อื่น
  useEffect(() => {
    const close = () => setDropdownStates({});
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const fetchData = async () => {
    if (DEV_MOCK) {
      setFullAccount(MOCK_ACCOUNTS);
      return;
    }
    const { token } = User.getCookieData();
    setLoading(true);
    setLoadError(false);
    try {
      const res = await User.getUserAccount(token);
      if (res) {
        setFullAccount(Array.isArray(res.data) ? res.data : []);
      } else {
        setLoadError(true); // getUserAccount คืน false เมื่อ API ไม่ตอบ 200
      }
    } catch (error) {
      console.error("Error : ", error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  // สร้าง/แก้ไขสำเร็จ: ปิด modal แล้วโหลดรายการใหม่ (ไม่รีโหลดทั้งหน้า)
  const handleSaved = () => {
    setShowModalAddNewAccount(false);
    fetchData();
  };

  const selectAccount = (account_data) => {
    if (DEV_MOCK) {
      Swal.fire({
        icon: "info",
        title: "Mock mode",
        text: `เลือก Account: ${account_data.AccountName} (ไม่บันทึกจริง)`,
      });
      return;
    }
    const status = User.saveSelectedAccount(account_data);
    if (status) {
      navigate("/brand");
    } else {
      console.log("error select account");
    }
  };

  const toggleDropdown = (accountId) => {
    setDropdownStates((prevStates) => ({
      [accountId]: !prevStates[accountId],
    }));
  };

  const handleNewAccount = () => {
    setEditAccount([]);
    setShowModalAddNewAccount(!showModalAddNewAccount);
  };

  const handleDeleteAccount = async (acc_id) => {
    if (DEV_MOCK) {
      Swal.fire({
        icon: "info",
        title: "Mock mode",
        text: "ไม่ได้ลบข้อมูลจริง",
      });
      return;
    }
    try {
      Swal.fire({
        title: "คุณแน่ใจแล้วหรือไม่?",
        text: "คุณต้องการลบข้อมูล User Account!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "ลบข้อมูล",
        cancelButtonText: "ยกเลิก",
        reverseButtons: true,
      }).then(async (result) => {
        if (result.isConfirmed) {
          const obj = {
            accountid: acc_id,
          };
          const { token } = User.getCookieData();
          const encrypted = await Encryption.encryption(
            obj,
            "delete_account",
            false
          );
          const data = await User.deleteUserAccount(encrypted, token);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "ลบ User Account สำเร็จ!",
              text: `ลบ User Account สำเร็จ!`,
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

  const logoOf = (items) =>
    items.AccountLogo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      items.AccountName || ""
    )}&background=000000&color=fff`;

  return (
    <div className="min-h-screen min-h-[100dvh] bg-main-bg">
      {DEV_MOCK && (
        <div className="fixed bottom-3 left-3 z-[2000] rounded-md bg-amber-400 px-3 py-1 text-xs font-bold text-black shadow">
          DEV MOCK — ข้อมูลตัวอย่าง ไม่ใช่ของจริง
        </div>
      )}
      <Navbar searchTerm={searchTerm} onSearch={setSearchTerm} />

      <main className="mx-2 sm:mx-4 md:mx-6 my-3 md:my-5 p-4 sm:p-6 md:p-8 bg-white rounded-3xl">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center font-poppins text-ink">
          Select Your Account
        </h1>
        <p className="text-base md:text-xl text-center text-slate-500 mt-2 mb-8 md:mb-12 font-poppins font-medium">
          Choose your account from the list to access account
        </p>

        {loading && !load_error && <EmptyState loading />}

        {load_error && (
          <EmptyState
            title="Unable to load accounts"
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

        {!loading && !load_error && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
              <button
                type="button"
                onClick={() => handleNewAccount()}
                className="group flex flex-col items-center text-center"
              >
                <div className="w-full max-w-[250px] aspect-square rounded-3xl border-2 border-dashed border-[#DFDFDF] group-hover:border-primary flex items-center justify-center transition-colors">
                  <FaPlus size={64} className="text-primary" />
                </div>
                <div className="font-bold text-base sm:text-xl mt-3 font-poppins group-hover:text-primary transition-colors">
                  Add New Account
                </div>
              </button>

              {account.map((items) => (
                <div
                  key={items.AccountID}
                  className="flex flex-col items-center text-center"
                >
                  <div className="relative w-full max-w-[250px]">
                    <img
                      className="w-full aspect-square rounded-3xl cursor-pointer object-cover border border-[#DFDFDF] shadow-sm hover:shadow-md transition-shadow"
                      src={logoOf(items)}
                      alt={items.AccountName}
                      onClick={() => selectAccount(items)}
                    />
                    <button
                      type="button"
                      aria-label="Account options"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDropdown(items.AccountID);
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 text-[#8A8A8A] hover:text-primary"
                    >
                      <TbDots size={22} />
                    </button>

                    {dropdownStates[items.AccountID] && (
                      <div className="absolute top-12 right-2 z-10 min-w-[110px] bg-white border border-gray-200 rounded-lg shadow-md py-1 text-left">
                        <button
                          onClick={() => {
                            toggleDropdown(items.AccountID);
                            setEditAccount(items);
                            setShowModalAddNewAccount(true);
                          }}
                          className="block w-full text-left font-poppins hover:text-primary hover:bg-surface px-4 py-2"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            handleDeleteAccount(items.AccountID);
                            toggleDropdown(items.AccountID);
                          }}
                          className="block w-full text-left font-poppins hover:text-primary hover:bg-surface px-4 py-2"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => selectAccount(items)}
                    className="w-full max-w-[250px] mt-3"
                  >
                    <div className="font-bold text-base sm:text-xl font-poppins hover:text-primary transition-colors break-words">
                      {items.AccountName}
                    </div>
                    <div className="text-sm text-slate-500 font-poppins break-all">
                      {items.AccountCode}
                    </div>
                  </button>
                </div>
              ))}
            </div>

            {account.length === 0 && searchTerm && (
              <EmptyState
                title="No account found"
                description="No account matches your search."
              />
            )}
          </>
        )}
      </main>

      {showModalAddNewAccount && (
        <New_Account
          setShowModalAddNewAccount={setShowModalAddNewAccount}
          edit_account={edit_account}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};

export default User_Account;
