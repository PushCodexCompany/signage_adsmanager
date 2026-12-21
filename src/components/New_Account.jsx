import React, { useState, useEffect, useRef } from "react";
import Modal, { Field, Section, inputCls } from "./Modal";
import { HiOutlinePencil } from "react-icons/hi2";
import Empty_Img from "../assets/img/empty_img.png";
import User from "../libs/admin";
import Encryption from "../libs/encryption";
import Swal from "sweetalert2";

const New_Account = ({ setShowModalAddNewAccount, edit_account, onSaved }) => {
  // บันทึกสำเร็จ: ให้ parent โหลดข้อมูลใหม่เอง (ถ้าไม่ส่งมาจะรีโหลดหน้าแบบเดิม)
  const afterSave = () => {
    if (onSaved) onSaved();
    else window.location.reload();
  };

  const [account_name, setAccountName] = useState(null);
  const [account_img, setAccountImg] = useState(null);
  const [preview_img, setPreviewImg] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (edit_account.AccountID) {
      setAccountName(edit_account.AccountName);
      setAccountImg(
        edit_account.AccountLogo ||
          `https://ui-avatars.com/api/?name=${
            edit_account.AccountName
          }&background=${"000000"}&color=fff`
      );
      setPreviewImg(
        edit_account.AccountLogo ||
          `https://ui-avatars.com/api/?name=${
            edit_account.AccountName
          }&background=${"000000"}&color=fff`
      );
    }
  }, []);

  const handleImageChange = () => {
    // Trigger file input click
    fileInputRef.current.click();
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    setAccountImg(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImg(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateImg = async () => {
    if (account_name) {
      const img = `https://ui-avatars.com/api/?name=${account_name}&background=0496c7&color=fff&size=400`;
      try {
        const response = await fetch(img);
        const blob = await response.blob();
        const file = new File([blob], `${account_name}_${+new Date()}.jpg`, {
          type: "image/jpeg",
        });

        const formData = new FormData();
        formData.append("file", file);

        const img_preview = URL.createObjectURL(blob);
        setAccountImg(file);
        setPreviewImg(img_preview);
      } catch (error) {
        console.error("Error downloading image:", error);
      }
    }
  };

  const handleSaveNewAccount = async () => {
    try {
      const obj = {
        accountname: account_name,
        // logo: formData,
      };

      const { token } = User.getCookieData();
      const encrypted = await Encryption.encryption(
        obj,
        "create_account",
        false
      );

      try {
        const data = await User.createUserAccount(encrypted, token);
        if (data.code === 200) {
          const form = new FormData();
          form.append("target", "accountlogo");
          form.append("accountid", data.accountid);
          form.append("logo", account_img);

          const data_img = await User.saveImgUserAccount(form, token);

          if (data_img.code === 200) {
            Swal.fire({
              icon: "success",
              title: "สร้าง User Account สำเร็จ!",
              text: `สร้าง User Account สำเร็จ!`,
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
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: data.message,
          });
        }
      } catch (error) {
        console.error("Error:", error);
      }
    } catch (error) {
      console.error("Error save account:", error);
    }
  };

  const handleEditAccount = async () => {
    try {
      const obj = {
        accountid: edit_account.AccountID,
        accountname: account_name,
      };

      const { token } = User.getCookieData();
      const encrypted = await Encryption.encryption(obj, "edit_account", false);

      if (edit_account.AccountName === account_name) {
        // เปลี่ยนรูปอย่างเดียว
        const form = new FormData();
        form.append("target", "accountlogo");
        form.append("accountid", edit_account.AccountID);
        form.append("logo", account_img);
        const data_img = await User.saveImgUserAccount(form, token);
        if (data_img.code === 200) {
          Swal.fire({
            icon: "success",
            title: "แก้ไข User Account สำเร็จ!",
            text: `แก้ไข User Account สำเร็จ!`,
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
        const data = await User.editUserAccount(encrypted, token);

        if (data.code === 200) {
          if (edit_account.AccountLogo !== account_img) {
            const form = new FormData();
            form.append("target", "accountlogo");
            form.append("accountid", edit_account.AccountID);
            form.append("logo", account_img);
            const data_img = await User.saveImgUserAccount(form, token);
            if (data_img.code === 200) {
              Swal.fire({
                icon: "success",
                title: "แก้ไข User Account สำเร็จ!",
                text: `แก้ไข User Account สำเร็จ!`,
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
              title: "แก้ไข User Account สำเร็จ!",
              text: `แก้ไข User Account สำเร็จ!`,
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
    } catch (error) {
      console.error("Error save account:", error);
    }
  };

  const is_edit = !!edit_account.AccountID;

  return (
    <Modal
      title={is_edit ? "Edit Account" : "Create Account"}
      subtitle="Let's Get To Know Your Account"
      onClose={() => setShowModalAddNewAccount(false)}
      footer={
        <button
          type="button"
          onClick={() => (is_edit ? handleEditAccount() : handleSaveNewAccount())}
          className="bg-primary hover:bg-primary-dark text-white font-poppins w-full sm:w-[250px] h-[45px] rounded-md transition-colors"
        >
          {is_edit ? "Edit" : "Create"}
        </button>
      }
    >
      <div className="max-w-xl mx-auto py-2">
        <Section title="Account Information">
          <Field label="Account Name">
            <div className="relative">
              <input
                className={`${inputCls} pr-11`}
                type="text"
                placeholder="Account Name"
                aria-label="Account Name"
                value={account_name ?? ""}
                onChange={(e) => setAccountName(e.target.value)}
                onBlur={is_edit ? undefined : () => generateImg()}
                autoFocus
              />
              <HiOutlinePencil
                size={22}
                color={"#6425FE"}
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-3"
              />
            </div>
          </Field>

          <div className="flex flex-col items-center">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              ref={fileInputRef}
              style={{ display: "none" }}
            />
            <div className="w-[200px] h-[200px] sm:w-[240px] sm:h-[240px] flex items-center justify-center border border-[#A9A9A9] rounded-lg overflow-hidden">
              {preview_img ? (
                <img
                  src={preview_img}
                  alt="Account logo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={Empty_Img}
                  alt="No logo"
                  className="w-1/2 object-contain"
                />
              )}
            </div>
            {is_edit && (
              <button
                type="button"
                onClick={() => handleImageChange()}
                className="mt-3 bg-primary hover:bg-primary-dark text-white font-poppins w-full sm:w-[240px] h-[45px] rounded-md transition-colors"
              >
                Upload New Image
              </button>
            )}
          </div>
        </Section>
      </div>
    </Modal>
  );
};

export default New_Account;
