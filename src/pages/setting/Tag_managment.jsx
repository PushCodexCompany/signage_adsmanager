import React, { useState, useEffect } from "react";
import { Header, Navbar } from "../../components";
import { useNavigate } from "react-router-dom";
import { RiDeleteBin5Line, RiEditLine } from "react-icons/ri";
import useCheckPermission from "../../libs/useCheckPermission";
import User from "../../libs/admin";
import Permission from "../../libs/permission";
import Create_Tag_Category from "../../components/Create_Tag_Category";
import Swal from "sweetalert2";
import Edit_tag_category from "../../components/Edit_tag_category";
import EmptyState from "../../components/EmptyState";

const Tag_managment = () => {
  useCheckPermission();

  const [page_permission, setPagePermission] = useState([]);
  const [select_cat, setSelectCat] = useState([]);
  const [category_data, setCategoryData] = useState([]);
  const [tag_data, setTagData] = useState([]);
  const [new_tag, setNewTag] = useState(null);
  const [modalCreateNewCategory, setModalCreateNewCategory] = useState(false);
  const [modalEditCategory, setModalEditCategory] = useState(false);
  const [modalEditTag, setModalEditTag] = useState(false);
  const [select_tag, setSelectTag] = useState([]);
  const navigate = useNavigate();
  const { token } = User.getCookieData();
  const [searchTerm, setSearchTerm] = useState(null);

  // Setup Data
  useEffect(async () => {
    getCategoryTag();
    setPermissionPage();
  }, []);

  const getCategoryTag = async () => {
    const tag_category = await User.getTagCatagory(token);
    if (tag_category.length > 0) {
      tag_category?.sort((a, b) =>
        a.TagCategoryName.localeCompare(b.TagCategoryName)
      );

      setCategoryData(tag_category);
      setSelectCat(tag_category[0]);
      getTagData(tag_category[0]);
    }
  };

  const getTagData = async (tag_category) => {
    const tag = await User.getTag(tag_category.TagCategoryID, token);
    if (tag.length > 0) {
      tag?.sort((a, b) =>
        a.TagName.localeCompare(b.TagName, undefined, { sensitivity: "base" })
      );
    }

    setTagData(tag);
  };

  const setPermissionPage = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    if (!permissions.tagMgt.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/dashboard");
      return;
    }
    setPagePermission(permissions?.tagMgt);
  };

  //Category function

  const handleNewTagCategory = () => {
    setModalCreateNewCategory(!modalCreateNewCategory);
    setSelectCat("new");
  };

  const handleSelectTagCategory = async (items) => {
    setSelectCat(items);
    const tag = await User.getTag(items.TagCategoryID, token);
    if (tag.length > 0) {
      tag?.sort((a, b) =>
        a.TagName.localeCompare(b.TagName, undefined, { sensitivity: "base" })
      );
    }
    setTagData(tag);
  };

  const handleDeleteCategoryTag = async (items) => {
    Swal.fire({
      title: "คุณต้องการลบ Tag?",
      text: `คุณต้องการ Tag : ${items.TagCategoryName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "ลบข้อมูล",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const data = await User.deleteTagCategory(items.TagCategoryID, token);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "Delete Tag Category Success ...",
              text: `ลบ Tag Category ${items.TagCategoryName} สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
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
      }
    });
  };

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header lv1={"Setting"} lv2={"tag_management"} />
        <div className="font-poppins font-semibold text-xl sm:text-2xl mt-6 md:mt-10">
          Tag Management
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-7 gap-4">
          {/* Left Panel */}
          <div className="lg:col-span-2 bg-surface rounded-xl p-3 flex flex-col min-h-[320px] max-h-[420px] lg:max-h-none lg:h-[calc(100vh-280px)]">
            <div className="flex items-center justify-between gap-3">
              <div className="font-poppins font-bold text-xl sm:text-2xl">
                Tag
              </div>
              {page_permission?.create && (
                <button
                  type="button"
                  onClick={() => handleNewTagCategory()}
                  className="h-10 px-4 bg-primary hover:bg-primary-dark text-white font-poppins rounded-lg shadow-sm transition-colors"
                >
                  New Tag +
                </button>
              )}
            </div>

            <div className="mt-3 flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
              {category_data.length > 0 &&
                category_data.map((items) => {
                  const active =
                    items.TagCategoryID === select_cat.TagCategoryID;
                  return (
                    <div
                      key={items.TagCategoryID}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSelectTagCategory(items)
                      }
                      onClick={() => handleSelectTagCategory(items)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg cursor-pointer border transition-colors ${
                        active
                          ? "text-white bg-primary border-primary shadow-sm"
                          : "bg-white border-transparent hover:border-primary/40"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-poppins text-lg truncate">
                          {items.TagCategoryName}
                        </div>
                        <div
                          className={`text-xs truncate ${
                            active ? "text-white/80" : "text-muted"
                          }`}
                        >
                          {items.TagDesc || "No Description"}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {page_permission?.update && (
                          <button
                            type="button"
                            aria-label="Edit category"
                            onClick={() =>
                              setModalEditCategory(!modalEditCategory)
                            }
                          >
                            <RiEditLine
                              size={20}
                              className={
                                active
                                  ? "text-white hover:text-gray-300"
                                  : "text-primary hover:text-primary-dark"
                              }
                            />
                          </button>
                        )}
                        {page_permission?.delete && (
                          <button
                            type="button"
                            aria-label="Delete category"
                            onClick={() => handleDeleteCategoryTag(items)}
                          >
                            <RiDeleteBin5Line
                              size={20}
                              className={
                                active
                                  ? "text-white hover:text-gray-300"
                                  : "text-primary hover:text-primary-dark"
                              }
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
          {/* Left Panel */}

          {/* Right Panel */}
          <div className="lg:col-span-5 bg-[#FAFAFA] rounded-xl p-3 flex flex-col min-h-[320px] lg:h-[calc(100vh-280px)]">
            <div className="font-poppins font-bold text-xl sm:text-2xl">
              Tag Options : {select_cat.TagCategoryName}
            </div>
            <div className="mt-4 flex-1 min-h-0 overflow-y-auto">
              {tag_data.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {tag_data.map((items, index) => (
                    <div
                      key={items.TagID ?? index}
                      className="px-4 h-9 border border-gray-300 rounded-lg bg-white flex items-center shadow-sm font-poppins text-sm"
                    >
                      {items.TagName}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No Tag(s)" className="h-full" />
              )}
            </div>
          </div>
          {/* Right Panel */}
        </div>
      </div>

      {modalCreateNewCategory && (
        <Create_Tag_Category
          setModalCreateNewCategory={setModalCreateNewCategory}
          modalCreateNewCategory={modalCreateNewCategory}
          getCategoryTag={getCategoryTag}
        />
      )}

      {modalEditCategory && (
        <Edit_tag_category
          setModalEditCategory={setModalEditCategory}
          modalEditCategory={modalEditCategory}
          select_cat={select_cat}
          getCategoryTag={getCategoryTag}
          getTagData={getTagData}
        />
      )}
    </>
  );
};

export default Tag_managment;
