import React, { useEffect, useState } from "react";
import User from "../libs/admin";
import Swal from "sweetalert2";
import Select from "react-select";
import Modal, { Field, Section, inputCls } from "./Modal";

const New_Tag = ({
  setOpenModalNewTag,
  openModalNewTag,
  screenTag,
  setScreenTag,
  setIsEdit,
  dump_tag,
  level = 1,
}) => {
  const { token } = User.getCookieData();
  const [tag_cat, setTagCat] = useState([]);
  const [tag, setTag] = useState([]);

  // value zone
  const [category_select, setCategorySelect] = useState(null);
  const [tag_select, setTagSelect] = useState(null);

  useEffect(() => {
    // get Tag Category
    getTagCatagory();
  }, []);

  useEffect(() => {
    // get Tag in Category when Category is Change
    if (category_select) {
      getTag(category_select);
    }
  }, [category_select]);

  const getTagCatagory = async () => {
    const tag_category = await User.getTagCatagory(token);
    setTagCat(tag_category);
  };

  const handleSetCategory = (value) => {
    setCategorySelect(value);
    setTagSelect("0");
  };

  const getTag = async (id) => {
    const tag = await User.getTag(id, token);
    const options = tag.map((item) => ({
      value: item.TagID,
      label: item.TagName,
      TagCategoryID: item.TagCategoryID,
    }));
    setTag(options);
  };

  const handleChange = (selectedOption) => {
    setTagSelect(selectedOption);
  };

  const arraysEqualInAnyOrder = (arr1, arr2) => {
    // First, check if the arrays are the same length
    if (arr1.length !== arr2.length) return false;

    // Loop through each object in arr1
    for (let i = 0; i < arr1.length; i++) {
      const found = arr2.some(
        (item) =>
          item.TagID === arr1[i].TagID && item.TagName === arr1[i].TagName
      );

      // If no match found for arr1[i], return false
      if (!found) {
        return false;
      }
    }

    // If all objects match, return true
    return true;
  };

  const handleSaveTag = () => {
    if (tag_select !== undefined && tag_select !== null && tag_select !== "0") {
      // const tag_value = tag.find((items) => items.value === tag_select.value);
      const tag_value = tag_select.map((selectedItem) => {
        return tag.find((item) => item.value === selectedItem.value);
      });

      const new_tag = [...screenTag];

      tag_value.forEach((tag) => {
        const isDuplicate = screenTag.some((item) => item.TagID === tag.value);

        if (!isDuplicate) {
          const transformedTags = {
            TagID: tag.value,
            TagName: tag.label,
            TagCategoryID: tag.TagCategoryID,
          };

          new_tag.push(transformedTags);
        } else {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: "มี Tag นี้อยู่แล้ว",
          });
        }
      });
      const result = arraysEqualInAnyOrder(new_tag, dump_tag);

      if (!result) {
        setIsEdit(true);
      } else {
        setIsEdit(false);
      }

      setScreenTag(new_tag);

      // Close the modal after processing all tags
      setOpenModalNewTag(!openModalNewTag);
    } else {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณาเลือก Tag",
      });
    }
  };

  const closeModal = () => setOpenModalNewTag(false);

  return (
    <Modal
      level={level}
      title="Tag"
      onClose={closeModal}
      footer={
        <button
          type="button"
          onClick={() => handleSaveTag()}
          className="w-full sm:w-[260px] h-12 bg-primary hover:bg-primary-dark rounded-lg text-white font-poppins font-semibold transition-colors"
        >
          Save
        </button>
      }
    >
      <div className="max-w-xl mx-auto">
        <Section>
          <Field label="Tag Category">
            <select
              name="tag_category"
              id="tag_category"
              onChange={(e) => {
                handleSetCategory(e.target.value);
              }}
              value={category_select ?? ""}
              className={inputCls}
            >
              <option value="" disabled hidden>
                Please Select Tag Category
              </option>
              {tag_cat.length > 0 &&
                tag_cat.map((items) => (
                  <option key={items.TagCategoryID} value={items.TagCategoryID}>
                    {items.TagCategoryName}
                  </option>
                ))}
            </select>
          </Field>
          {tag.length > 0 && (
            <Field label="Tag">
              <Select
                name="tag"
                id="tag"
                value={tag_select}
                onChange={handleChange}
                options={tag}
                placeholder="Please Select Tag"
                className="font-poppins"
                menuPortalTarget={document.body}
                styles={{ menuPortal: (base) => ({ ...base, zIndex: 2000 }) }}
                isMulti
              />
            </Field>
          )}
        </Section>
      </div>
    </Modal>
  );
};

export default New_Tag;
