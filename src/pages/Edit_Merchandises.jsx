import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Header, Navbar } from "../components";
import { useLocation } from "react-router-dom";
import Empty_Img from "../assets/img/empty_img.png";

import User from "../libs/admin";
import Encryption from "../libs/encryption";
import Swal from "sweetalert2";
import { Field, Section } from "../components/Modal";

const Edit_Merchandises = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const fileInputRef = useRef(null);

  const [merchandise_data, setmerchandiseData] = useState([]);
  const [preview_img, setPreviewImg] = useState(null);

  // data
  const [merchandise_id, setMerchandiseId] = useState();
  const [merchandise_name, setMerchandiseName] = useState();
  const [merchandise_slot, setMerchandiseSlot] = useState();
  const [merchandise_type, setMerchandiseType] = useState();
  const [merchandise_img, setMerchandiseImage] = useState();
  const [contact_person_name, setContactPersonName] = useState();
  const [contact_person_dep, setContactPersonDep] = useState();
  const [contact_person_pos, setContactPersonPos] = useState();
  const [contact_person_email, setContactPersonEmail] = useState();
  const [contact_person_phone, setContactPersonPhone] = useState();

  const [company_name, setCompanyName] = useState();
  const [company_tax_id, setCompanyTaxId] = useState();
  const [company_tax_address, setCompanyTaxAddress] = useState();
  const [company_phone, setCompanyPhone] = useState();

  const [isEdit, setIsEdit] = useState(false);
  const [isView, setIsView] = useState(false);

  const [searchTerm, setSearchTerm] = useState(null);

  useEffect(() => {
    if (id !== "new") {
      fetchMerchandise();
      if (location.state.isView) {
        setIsView(location.state.isView);
      }
    }
  }, [id]);

  const fetchMerchandise = () => {
    //set edit
    const {
      AdvertiserID,
      AdvertiserLogo,
      AdvertiserName,
      ContactName,
      Department,
      Email,
      Position,
      ContactNumber,
      CompanyName,
      CompanyPhone,
      TaxID,
      TaxAddress,
    } = location.state.merchandise;

    setMerchandiseId(AdvertiserID);
    setMerchandiseName(AdvertiserName);
    setMerchandiseImage(AdvertiserLogo);
    setPreviewImg(AdvertiserLogo);
    setContactPersonName(ContactName);
    setContactPersonDep(Department);
    setContactPersonPos(Position);
    setContactPersonEmail(Email);
    setContactPersonPhone(ContactNumber);

    setCompanyName(CompanyName);
    setCompanyPhone(CompanyPhone);
    setCompanyTaxId(TaxID);
    setCompanyTaxAddress(TaxAddress);
  };

  const handleButtonClick = () => {
    // Trigger the hidden input element
    fileInputRef.current.click();
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    setMerchandiseImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImg(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    const { brand_code } = User.getBrandCode();

    if (!merchandise_name) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกชื่อ Customer",
      });
      return;
    }

    if (!contact_person_name) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกชื่อ Contact Person",
      });
      return;
    }

    if (!contact_person_email) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกอีเมลล์ Contact Person",
      });
      return;
    }

    if (!contact_person_phone) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกเบอร์โทรศัพท์ Contact Person",
      });
      return;
    }

    const obj = {
      advertisername: merchandise_name,
      contactname: contact_person_name || null,
      department: contact_person_dep || null,
      position: contact_person_pos || null,
      email: contact_person_email || null,
      contactnumber: contact_person_phone || null,
      brandcode: brand_code,
      companyname: company_name || null,
      taxid: company_tax_id || null,
      taxaddress: company_tax_address || null,
      companyphone: company_phone || null,
    };
    const { token } = User.getCookieData();
    const encrypted = await Encryption.encryption(
      obj,
      "create_merchandise",
      false
    );
    try {
      const data = await User.createMerchandise(encrypted, token);
      if (data.code === 200) {
        if (merchandise_img) {
          const form = new FormData();
          form.append("target", "advertiserlogo");
          form.append("advertiserid", data.advertiserid);
          form.append("logo", merchandise_img);

          const data_img = await User.saveImgMerchandise(form, token);
          if (data_img.code === 200) {
            Swal.fire({
              icon: "success",
              title: "สร้าง Customer สำเร็จ!",
              text: `สร้าง Customer สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                navigate("/merchandise");
              }
            });
          } else {
            Swal.fire({
              icon: "error",
              title: "เกิดข้อผิดพลาด!",
              text: data_img.message,
            });
          }
        } else {
          Swal.fire({
            icon: "success",
            title: "สร้าง Customer สำเร็จ!",
            text: `สร้าง Customer สำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              navigate("/merchandise");
            }
          });
        }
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
  };

  const handleEdit = async () => {
    const { brand_code } = User.getBrandCode();

    if (!merchandise_name) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกชื่อ Customer",
      });
      return;
    }

    if (!contact_person_name) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกชื่อ Contact Person",
      });
      return;
    }

    if (!contact_person_email) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกอีเมลล์ Contact Person",
      });
      return;
    }

    if (!contact_person_phone) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกเบอร์โทรศัพท์ Contact Person",
      });
      return;
    }

    const obj = {
      advertiserid: merchandise_id,
      advertisername: merchandise_name,
      contactname: contact_person_name || null,
      department: contact_person_dep || null,
      position: contact_person_pos || null,
      email: contact_person_email || null,
      contactnumber: contact_person_phone || null,
      brandcode: brand_code,
      companyname: company_name || null,
      taxid: company_tax_id || null,
      taxaddress: company_tax_address || null,
      companyphone: company_phone || null,
    };

    const { token } = User.getCookieData();
    const encrypted = await Encryption.encryption(
      obj,
      "edit_merchandise",
      false
    );

    Swal.fire({
      text: `คุณยืนยันการแก้ไข Customer : ${merchandise_name} `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#219ad1",
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        if (location.state.merchandise.AdvertiserName === merchandise_name) {
          if (location.state.merchandise.AdvertiserLogo !== merchandise_img) {
            // เปลี่ยนรูปอย่างเดียว
            const form = new FormData();
            form.append("target", "advertiserlogo");
            form.append("advertiserid", merchandise_id);
            form.append("logo", merchandise_img);
            const data_img = await User.saveImgMerchandise(form, token);
            if (data_img.code === 200) {
              Swal.fire({
                icon: "success",
                title: "แก้ไข Customer สำเร็จ!",
                text: `แก้ไข Customer สำเร็จ!`,
              }).then((result) => {
                if (
                  result.isConfirmed ||
                  result.dismiss === Swal.DismissReason.backdrop
                ) {
                  navigate("/merchandise");
                }
              });
            } else {
              Swal.fire({
                icon: "error",
                title: "คุณไม่ได้เลือกรูปที่ต้องการเปลี่ยน!",
                text: data_img.message,
              });
            }
          } else {
            const data = await User.editMerchandise(encrypted, token);
            if (data.code === 200) {
              Swal.fire({
                icon: "success",
                title: "แก้ไข Customer สำเร็จ!",
                text: `แก้ไข Customer สำเร็จ!`,
              }).then((result) => {
                if (
                  result.isConfirmed ||
                  result.dismiss === Swal.DismissReason.backdrop
                ) {
                  navigate("/merchandise");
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
        } else {
          const data = await User.editMerchandise(encrypted, token);
          if (data.code === 200) {
            if (location.state.merchandise.AdvertiserLogo !== merchandise_img) {
              const form = new FormData();
              form.append("target", "advertiserlogo");
              form.append("advertiserid", merchandise_id);
              form.append("logo", merchandise_img);
              const data_img = await User.saveImgMerchandise(form, token);
              if (data_img.code === 200) {
                Swal.fire({
                  icon: "success",
                  title: "แก้ไข Customer สำเร็จ!",
                  text: `แก้ไข Customer สำเร็จ!`,
                }).then((result) => {
                  if (
                    result.isConfirmed ||
                    result.dismiss === Swal.DismissReason.backdrop
                  ) {
                    navigate("/merchandise");
                  }
                });
              } else {
                Swal.fire({
                  icon: "error",
                  title: "เกิดข้อผิดพลาดในการเปลี่ยนรูป!",
                  text: data_img.message,
                });
              }
            } else {
              Swal.fire({
                icon: "success",
                title: "แก้ไข Customer สำเร็จ!",
                text: `แก้ไข Customer สำเร็จ!`,
              }).then((result) => {
                if (
                  result.isConfirmed ||
                  result.dismiss === Swal.DismissReason.backdrop
                ) {
                  navigate("/merchandise");
                }
              });
            }
          } else {
            Swal.fire({
              icon: "error",
              title: "เกิดข้อผิดพลาด!",
              text: data.message,
            });
          }
        }
      }
    });
  };

  const ctl =
    "w-full h-11 rounded-lg px-3 font-poppins font-bold text-ink border border-gray-300 bg-white shadow-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition disabled:bg-surface disabled:text-ink-soft disabled:cursor-not-allowed";

  // ช่องข้อความ: เทียบกับค่าเดิมใน location.state เพื่อเปิด/ปิดปุ่ม Save (isEdit)
  const textField = (label, value, setter, stateKey, required = false) => (
    <Field
      label={
        <>
          {label}
          {required && <span className="text-red-500"> *</span>}
        </>
      }
    >
      <input
        value={value ?? ""}
        onChange={(e) => {
          if (location.state?.merchandise?.[stateKey] !== e.target.value) {
            setIsEdit(true);
          } else {
            setIsEdit(false);
          }
          setter(e.target.value);
        }}
        className={ctl}
        disabled={isView}
      />
    </Field>
  );

  const primaryBtn =
    "w-full sm:w-[300px] h-12 text-white font-bold rounded-lg font-poppins transition-colors";

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header
          lv1={"customer"}
          lv1Url={"/merchandise"}
          lv2={"Create/Edit Customer"}
        />
        <div className="mt-6 md:mt-10 mb-5 font-bold text-xl sm:text-2xl font-poppins">
          {isView
            ? "View Customer"
            : id !== "new"
            ? "Edit Customer"
            : "New Customer"}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
          {/* ---------- Left : customer + logo ---------- */}
          <Section title="Customer">
            {textField(
              "Customer Name",
              merchandise_name,
              setMerchandiseName,
              "AdvertiserName",
              true
            )}

            <div className="flex flex-col items-center gap-4 pt-2">
              {preview_img ? (
                <img
                  src={preview_img}
                  alt="Customer logo"
                  className="w-[250px] max-w-full aspect-square border border-gray-300 rounded-xl object-contain"
                />
              ) : (
                <div className="flex items-center justify-center border border-[#A9A9A9] w-[250px] max-w-full aspect-square rounded-lg">
                  <img
                    src={Empty_Img}
                    alt=""
                    className="w-3/5 object-contain"
                  />
                </div>
              )}
              {!isView && (
                <>
                  <button
                    type="button"
                    onClick={() => handleButtonClick()}
                    className={`${primaryBtn} bg-primary hover:bg-primary-dark`}
                  >
                    Upload New Image
                  </button>
                  <input
                    type="file"
                    accept=".png, .jpg"
                    style={{ display: "none" }}
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                  />
                  <div className="font-poppins text-sm text-muted text-center">
                    Upload Customer logo to enhance brand presence
                  </div>
                </>
              )}
            </div>
          </Section>

          {/* ---------- Right : contact + company ---------- */}
          <div className="space-y-4 lg:space-y-6">
            <Section title="Contact Person">
              {textField(
                "Full Name",
                contact_person_name,
                setContactPersonName,
                "ContactName",
                true
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {textField(
                  "Department",
                  contact_person_dep,
                  setContactPersonDep,
                  "Department"
                )}
                {textField(
                  "Position",
                  contact_person_pos,
                  setContactPersonPos,
                  "Position"
                )}
                {textField(
                  "Email",
                  contact_person_email,
                  setContactPersonEmail,
                  "Email",
                  true
                )}
                <Field
                  label={
                    <>
                      Phone<span className="text-red-500"> *</span>
                    </>
                  }
                >
                  <input
                    value={contact_person_phone ?? ""}
                    type="number"
                    maxLength={10}
                    pattern="\d{10}" // Ensures only 10 digits are entered
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, ""); // Remove non-numeric characters
                      if (value.length > 10) return; // Prevent exceeding 10 digits

                      if (location.state?.merchandise?.ContactNumber !== value) {
                        setIsEdit(true);
                      } else {
                        setIsEdit(false);
                      }
                      setContactPersonPhone(value);
                    }}
                    className={ctl}
                    disabled={isView}
                  />
                </Field>
              </div>
            </Section>

            <Section title="Company Info for Quotation">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {textField(
                  "Company Name",
                  company_name,
                  setCompanyName,
                  "CompanyName"
                )}
                {textField(
                  "Company Phone",
                  company_phone,
                  setCompanyPhone,
                  "CompanyPhone"
                )}
                {textField("Tax ID", company_tax_id, setCompanyTaxId, "TaxID")}
                {textField(
                  "Tax Address",
                  company_tax_address,
                  setCompanyTaxAddress,
                  "TaxAddress"
                )}
              </div>
              {!isView && (
                <div className="font-poppins text-sm text-muted">
                  Please provide details as they will be used in generating
                  quotations for your campaigns
                </div>
              )}
            </Section>

            {merchandise_id ? (
              !isView && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => handleEdit()}
                    className={`${primaryBtn} ${
                      isEdit
                        ? "bg-primary hover:bg-primary-dark"
                        : "bg-gray-500 hover:bg-gray-600"
                    }`}
                  >
                    Save
                  </button>
                </div>
              )
            ) : (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => handleSave()}
                  className={`${primaryBtn} bg-primary hover:bg-primary-dark`}
                >
                  Create
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Edit_Merchandises;
