import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import User from "../libs/admin";
import Permission from "../libs/permission";
import { IoIosClose } from "react-icons/io";
import Modal, { Field, Section, inputCls } from "./Modal";
import EmptyState from "./EmptyState";

const Edit_tag_category = ({
  setModalEditCategory,
  modalEditCategory,
  select_cat,
  getTagData,
  getCategoryTag,
}) => {
  const { token } = User.getCookieData();

  useEffect(() => {
    setEditData();
    getTagCategory(select_cat.TagCategoryID);
    setPermissionPage();
  }, [select_cat]);

  const [new_categoy_name, setNewCategoryName] = useState({});
  const [tag_data, setTagData] = useState([]);
  const [new_tag, setNewTag] = useState(null);
  const [page_permission, setPagePermission] = useState([]);

  const [modalEditTag, setModalEditTag] = useState(false);

  const [select_tag, setSelectTag] = useState([]);
  const [isEdit, setIsEdit] = useState(false);

  const setEditData = () => {
    setNewCategoryName({
      name: select_cat.TagCategoryName,
      id: select_cat.TagCategoryID,
      description: select_cat.TagDesc,
    });
  };

  const getTagCategory = async (TagCategoryID) => {
    const tag = await User.getTag(TagCategoryID, token);
    if (tag.length > 0) {
      tag?.sort((a, b) =>
        a.TagName.localeCompare(b.TagName, undefined, { sensitivity: "base" })
      );
    }

    setTagData(tag);
  };

  const setPermissionPage = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertPermissionValuesToBoolean([user]);
    setPagePermission(permissions?.user);
  };

  const handleNewCategoryTag = (e, fieldName) => {
    if (fieldName === "name") {
      if (e.target.value !== select_cat.TagCategoryName) {
        setIsEdit(true);
      } else {
        setIsEdit(false);
      }
    } else {
      if (e.target.value !== select_cat.TagDesc) {
        setIsEdit(true);
      } else {
        setIsEdit(false);
      }
    }

    setNewCategoryName({
      ...new_categoy_name,
      [fieldName]: e.target.value,
    });
  };

  const handleCreateOrUpdateTagCategory = async () => {
    if (isEdit) {
      Swal.fire({
        text: `ยืนยันการแก้ไข Tag  `,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#219ad1",
        confirmButtonText: "ยืนยัน",
        cancelButtonText: "ยกเลิก",
        reverseButtons: true,
      }).then(async (result) => {
        if (result.isConfirmed) {
          if (new_categoy_name.name) {
            const { token } = User.getCookieData();

            // Update
            const obj = {
              tagcategoryid: new_categoy_name.id,
              tagcategoryname: new_categoy_name.name,
              tagcategorydesc: new_categoy_name.description || null,
            };
            try {
              const data = await User.updateTagCategory(obj, token);
              if (data.code === 200) {
                Swal.fire({
                  icon: "success",
                  title: "Edit Tag Category Success ...",
                  text: `แก้ไข Tag Category สำเร็จ!`,
                }).then((result) => {
                  if (
                    result.isConfirmed ||
                    result.dismiss === Swal.DismissReason.backdrop
                  ) {
                    getTagCategory();
                    setModalEditCategory(!modalEditCategory);
                    getCategoryTag();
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
        }
      });
    }
  };

  const addNewTag = async () => {
    if (new_tag) {
      const obj = {
        tagname: new_tag,
        tagcategoryid: select_cat.TagCategoryID,
      };
      try {
        const data = await User.createTag(obj, token);
        if (data.code === 200) {
          Swal.fire({
            icon: "success",
            title: "Add Tag Success ...",
            text: `เพิ่ม Tag สำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              getTagCategory(select_cat.TagCategoryID);
              getTagData(select_cat);
              setNewTag([]);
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
        console.log("error", error);
      }
    }
  };

  const removeTag = async (items) => {
    Swal.fire({
      title: "คุณต้องการลบ Tag Option?",
      text: `คุณต้องการลบ Tag Option : ${items.TagName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "ลบข้อมูล",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const data = await User.deleteTag(items.TagID, token);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "ลบ Tag Option Success ...",
              text: `ลบ Tag Option ${items.TagName} สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                getTagData(select_cat);
                getTagCategory(select_cat.TagCategoryID);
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
          console.log("error", error);
        }
      }
    });
  };

  const handleEditTag = (items) => {
    setModalEditTag(!modalEditTag);
    setSelectTag(items);
  };

  const handleEditTagName = async () => {
    if (select_tag) {
      try {
        const data = await User.updateTag(select_tag, token);
        if (data.code === 200) {
          Swal.fire({
            icon: "success",
            title: "Edit Tag Success ...",
            text: `แก้ไข Tag สำเร็จ!`,
          }).then((result) => {
            if (
              result.isConfirmed ||
              result.dismiss === Swal.DismissReason.backdrop
            ) {
              setSelectTag([]);
              getTagData(select_tag);
              getTagCategory(select_tag.TagCategoryID);
              setModalEditTag(!modalEditTag);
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
        console.log(error);
      }
    }
  };

  const closeModal = () => setModalEditCategory(false);

  return (
    <>
      <Modal
        title="Edit Tag"
        onClose={closeModal}
        footer={
          <button
            type="button"
            onClick={() => handleCreateOrUpdateTagCategory()}
            className={`w-full sm:w-[315px] h-12 ${
              isEdit
                ? "bg-primary hover:bg-primary-dark"
                : "bg-gray-500 hover:bg-gray-600"
            } text-white font-bold font-poppins rounded-lg transition-colors`}
          >
            Save
          </button>
        }
      >
        <div className="grid gap-4 lg:gap-6 lg:grid-cols-2 items-start">
          <Section title="Tag">
            <Field label="Tag Name">
              <input
                type="text"
                value={new_categoy_name.name ?? ""}
                onChange={(e) => handleNewCategoryTag(e, "name")}
                className={inputCls}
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

          <Section title="Tag Options">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                className={inputCls}
                placeholder="กรอกชื่อ Tag Option"
                value={new_tag ?? ""}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addNewTag()}
                disabled={
                  page_permission?.create || page_permission?.update
                    ? false
                    : true
                }
              />
              {(page_permission?.create || page_permission?.update) && (
                <button
                  type="button"
                  onClick={() => addNewTag()}
                  className="shrink-0 h-[46px] px-5 rounded-lg bg-primary hover:bg-primary-dark font-poppins text-white shadow-sm transition-colors whitespace-nowrap"
                >
                  Add Tag Option
                </button>
              )}
            </div>
            <div className="max-h-[320px] overflow-y-auto">
              {tag_data.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {tag_data.map((items, index) => (
                    <div
                      key={items.TagID ?? index}
                      className="inline-flex items-center gap-1 pl-1 pr-3 h-9 border border-gray-300 rounded-lg shadow-sm font-poppins text-sm"
                    >
                      {page_permission?.delete && (
                        <IoIosClose
                          size={22}
                          onClick={() => removeTag(items)}
                          className="text-primary hover:text-primary-dark cursor-pointer"
                        />
                      )}
                      {page_permission?.update ? (
                        <div
                          onClick={() => handleEditTag(items)}
                          className="cursor-pointer pl-2"
                        >
                          {items.TagName}
                        </div>
                      ) : (
                        <div className="pl-2">{items.TagName}</div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No Tag(s)" className="py-8" />
              )}
            </div>
          </Section>
        </div>
      </Modal>

      {modalEditTag && (
        <Modal
          title="Edit Tag"
          level={2}
          onClose={() => setModalEditTag(false)}
          footer={
            <button
              type="button"
              onClick={() => handleEditTagName()}
              className="w-full sm:w-[260px] h-12 bg-primary hover:bg-primary-dark text-white font-poppins font-semibold rounded-lg transition-colors"
            >
              Save
            </button>
          }
        >
          <div className="max-w-xl mx-auto">
            <Section>
              <Field label="Tag Name">
                <input
                  type="text"
                  value={select_tag.TagName ?? ""}
                  onChange={(e) =>
                    setSelectTag({
                      ...select_tag,
                      TagName: e.target.value,
                    })
                  }
                  className={inputCls}
                />
              </Field>
            </Section>
          </div>
        </Modal>
      )}
    </>
  );
};

export default Edit_tag_category;
