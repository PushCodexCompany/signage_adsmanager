import React, { useState } from "react";
import Swal from "sweetalert2";
import User from "../libs/admin";
import Modal, { Field, Section, inputCls } from "./Modal";

const Create_Tag_Category = ({
  setModalCreateNewCategory,
  modalCreateNewCategory,
  getCategoryTag,
}) => {
  const [new_categoy_name, setNewCategoryName] = useState({});

  const handleNewCategoryTag = (e, fieldName) => {
    setNewCategoryName({
      ...new_categoy_name,
      [fieldName]: e.target.value,
    });
  };

  const handleCreateNewTag = async () => {
    if (new_categoy_name.name) {
      const { token } = User.getCookieData();
      // Create
      const obj = {
        tagcategoryname: new_categoy_name.name,
        tagcategorydesc: new_categoy_name.description || null,
      };
      try {
        const data = await User.createTagCategory(obj, token);
        if (data.code === 200) {
          Swal.fire({
            icon: "success",
            title: "Create Tag Category Success ...",
            text: "สร้าง Tag Category สำเร็จ!",
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              getCategoryTag();
              setModalCreateNewCategory(!modalCreateNewCategory);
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
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกชื่อ Tag Category !",
      });
    }
  };

  const closeModal = () => setModalCreateNewCategory(false);

  return (
    <Modal
      title="New Tag"
      onClose={closeModal}
      footer={
        <button
          type="button"
          onClick={() => handleCreateNewTag()}
          className="w-full sm:w-[260px] h-12 bg-primary hover:bg-primary-dark text-white font-poppins font-semibold rounded-lg transition-colors"
        >
          Create
        </button>
      }
    >
      <div className="max-w-xl mx-auto">
        <Section>
          <Field label="Tag Name">
            <input
              type="text"
              value={new_categoy_name.name ?? ""}
              onChange={(e) => handleNewCategoryTag(e, "name")}
              className={inputCls}
              autoFocus
            />
          </Field>
          <Field label="Tag Description">
            <input
              type="text"
              value={new_categoy_name.description ?? ""}
              onChange={(e) => handleNewCategoryTag(e, "description")}
              className={inputCls}
            />
          </Field>
        </Section>
      </div>
    </Modal>
  );
};

export default Create_Tag_Category;
