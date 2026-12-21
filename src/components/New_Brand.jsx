import React, { useState, useRef, useEffect } from "react";
import Modal from "./Modal";
import { HiOutlinePencil } from "react-icons/hi2";
import Empty_Img from "../assets/img/empty_img.png";
import User from "../libs/admin";
import Encryption from "../libs/encryption";
import Swal from "sweetalert2";

const BrandField = ({ value, onChange, placeholder, autoFocus }) => (
  <div className="h-11 relative">
    <input
      className="w-full h-full pl-3 pr-10 text-base border-2 rounded-md outline-none font-poppins focus:border-primary transition-colors"
      type="text"
      placeholder={placeholder}
      aria-label={placeholder}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      autoFocus={autoFocus}
    />
    <HiOutlinePencil
      size={22}
      color={"#6425FE"}
      className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-3"
    />
  </div>
);

const New_Brand = ({ setShowModalAddNewBrand, edit_brand, onSaved }) => {
  // บันทึกสำเร็จ: ให้ parent โหลดข้อมูลใหม่เอง (ถ้าไม่ส่งมาจะรีโหลดหน้าแบบเดิม)
  const afterSave = () => {
    if (onSaved) onSaved();
    else window.location.reload();
  };

  const [brand_name, setBrandName] = useState(null);
  const [brand_description, setBrandDescription] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [brand_img, setBrandImg] = useState(null);
  const fileInputRef = useRef(null);

  const [contact_person_name, setContactPersonName] = useState(null);
  const [department_contact, setDepartmentContact] = useState(null);
  const [position_contact, setPositionContact] = useState(null);
  const [email_contact, setEmailContact] = useState(null);
  const [remark_contact, setRemarkContact] = useState(null);

  // const [fullname, setFullName] = useState(null);
  // const [department, setDepartment] = useState(null);
  // const [position, setPosition] = useState(null);
  // const [email, setEmail] = useState(null);
  // const [remark, setRemark] = useState(null);

  useEffect(() => {
    setBrandName(edit_brand.BrandName);
    setBrandDescription(edit_brand.BrandDesc);
    setSelectedImage(edit_brand.BrandLogo);
    setBrandImg(edit_brand.BrandLogo);
    setContactPersonName(edit_brand.ContactName);
    setDepartmentContact(edit_brand.Department);
    setPositionContact(edit_brand.Position);
    setEmailContact(edit_brand.Email);
    setRemarkContact(edit_brand.Remark);
  }, [edit_brand]);

  const handleImageChange = () => {
    // Trigger file input click
    fileInputRef.current.click();
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    setBrandImg(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveNewBrand = async () => {
    const obj = {
      brandname: brand_name,
      branddesc: brand_description,
      contactname: contact_person_name,
      department: department_contact,
      position: position_contact,
      email: email_contact,
      remark: remark_contact,
    };

    const { token } = User.getCookieData();
    const encrypted = await Encryption.encryption(obj, "create_brand", false);
    try {
      const data = await User.createBrand(encrypted, token);
      if (data.code === 200) {
        if (brand_img) {
          const form = new FormData();
          form.append("target", "brandlogo");
          form.append("brandid", data.brandid);
          form.append("logo", brand_img);
          const data_img = await User.saveImgBrand(form, token);
          if (data_img.code === 200) {
            Swal.fire({
              icon: "success",
              title: "สร้าง BU สำเร็จ!",
              text: `สร้าง BU สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                afterSave();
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
            title: "สร้าง BU สำเร็จ!",
            text: `สร้าง BU สำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              afterSave();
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

  const handleEditBrand = async () => {
    const obj = {
      brandid: edit_brand.BrandID,
      brandname: brand_name,
      branddesc: brand_description,
      contactname: contact_person_name,
      department: department_contact,
      position: position_contact,
      email: email_contact,
      remark: remark_contact,
    };

    const { token } = User.getCookieData();
    const encrypted = await Encryption.encryption(obj, "edit_brand", false);

    if (edit_brand.BrandName === brand_name) {
      if (edit_brand.BrandLogo !== brand_img) {
        // เปลี่ยนรูปอย่างเดียว
        const form = new FormData();
        form.append("target", "brandlogo");
        form.append("brandid", edit_brand.BrandID);
        form.append("logo", brand_img);

        const data_img = await User.saveImgBrand(form, token);
        if (data_img.code === 200) {
          Swal.fire({
            icon: "success",
            title: "แก้ไข BU สำเร็จ!",
            text: `แก้ไข BU สำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              afterSave();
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
        const data = await User.editBrand(encrypted, token);
        if (data.code === 200) {
          Swal.fire({
            icon: "success",
            title: "แก้ไข BU สำเร็จ!",
            text: `แก้ไข BU สำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              afterSave();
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
      const data = await User.editBrand(encrypted, token);
      if (data.code === 200) {
        if (edit_brand.BrandLogo !== brand_img) {
          const form = new FormData();
          form.append("target", "brandlogo");
          form.append("brandid", edit_brand.BrandID);
          form.append("logo", brand_img);
          const data_img = await User.saveImgBrand(form, token);
          if (data_img.code === 200) {
            Swal.fire({
              icon: "success",
              title: "แก้ไข BU สำเร็จ!",
              text: `แก้ไข BU สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                afterSave();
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
            title: "แก้ไข BU สำเร็จ!",
            text: `แก้ไข BU สำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              afterSave();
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
  };
  const submitButton = (
    <button
      onClick={() =>
        edit_brand.BrandID ? handleEditBrand() : handleSaveNewBrand()
      }
      className="bg-primary hover:bg-primary-dark text-white font-poppins w-full sm:w-[250px] h-[45px] rounded-md transition-colors"
    >
      {edit_brand.BrandID ? "Edit" : "Create"}
    </button>
  );

  return (
    <Modal
      title={edit_brand.BrandID ? "Edit BU" : "Create BU"}
      subtitle="Let's Get To Know Your BU"
      onClose={() => setShowModalAddNewBrand(false)}
      footer={submitButton}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 ">
        {/* BU information */}
        <section className="border border-line rounded-xl p-4 sm:p-6">
          <h3 className="font-poppins font-bold text-xl sm:text-2xl text-ink mb-4">
            BU Information
          </h3>

          <div className="space-y-3">
            <BrandField
              placeholder="BU Name"
              value={brand_name}
              onChange={setBrandName}
              autoFocus
            />
            <BrandField
              placeholder="BU Description"
              value={brand_description}
              onChange={setBrandDescription}
            />
          </div>

          {/* Logo */}
          <div className="flex flex-col items-center mt-5">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              ref={fileInputRef}
              style={{ display: "none" }}
            />
            <div className="w-[180px] h-[180px] sm:w-[200px] sm:h-[200px] flex items-center justify-center border border-[#A9A9A9] rounded-lg overflow-hidden">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt="BU logo"
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  src={Empty_Img}
                  alt="No logo"
                  className="w-1/2 object-contain"
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => handleImageChange()}
              className="mt-3 bg-primary hover:bg-primary-dark text-white font-poppins w-full sm:w-[200px] h-[45px] rounded-md transition-colors"
            >
              Upload New Image
            </button>
          </div>
        </section>

        {/* Contact person */}
        <section className="border border-line rounded-xl p-4 sm:p-6">
          <h3 className="font-poppins font-bold text-xl sm:text-2xl text-ink mb-4">
            Contact Person
          </h3>
          <div className="space-y-3">
            <BrandField
              placeholder="Contact Person Name"
              value={contact_person_name}
              onChange={setContactPersonName}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <BrandField
                placeholder="Department"
                value={department_contact}
                onChange={setDepartmentContact}
              />
              <BrandField
                placeholder="Position"
                value={position_contact}
                onChange={setPositionContact}
              />
              <BrandField
                placeholder="Email"
                value={email_contact}
                onChange={setEmailContact}
              />
              <BrandField
                placeholder="Remark"
                value={remark_contact}
                onChange={setRemarkContact}
              />
            </div>
          </div>
        </section>
      </div>
    </Modal>
  );
};

export default New_Brand;
