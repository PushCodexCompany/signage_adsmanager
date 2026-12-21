import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { Header, Navbar } from "../components";
import empty_img from "../assets/img/empty_location.png";
import location_img from "../assets/img/location.png";
import { IoIosClose, IoIosArrowDown } from "react-icons/io";
import User from "../libs/admin";
import New_Tag from "../components/New_Tag";
import { Field, Section } from "../components/Modal";
import Swal from "sweetalert2";
import moment from "moment";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";

const New_screen = () => {
  const { id } = useParams();
  const location = useLocation();
  const { token } = User.getCookieData();
  const navigate = useNavigate();

  const fileInputRef = useRef(null);

  const [screenId, setScreenId] = useState();
  const [screenName, setScreenName] = useState();
  const [mediaRule, setMediaRule] = useState();
  const [screenTag, setScreenTag] = useState([]);
  const [dump_tag, setDumpTag] = useState([]);
  const [locationImg, setLocationImg] = useState();
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview_img, setPreviewImg] = useState(null);
  const [latLong, setLatLong] = useState([]);
  const [screenLocationName, setScreenLocationName] = useState();
  const [screenCityName, setScreenCityName] = useState();
  const [screenDescription, setScreenDescription] = useState();
  const [screenResolution, setScreenResolution] = useState();
  const [screenPhysical, setScreenPhysical] = useState();
  const [orientation, setOrientation] = useState();
  const [inDoorOutdoot, setIndoorOutDoor] = useState();
  const [openTime, setOpenTime] = useState(null);
  const [closeTime, setCloseTime] = useState(null);
  const [IsMaintenanceSwitchOn, setIsMaintenanceSwitchOn] = useState(false);
  const [notificationDelay, setNotificationDelay] = useState();

  const [resolutionData, setResulotionData] = useState(null);
  const [adsCapacityData, setAdsCapacityData] = useState(null);
  const [imgTypeData, setImgTypeData] = useState(null);
  const [videoTypeData, setVideoTypeData] = useState(null);

  const [media_rules_dd, setMediaRulesDD] = useState([]);
  const [screen_resolution_dd, setScreenResolutionDD] = useState([]);
  const [screen_physical_size_dd, setScreenPhysicalSize] = useState([]);
  const [city_data, setCityData] = useState([]);

  const [screenInUse, setScreenInUse] = useState(false);
  const [maNotification, setMaNotification] = useState();
  const [searchTerm, setSearchTerm] = useState(null);

  // New Tag

  const [openModalNewTag, setOpenModalNewTag] = useState(false);

  const [disableCreateButton, setDisableCreateButton] = useState(false);

  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    if (id !== "new") {
      fetchScreen();
    }
    getCity();
    getMediaRules();
    getScreenOption();
    getConfigurationData();
  }, [id]);

  const fetchScreen = async () => {
    const {
      ScreenID,
      ScreenName,
      ScreenRule,
      ScreenTag,
      ScreenPhoto,
      ScreenLocation,
      ScreenCity,
      ScreenCoords,
      ScreenDesc,
      ScreenResolutionID,
      ScreenPhySizeID,
      ScreenOrientation,
      ScreenPlacement,
      ScreenOpenTime,
      ScreenCloseTime,
      MANotifyDelay,
      ScreenRuleInUse,
    } = location.state.screen;

    setScreenId(ScreenID);
    setScreenName(ScreenName);
    setMediaRule(ScreenRule[0]?.MediaRuleID);
    setResolutionAdsCapacity(ScreenRule[0]?.MediaRuleID);
    const media_rules = await User.getMediaRules(token);
    const data = media_rules.find(
      (items) => items.MediaRuleID === parseInt(ScreenRule[0]?.MediaRuleID)
    );
    if (data?.ImageContentTypeID === 1) {
      setImgTypeData(true);
    } else {
      setImgTypeData(false);
    }

    if (data?.VideoContentTypeID === 1) {
      setVideoTypeData(true);
    } else {
      setVideoTypeData(false);
    }

    setScreenTag(ScreenTag);
    setDumpTag(location?.state?.tag);
    setPreviewImg(ScreenPhoto);
    // setSelectedImage(ScreenPhoto);
    setLatLong({
      lat:
        ScreenCoords.split(",")[0] !== "undefined"
          ? ScreenCoords.split(",")[0]
          : "",
      long:
        ScreenCoords.split(",")[1] !== "undefined"
          ? ScreenCoords.split(",")[1]
          : "",
    });

    setScreenCityName(ScreenCity);
    setScreenLocationName(ScreenLocation);

    // Location บน google map
    setLocationImg(ScreenPhoto);
    setScreenDescription(ScreenDesc);
    setScreenResolution(ScreenResolutionID);
    setScreenPhysical(ScreenPhySizeID);
    setOrientation(ScreenOrientation);
    setIndoorOutDoor(ScreenPlacement);
    setOpenTime(ScreenOpenTime);
    setCloseTime(ScreenCloseTime);

    if (MANotifyDelay) {
      setIsMaintenanceSwitchOn(true);
    } else {
      setIsMaintenanceSwitchOn(false);
    }
    setNotificationDelay(MANotifyDelay);
    setScreenInUse(ScreenRuleInUse);
  };

  const getCity = async () => {
    const data = await User.getConfiguration(token);
    setCityData(data?.configuration?.cities);
  };

  const getMediaRules = async () => {
    const media_rules = await User.getMediaRules(token);
    setMediaRulesDD(media_rules);
  };

  const getScreenOption = async () => {
    const screen_option = await User.getScreensOptions(token);
    setScreenResolutionDD(screen_option?.screenresolution);
    setScreenPhysicalSize(screen_option?.screenphysicalsize);
  };

  const getConfigurationData = async () => {
    const {
      configuration: { brandconfig },
    } = await User.getConfiguration(token);

    const initialValues = brandconfig.reduce((acc, item) => {
      acc[item.ParameterKey] = item.ParameterValue;
      return acc;
    }, {});

    setMaNotification(initialValues.NOTIDELAY_SEC);

    // const { MANotifyDelay } = location.state.screen;

    // if (!MANotifyDelay) {
    //   setNotificationDelay(initialValues.NOTIDELAY_SEC);
    // }

    if (location.state && location.state?.screen) {
      const { MANotifyDelay } = location.state?.screen;

      if (!MANotifyDelay) {
        setNotificationDelay(initialValues.NOTIDELAY_SEC);
      }
    } else {
      // Handle the case where location.state or location.state.screen is undefined
      setNotificationDelay(initialValues.NOTIDELAY_SEC);
    }
  };

  const setResolutionAdsCapacity = async (id) => {
    const media_rules = await User.getMediaRules(token);
    const data = media_rules.find(
      (items) => items.MediaRuleID === parseInt(id)
    );

    setResulotionData(
      `W: ${parseInt(data.Width).toString()} x H: ${parseInt(
        data.Height
      ).toString()}`
    );
    setAdsCapacityData(data.AdsCapacity);
  };

  const handleImageChange = () => {
    // Trigger file input click
    fileInputRef.current.click();
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    setSelectedImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImg(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleMaintenanceSwitch = () => {
    setIsMaintenanceSwitchOn(!IsMaintenanceSwitchOn);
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

  const handleDeleteTagInSelectTag = (id) => {
    const tag = screenTag.filter((tag) => tag.TagID !== id);
    const result = arraysEqualInAnyOrder(tag, dump_tag);

    if (!result) {
      setIsEdit(true);
    } else {
      setIsEdit(false);
    }

    setScreenTag(tag);
  };

  const handleCreateScreen = async () => {
    if (IsMaintenanceSwitchOn) {
      if (notificationDelay >= maNotification) {
        const obj = {
          screenname: screenName.trim(),
          mediaruleid: mediaRule || "",
          tagids: screenTag.map((item) => String(item.TagID)),
          screencoords: `${latLong.lat},${latLong.long}`,
          screenlocation: screenLocationName || "",
          screencity: screenCityName || "",
          screendesc: screenDescription || "",
          screenresolutionid: screenResolution || "",
          screenphysizeid: screenPhysical || "",
          screenorientation: orientation || "",
          screenplacement: inDoorOutdoot || "",
          screenopentime: openTime || "",
          screenclosetime: closeTime || "",
          manotifydelay: notificationDelay || "",
        };
        if (obj?.screenname) {
          if (mediaRule) {
            try {
              const data = await User.createNewScreen(obj, token);
              setDisableCreateButton(true);
              if (data.code === 200) {
                if (selectedImage) {
                  const form = new FormData();
                  form.append("target", "screenphoto");
                  form.append("screenid", data?.screenid);
                  form.append("logo", selectedImage);
                  const data_img = await User.saveImgAccountScreens(
                    form,
                    token
                  );
                  if (data_img.code === 200) {
                    Swal.fire({
                      icon: "success",
                      title: "สร้าง Screen สำเร็จ!",
                      text: `สร้าง Screen สำเร็จ!`,
                    }).then((result) => {
                      if (
                        result.isConfirmed ||
                        result.dismiss === Swal.DismissReason.backdrop
                      ) {
                        navigate(`/screen`);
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
                    title: "สร้าง Screen สำเร็จ!",
                    text: `สร้าง Screen สำเร็จ!`,
                  }).then((result) => {
                    if (
                      result.isConfirmed ||
                      result.dismiss === Swal.DismissReason.backdrop
                    ) {
                      navigate(`/screen`);
                    }
                  });
                }
              } else {
                setDisableCreateButton(false);
                Swal.fire({
                  icon: "error",
                  title: "เกิดข้อผิดพลาด!",
                  text: data.message,
                });
              }
            } catch (error) {
              console.log("error", error);
            }
          } else {
            Swal.fire({
              icon: "error",
              title: "เกิดข้อผิดพลาด!",
              text: "กรุณาเลือก Media Rule",
            });
          }
        } else {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: "กรุณากรอกชื่อ Screen Name",
          });
        }
      } else {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด!",
          text: "จำนวน Notification Delay (sec) ผิดพลาด ...",
        });
      }
    } else {
      const obj = {
        screenname: screenName.trim(),
        mediaruleid: mediaRule || "",
        tagids: screenTag.map((item) => String(item.TagID)),
        screencoords: `${latLong.lat},${latLong.long}`,
        screenlocation: screenLocationName || "",
        screencity: screenCityName || "",
        screendesc: screenDescription || "",
        screenresolutionid: screenResolution || "",
        screenphysizeid: screenPhysical || "",
        screenorientation: orientation || "",
        screenplacement: inDoorOutdoot || "",
        screenopentime: openTime || "",
        screenclosetime: closeTime || "",
        manotifydelay: null,
      };
      if (obj.screenname) {
        if (mediaRule) {
          try {
            setDisableCreateButton(true);
            const data = await User.createNewScreen(obj, token);
            if (data.code === 200) {
              if (selectedImage) {
                const form = new FormData();
                form.append("target", "screenphoto");
                form.append("screenid", data.screenid);
                form.append("logo", selectedImage);
                const data_img = await User.saveImgAccountScreens(form, token);
                if (data_img.code === 200) {
                  Swal.fire({
                    icon: "success",
                    title: "สร้าง Screen สำเร็จ!",
                    text: `สร้าง Screen สำเร็จ!`,
                  }).then((result) => {
                    if (
                      result.isConfirmed ||
                      result.dismiss === Swal.DismissReason.backdrop
                    ) {
                      navigate(`/screen`);
                    }
                  });
                } else {
                  setDisableCreateButton(false);
                  Swal.fire({
                    icon: "error",
                    title: "เกิดข้อผิดพลาด!",
                    text: data_img.message,
                  });
                }
              } else {
                Swal.fire({
                  icon: "success",
                  title: "สร้าง Screen สำเร็จ!",
                  text: `สร้าง Screen สำเร็จ!`,
                }).then((result) => {
                  if (
                    result.isConfirmed ||
                    result.dismiss === Swal.DismissReason.backdrop
                  ) {
                    navigate(`/screen`);
                  }
                });
              }
            } else {
              setDisableCreateButton(false);
              Swal.fire({
                icon: "error",
                title: "เกิดข้อผิดพลาด!",
                text: data.message,
              });
            }
          } catch (error) {
            console.log("error", error);
          }
        } else {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด!",
            text: "กรุณาเลือก Media Rule",
          });
        }
      } else {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด!",
          text: "กรุณากรอกชื่อ Screen Name",
        });
      }
    }
  };

  const handleEditScreen = async () => {
    Swal.fire({
      text: `คุณยืนยันการแก้ไข Screen : ${location.state?.screen?.ScreenName} `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#219ad1",
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        if (IsMaintenanceSwitchOn) {
          if (notificationDelay >= maNotification) {
            const obj = {
              screenid: screenId,
              screenname: screenName,
              mediaruleid: mediaRule || "",
              tagids: screenTag.map((item) => String(item.TagID)),
              screencoords: `${latLong.lat},${latLong.long}`,
              screenlocation: screenLocationName || "",
              screencity: parseInt(screenCityName) || "",
              screendesc: screenDescription || "",
              screenresolutionid: screenResolution || "",
              screenphysizeid: screenPhysical || "",
              screenorientation: orientation || "",
              screenplacement: inDoorOutdoot || "",
              screenopentime: openTime || "",
              screenclosetime: closeTime || "",
              manotifydelay: notificationDelay || "",
            };
            if (selectedImage) {
              const form = new FormData();
              form.append("target", "screenphoto");
              form.append("screenid", screenId);
              form.append("logo", selectedImage);
              const data_img = await User.saveImgUserAccount(form, token);
              if (data_img.code !== 200) {
                Swal.fire({
                  icon: "error",
                  title: "เกิดข้อผิดพลาด!",
                  text: data_img.message,
                });
              }
            }

            if (obj.screenname) {
              try {
                const data = await User.editScreen(obj, token);
                if (data.code === 200) {
                  Swal.fire({
                    icon: "success",
                    title: "แก้ไข Screen สำเร็จ!",
                    text: `แก้ไข Screen สำเร็จ!`,
                  }).then((result) => {
                    if (
                      result.isConfirmed ||
                      result.dismiss === Swal.DismissReason.backdrop
                    ) {
                      navigate(`/screen`);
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
            } else {
              Swal.fire({
                icon: "error",
                title: "เกิดข้อผิดพลาด!",
                text: "กรุณากรอกชื่อ Screen Name",
              });
            }
          } else {
            Swal.fire({
              icon: "error",
              title: "เกิดข้อผิดพลาด!",
              text: "จำนวน Notification Delay (sec) ผิดพลาด ...",
            });
          }
        } else {
          const obj = {
            screenid: screenId,
            screenname: screenName,
            mediaruleid: mediaRule || "",
            tagids: screenTag.map((item) => String(item.TagID)),
            screencoords: `${latLong.lat},${latLong.long}`,
            screenlocation: screenLocationName || "",
            screencity: parseInt(screenCityName) || "",
            screendesc: screenDescription || "",
            screenresolutionid: screenResolution || "",
            screenphysizeid: screenPhysical || "",
            screenorientation: orientation || "",
            screenplacement: inDoorOutdoot || "",
            screenopentime: openTime || "",
            screenclosetime: closeTime || "",
            manotifydelay: null,
          };
          if (selectedImage) {
            const form = new FormData();
            form.append("target", "screenphoto");
            form.append("screenid", screenId);
            form.append("logo", selectedImage);
            const data_img = await User.saveImgUserAccount(form, token);
            if (data_img.code !== 200) {
              Swal.fire({
                icon: "error",
                title: "เกิดข้อผิดพลาด!",
                text: data_img.message,
              });
            }
          }

          if (obj.screenname) {
            try {
              const data = await User.editScreen(obj, token);
              if (data.code === 200) {
                Swal.fire({
                  icon: "success",
                  title: "แก้ไข Screen สำเร็จ!",
                  text: `แก้ไข Screen สำเร็จ!`,
                }).then((result) => {
                  if (
                    result.isConfirmed ||
                    result.dismiss === Swal.DismissReason.backdrop
                  ) {
                    navigate(`/screen`);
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
          } else {
            Swal.fire({
              icon: "error",
              title: "เกิดข้อผิดพลาด!",
              text: "กรุณากรอกชื่อ Screen Name",
            });
          }
        }
      }
    });
  };

  const handleSetOpenTime = (time) => {
    if (time.format("HH:mm:ss") !== location.state?.screen?.ScreenOpenTime) {
      setIsEdit(true);
    } else {
      setIsEdit(false);
    }
    setOpenTime(time.format("HH:mm:ss"));
  };

  const handleSetCloseTime = (time) => {
    if (time.format("HH:mm:ss") !== location.state?.screen?.ScreenCloseTime) {
      setIsEdit(true);
    } else {
      setIsEdit(false);
    }
    setCloseTime(time.format("HH:mm:ss"));
  };

  const handleClearTime = () => {
    setOpenTime();
    setCloseTime();
  };

  const setMediaRuleDetail = (e) => {
    const id = e.target.value;
    const data = media_rules_dd.find(
      (items) => items.MediaRuleID === parseInt(id)
    );
    setResulotionData(
      `W: ${parseInt(data?.Width).toString()} x H: ${parseInt(
        data?.Height
      ).toString()}`
    );

    if (data?.ImageContentTypeID === 1) {
      setImgTypeData(true);
    } else {
      setImgTypeData(false);
    }

    if (data?.VideoContentTypeID === 1) {
      setVideoTypeData(true);
    } else {
      setVideoTypeData(false);
    }

    setAdsCapacityData(data?.AdsCapacity);
    setMediaRule(id);
  };

  const ctl =
    "w-full h-11 rounded-lg px-3 font-poppins text-ink border border-gray-300 bg-white shadow-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition disabled:bg-surface disabled:text-muted disabled:cursor-not-allowed";

  const InfoTile = ({ label, children }) => (
    <div className="border border-line rounded-lg px-3 py-2 text-center">
      <div className="font-poppins text-sm font-bold text-ink">{label}</div>
      <div className="font-poppins text-sm text-muted">{children}</div>
    </div>
  );

  const latLongInput = (key, label) => (
    <Field label={label}>
      <input
        value={latLong[key] ?? ""}
        onChange={(e) => {
          const value = e.target.value;
          const regex = /^[0-9.-]*$/; // Only numbers, hyphen, and period allowed
          if (regex.test(value)) {
            setLatLong({ ...latLong, [key]: value });
          } else {
            Swal.fire({
              icon: "error",
              title: "เกิดข้อผิดพลาด!",
              text: "กรุณากรอกเฉพาะตัวเลข หรือ . , - เท่านั้น",
            });
          }
        }}
        type="text"
        className={ctl}
      />
    </Field>
  );

  const ChevronSelect = ({ children, ...props }) => (
    <div className="relative">
      <select {...props} className={`${ctl} appearance-none pr-9 cursor-pointer`}>
        {children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
        <IoIosArrowDown size={16} className="text-primary" />
      </div>
    </div>
  );

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header
          lv1={"Screens"}
          lv1Url={"/screen"}
          lv2={"Create/Edit Screens"}
        />
        <div className="mt-6 md:mt-10 mb-5 font-poppins font-semibold text-xl sm:text-2xl">
          {id !== "new" ? "Edit Screens" : "Create New Screens"}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
          {/* ---------- Left : screen info ---------- */}
          <Section title="Screen Information">
            <Field label="Screen Name">
              <input
                className={`${ctl} font-bold`}
                value={screenName ?? ""}
                onChange={(e) => {
                  if (location.state?.screen?.ScreenName !== e.target.value) {
                    setIsEdit(true);
                  } else {
                    setIsEdit(false);
                  }
                  setScreenName(e.target.value);
                }}
              />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <InfoTile label="Resolution">
                {resolutionData ? resolutionData : "-"}
              </InfoTile>
              <InfoTile label="Ads Capacity">
                {adsCapacityData ? `${adsCapacityData} Slot Per Day` : "-"}
              </InfoTile>
              <InfoTile label="Media Type">
                {imgTypeData && videoTypeData
                  ? "Image, Video"
                  : imgTypeData
                  ? "Image"
                  : videoTypeData
                  ? "Video"
                  : "-"}
              </InfoTile>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOpenModalNewTag(!openModalNewTag)}
                className="h-10 px-5 rounded-lg font-poppins bg-primary hover:bg-primary-dark text-white transition-colors"
              >
                New Tag+
              </button>
              {screenTag.map((item, index) => (
                <div
                  key={index}
                  className="inline-flex items-center gap-1 pl-1 pr-3 h-10 rounded-lg border border-gray-300 font-poppins text-sm"
                >
                  <IoIosClose
                    size={22}
                    onClick={() => handleDeleteTagInSelectTag(item.TagID)}
                    className="text-primary hover:text-primary-dark cursor-pointer"
                  />
                  {item.TagName}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-center items-center aspect-square w-full border border-gray-300 rounded-lg overflow-hidden bg-surface/50">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    ref={fileInputRef}
                    style={{ display: "none" }}
                  />
                  {preview_img ? (
                    <img
                      src={preview_img}
                      alt="Screen"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={empty_img}
                      alt=""
                      className="w-3/5 object-contain"
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleImageChange()}
                  className="mt-3 w-full h-11 bg-primary hover:bg-primary-dark text-white font-bold font-poppins rounded-lg transition-colors"
                >
                  Upload Image
                </button>
              </div>
              <div>
                <div className="flex justify-center items-center aspect-square w-full border border-gray-300 rounded-lg bg-surface/50">
                  <img
                    src={location_img}
                    className="object-contain w-1/3"
                    alt="Location"
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {latLongInput("lat", "Lat")}
                  {latLongInput("long", "Long")}
                </div>
              </div>
            </div>

            <div className="font-poppins text-sm text-muted text-center">
              Select and upload images of your screen. Choose a screen location
              on the map to target your audience effectively.
            </div>
          </Section>

          {/* ---------- Right : screen detail ---------- */}
          <Section title="Screen Detail">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Location">
                <input
                  value={screenLocationName ?? ""}
                  onChange={(e) => {
                    if (
                      location.state?.screen?.ScreenLocation !== e.target.value
                    ) {
                      setIsEdit(true);
                    } else {
                      setIsEdit(false);
                    }
                    setScreenLocationName(e.target.value);
                  }}
                  type="text"
                  className={`${ctl} font-bold`}
                />
              </Field>
              <Field label="City">
                <ChevronSelect
                  name="screenCity"
                  id="screenCity"
                  onChange={(e) => {
                    if (
                      location.state?.screen?.ScreenCity !==
                      parseInt(e.target.value)
                    ) {
                      setIsEdit(true);
                    } else {
                      setIsEdit(false);
                    }
                    setScreenCityName(e.target.value);
                  }}
                  value={screenCityName ?? ""}
                >
                  <option value="" disabled hidden>
                    City
                  </option>
                  {city_data.length > 0 &&
                    city_data.map((items) => (
                      <option key={items.CityID} value={items.CityID}>
                        {items.NameEN}
                      </option>
                    ))}
                </ChevronSelect>
              </Field>
            </div>

            <Field label="Screen Description">
              <textarea
                value={screenDescription ?? ""}
                onChange={(e) => {
                  if (location.state?.screen?.ScreenDesc !== e.target.value) {
                    setIsEdit(true);
                  } else {
                    setIsEdit(false);
                  }
                  setScreenDescription(e.target.value);
                }}
                className={`${ctl} h-[147px] py-3 resize-none font-bold`}
                style={{ whiteSpace: "pre-wrap", wordWrap: "break-word" }}
                maxLength={255}
              />
            </Field>

            <Field label="Media Rule">
              <ChevronSelect
                name="mediaRule"
                id="mediaRule"
                onChange={(e) => {
                  if (
                    location.state?.screen?.ScreenRule[0]?.MediaRuleID !==
                    parseInt(e.target.value)
                  ) {
                    setIsEdit(true);
                  } else {
                    setIsEdit(false);
                  }
                  setMediaRuleDetail(e);
                }}
                value={mediaRule ?? ""}
                disabled={screenInUse}
              >
                <option value="" disabled hidden>
                  Media Rule
                </option>
                {media_rules_dd.length > 0 &&
                  media_rules_dd.map((items) => (
                    <option key={items.MediaRuleID} value={items.MediaRuleID}>
                      {items.MediaRuleName}
                    </option>
                  ))}
              </ChevronSelect>
            </Field>

            <div className="flex flex-wrap items-center gap-3">
              <div className="w-full sm:w-[200px] [&_.MuiFormControl-root]:w-full">
                <LocalizationProvider dateAdapter={AdapterMoment}>
                  <TimePicker
                    ampm={false}
                    label="Open time"
                    onChange={handleSetOpenTime}
                    views={["hours", "minutes", "seconds"]}
                    defaultValue={openTime ? moment(openTime, "HH:mm:ss") : null}
                    value={openTime ? moment(openTime, "HH:mm:ss") : null}
                  />
                </LocalizationProvider>
              </div>
              <div className="hidden sm:block font-poppins font-bold text-muted">
                -
              </div>
              <div className="w-full sm:w-[200px] [&_.MuiFormControl-root]:w-full">
                <LocalizationProvider dateAdapter={AdapterMoment}>
                  <TimePicker
                    ampm={false}
                    label="Close time"
                    onChange={handleSetCloseTime}
                    views={["hours", "minutes", "seconds"]}
                    defaultValue={
                      closeTime ? moment(closeTime, "HH:mm:ss") : null
                    }
                    value={closeTime ? moment(closeTime, "HH:mm:ss") : null}
                  />
                </LocalizationProvider>
              </div>
              <button
                type="button"
                onClick={() => handleClearTime()}
                className="bg-primary hover:bg-primary-dark px-4 h-10 font-poppins text-white rounded-lg transition-colors"
              >
                Clear
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-center gap-3">
                <div className="font-poppins font-bold">
                  Maintenance Notification
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={IsMaintenanceSwitchOn}
                  onClick={toggleMaintenanceSwitch}
                  className="relative inline-block w-12 h-6 border-2 border-primary rounded-full cursor-pointer shrink-0"
                >
                  <div
                    className={`absolute left-1 top-[2px] w-4 h-4 rounded-full shadow-sm transition-transform duration-300 ${
                      IsMaintenanceSwitchOn
                        ? "bg-primary translate-x-full"
                        : "bg-white border border-primary"
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className={`font-poppins font-bold ${
                    !IsMaintenanceSwitchOn ? "text-gray-300" : ""
                  }`}
                >
                  Notification Delay (sec)
                </div>
                <input
                  placeholder="Second"
                  type="number"
                  className={`${ctl} !w-28`}
                  min={maNotification}
                  value={!IsMaintenanceSwitchOn ? "" : notificationDelay ?? ""}
                  onChange={(e) => {
                    if (
                      location.state?.screen?.MANotifyDelay !==
                      parseInt(e.target.value)
                    ) {
                      setIsEdit(true);
                    } else {
                      setIsEdit(false);
                    }
                    setNotificationDelay(e.target.value);
                  }}
                  disabled={!IsMaintenanceSwitchOn}
                />
              </div>
            </div>

            <div className="pt-4 flex justify-center">
              {id === "new" ? (
                <button
                  type="button"
                  onClick={() => handleCreateScreen()}
                  className="w-full sm:w-[315px] h-12 bg-primary hover:bg-primary-dark text-white font-bold font-poppins rounded-lg transition-colors disabled:opacity-60"
                  disabled={disableCreateButton}
                >
                  Create Screen
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleEditScreen()}
                  className={`w-full sm:w-[315px] h-12 text-white font-bold font-poppins rounded-lg transition-colors ${
                    isEdit
                      ? "bg-primary hover:bg-primary-dark"
                      : "bg-gray-500 hover:bg-gray-600"
                  }`}
                  disabled={disableCreateButton}
                >
                  Save Edit Screen
                </button>
              )}
            </div>
            <div className="font-poppins text-sm text-muted text-center">
              Add screen details for precise ad targeting. Enter size,
              resolution, and operating hours to optimize your advertising
              strategy.
            </div>
          </Section>
        </div>
      </div>

      {openModalNewTag && (
        <New_Tag
          setOpenModalNewTag={setOpenModalNewTag}
          openModalNewTag={openModalNewTag}
          screenTag={screenTag}
          setScreenTag={setScreenTag}
          setIsEdit={setIsEdit}
          dump_tag={dump_tag}
        />
      )}
    </>
  );
};

export default New_screen;
