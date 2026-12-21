import React, { useState, useEffect } from "react";
import { Header, Navbar } from "../../../components";
import { Field, Section, inputCls } from "../../../components/Modal";
import { useLocation, useNavigate } from "react-router-dom";
import useCheckPermission from "../../../libs/useCheckPermission";
import User from "../../../libs/admin";
import Swal from "sweetalert2";
import "../../css/create_mediarule.css";

const Create_Media_Rule = () => {
  useCheckPermission();
  const [searchTerm, setSearchTerm] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const { token } = User.getCookieData();

  const [media_rule_id, setMediaRuleId] = useState(null);
  const [media_rule_name, setMediaRuleName] = useState(null);
  const [media_rule_height, setMediaRuleHeight] = useState(null);
  const [media_rule_width, setMediaRuleWidth] = useState(null);
  const [media_rule_adsCapacity, setMediaRuleAdsCapacity] = useState(null);

  const [media_rule_image, setMediaRuleImage] = useState(
    location.state.data ? null : true
  );
  const [media_rule_video, setMediaRuleVideo] = useState(
    location.state.data ? null : true
  );

  const [fact_image, setFactImage] = useState(false);
  const [fact_video, setFactVideo] = useState(false);

  const [toggle_disable, setToggleDisable] = useState(true);
  const [isView, setIsView] = useState(false);
  const [maNotification, setMaNotification] = useState();

  const [isEdit, setIsEdit] = useState(false);
  const [file_type, setFileType] = useState([]);


  useEffect(() => {
    if (location.state.data) {
      fetchData();
    }

    if (location.state.isView) {
      setIsView(location.state.isView);
    }

    getConfiguration();
  }, []);

  const fetchData = () => {
    //fetch data

    const {
      MediaRuleID,
      MediaRuleName,
      Height,
      Width,
      AdsCapacity,
      ActiveResolution,
      ImageContentTypeID,
      VideoContentTypeID,
    } = location.state.data;

    setMediaRuleId(MediaRuleID);
    setMediaRuleName(MediaRuleName);
    setMediaRuleHeight(Height);
    setMediaRuleWidth(Width);
    setMediaRuleAdsCapacity(AdsCapacity);
    setToggleDisable(ActiveResolution);

    if (ImageContentTypeID !== 0) {
      setMediaRuleImage(true);
      setFactImage(true);
    }

    if (VideoContentTypeID !== 0) {
      setMediaRuleVideo(true);
      setFactVideo(true);
    }
  };

  const RatioDisplay = ({ width, height }) => {
    const max_size = Math.max(width, height);
    const new_w = (width / max_size) * 100;
    const new_h = (height / max_size) * 100;

    return (
      <div className="w-full max-w-[550px] aspect-square bg-gray-200 rounded-lg flex justify-center items-center">
        <div
          className="bg-black"
          style={{ width: `${new_w}%`, height: `${new_h}%` }}
        />
      </div>
    );
  };

  const getConfiguration = async () => {
    const {
      configuration: { brandconfig },
    } = await User.getConfiguration(token);
    const initialValues = brandconfig.reduce((acc, item) => {
      acc[item.ParameterKey] = item.ParameterValue;
      return acc;
    }, {});

    setMaNotification(initialValues.CONTENTPERSLOT_SEC);

    const {
      configuration: { contenttype },
    } = await User.getConfiguration(token);

    const output = contenttype
      .filter((item) => item.ContentTypeSub) // Only include items that have a ContentTypeSub
      .map((item) => ({
        id: item.ContentTypeID,
        name: item.ContentTypeName,
        type: item.ContentTypeSub.map(
          (sub) => `*${sub.ContentTypeSubName}`
        ).join(", "),
      }));
    setFileType(output);
  };

  const handleSaveNewOrEditMediaRules = async (type) => {
    try {
      if (type === "create") {
        let media_img;
        let media_video;

        if (media_rule_image) {
          const imageObject = file_type.find((item) => item.name === "Image");
          const imageId = imageObject ? imageObject.id : "";
          media_img = imageId;
        }

        if (media_rule_video) {
          const videoObject = file_type.find((item) => item.name === "Video");
          const videoId = videoObject ? videoObject.id : "";
          media_video = videoId;
        }

        const obj = {
          mediarulename: media_rule_name,
          adscapacity: media_rule_adsCapacity,
          width: media_rule_width,
          height: media_rule_height,
          activeresolution: toggle_disable,
          imagecontenttypeid: media_img || null,
          videocontenttypeid: media_video || null,
        };

        if (!media_img && !media_video) {
          Swal.fire({
            icon: "error",
            title: "Create Media Rule Failed ...",
            text: "กรุณาเลือก Media Type อย่างน้อย 1 อย่าง!",
          });
          return;
        }

        if (
          media_rule_width === 0 ||
          media_rule_height === 0 ||
          media_rule_width === null ||
          media_rule_height === null
        ) {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: "width หรือ height ต้องมีค่ามากกว่า 0",
          });
        } else {
          const data = await User.createMediaRule(obj, token, toggle_disable);
          if (data.code === 200) {
            Swal.fire({
              icon: "success",
              title: "Add Media Rule Success ...",
              text: `เพิ่ม Media Rule สำเร็จ!`,
            }).then((result) => {
              if (
                result.isConfirmed ||
                result.dismiss === Swal.DismissReason.backdrop
              ) {
                navigate("/setting/media_rule/");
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
        let media_img;
        let media_video;

        if (media_rule_image) {
          const imageObject = file_type.find((item) => item.name === "Image");
          const imageId = imageObject ? imageObject.id : "";
          media_img = imageId;
        }

        if (media_rule_video) {
          const videoObject = file_type.find((item) => item.name === "Video");
          const videoId = videoObject ? videoObject.id : "";
          media_video = videoId;
        }

        const obj = {
          mediaruleid: media_rule_id,
          mediarulename: media_rule_name,
          adscapacity: media_rule_adsCapacity,
          width: media_rule_width,
          height: media_rule_height,
          activeresolution: toggle_disable,
          imagecontenttypeid: media_img || null,
          videocontenttypeid: media_video || null,
        };

        if (!media_img && !media_video) {
          Swal.fire({
            icon: "error",
            title: "Create Media Rule Failed ...",
            text: "กรุณาเลือก Media Type อย่างน้อย 1 อย่าง!",
          });
          return;
        }

        Swal.fire({
          text: `คุณยืนยันการแก้ไข Media Rule : ${media_rule_name} `,
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#219ad1",
          confirmButtonText: "ยืนยัน",
          cancelButtonText: "ยกเลิก",
          reverseButtons: true,
        }).then(async (result) => {
          if (result.isConfirmed) {
            if (
              media_rule_width === 0 ||
              media_rule_height === 0 ||
              media_rule_width === null ||
              media_rule_height === null
            ) {
              Swal.fire({
                icon: "error",
                title: "เกิดข้อผิดพลาด!",
                text: "width หรือ height ต้องมีค่ามากกว่า 0",
              });
            } else {
              const data = await User.updateMediaRule(
                obj,
                token,
                toggle_disable
              );
              if (data.code === 200) {
                Swal.fire({
                  icon: "success",
                  title: "Edit Media Rule Success ...",
                  text: `แก้ไข Media Rule สำเร็จ!`,
                }).then((result) => {
                  if (
                    result.isConfirmed ||
                    result.dismiss === Swal.DismissReason.backdrop
                  ) {
                    navigate("/setting/media_rule");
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
          }
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleCheckboxChange = (isImage, checked) => {
    if (isImage) {
      setMediaRuleImage(checked);
      if (fact_image !== checked) {
        setIsEdit(true);
      } else {
        setIsEdit(fact_video !== media_rule_video); // Consider the video rule
      }
    } else {
      setMediaRuleVideo(checked);
      if (fact_video !== checked) {
        setIsEdit(true);
      } else {
        setIsEdit(fact_image !== media_rule_image); // Consider the image rule
      }
    }
  };

  const markEdit = (changed) => setIsEdit(changed);

  const dimInput = (label, value, setter, stateKey) => (
    <Field label={label}>
      <input
        className={`${inputCls} ${toggle_disable ? "" : "text-gray-500"}`}
        type="number"
        min={0}
        value={value ?? ""}
        onChange={(e) => {
          const newValue = e.target.value;
          if (newValue.length > 1 && newValue.startsWith(0)) return;
          if (!isView) {
            markEdit(location.state?.data?.[stateKey] !== parseInt(newValue));
          }
          setter(newValue);
        }}
        disabled={isView || !toggle_disable}
      />
    </Field>
  );

  const total = media_rule_adsCapacity * maNotification;

  const typeOption = (label, checked, isImage) => (
    <label
      className={`flex items-center gap-3 rounded-xl border p-4 ${
        checked ? "border-primary bg-primary/5" : "border-line"
      } ${isView ? "" : "cursor-pointer"}`}
    >
      <input
        type="checkbox"
        className="custom-checkbox shrink-0"
        disabled={isView}
        checked={!!checked}
        onChange={(e) => handleCheckboxChange(isImage, e.target.checked)}
      />
      <div className="min-w-0">
        <div className="font-poppins text-lg">{label}</div>
        <div className="font-poppins text-xs text-muted break-words">{`(${
          file_type.find((item) => item.name === label)?.type ?? ""
        })`}</div>
      </div>
    </label>
  );

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header
          lv1={"Setting"}
          lv2={"media_rule"}
          lv2Url={"/setting/media_rule"}
          lv3={"Create/Edit Media Rule"}
        />
        <div className="mt-6 md:mt-10 mb-5 font-semibold text-xl sm:text-2xl font-poppins">
          {location.state.isView
            ? "View Screen Media Rule"
            : location.state.data
            ? "Edit Screen Media Rule"
            : "New Screen Media Rule"}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
          <Section title="Screen Ratio Preview">
            <Field label="Media Rule Name">
              <input
                className={inputCls}
                onChange={(e) => {
                  markEdit(location.state?.data?.MediaRuleName !== e.target.value);
                  setMediaRuleName(e.target.value);
                }}
                value={media_rule_name ?? ""}
                disabled={isView}
              />
            </Field>
            <div className="flex justify-center">
              {media_rule_width > 0 && media_rule_height > 0 ? (
                <RatioDisplay
                  width={media_rule_width}
                  height={media_rule_height}
                />
              ) : (
                <div className="w-full max-w-[550px] aspect-square bg-gray-200 rounded-lg" />
              )}
            </div>
          </Section>

          <div className="space-y-4 lg:space-y-6">
            <Section title="Resolution">
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 sm:items-end">
                {dimInput("Width (px)", media_rule_width, setMediaRuleWidth, "Width")}
                <div className="hidden sm:flex h-11 items-center font-bold font-poppins">
                  X
                </div>
                {dimInput("Height (px)", media_rule_height, setMediaRuleHeight, "Height")}
              </div>
              <div className="text-center text-sm font-poppins text-muted">
                Maximum Image Size of Requests must be over than 300 X 300
              </div>
            </Section>

            <Section title="Ads capacity">
              <Field label="Ads Capacity (Slots per Loops)">
                <input
                  className={inputCls}
                  onChange={(e) => {
                    markEdit(location.state?.data?.AdsCapacity !== e.target.value);
                    setMediaRuleAdsCapacity(e.target.value);
                  }}
                  value={media_rule_adsCapacity ?? ""}
                  disabled={isView}
                />
              </Field>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 font-poppins text-sm text-ink-soft">
                <div>1 Slot = {maNotification} Second</div>
                <div>
                  Total Time = {total > 60 ? (total / 60).toFixed(2) : total}{" "}
                  {total > 60 ? "Minute" : "Second"}
                </div>
              </div>
            </Section>

            <Section title="Media Type">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {typeOption("Image", media_rule_image, true)}
                {typeOption("Video", media_rule_video, false)}
              </div>
              <div className="text-center font-poppins text-xs text-muted">
                Choose the appropriate media type for your needs.
              </div>
            </Section>

            {!isView && (
              <div className="flex justify-center">
                {media_rule_id ? (
                  <button
                    onClick={() => handleSaveNewOrEditMediaRules("edit")}
                    className={`${
                      isEdit
                        ? "bg-primary hover:bg-primary-dark"
                        : "bg-gray-500"
                    } w-full sm:w-[350px] rounded-lg h-14 text-white font-bold font-poppins transition-colors`}
                    disabled={!isEdit}
                  >
                    Save Change
                  </button>
                ) : (
                  <button
                    onClick={() => handleSaveNewOrEditMediaRules("create")}
                    className="bg-primary hover:bg-primary-dark w-full sm:w-[350px] rounded-lg h-14 text-white font-bold font-poppins transition-colors"
                  >
                    Create
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Create_Media_Rule;
