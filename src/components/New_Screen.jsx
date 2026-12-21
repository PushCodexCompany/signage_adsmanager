import React, { useState, useEffect, useRef } from "react";
import empty_img from "../assets/img/empty_location.png";
import location_img from "../assets/img/location.png";
import { IoIosClose, IoIosArrowDown } from "react-icons/io";
import Modal, { Field, Section } from "./Modal";
import User from "../libs/admin";
import New_Tag from "../components/New_Tag";
import Swal from "sweetalert2";

import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";

const New_screen = ({ setOpenAddNewScreenModal, openAddNewScreenModal }) => {
  const { token } = User.getCookieData();
  const fileInputRef = useRef(null);

  const [screenName, setScreenName] = useState();
  const [mediaRule, setMediaRule] = useState();
  const [screenTag, setScreenTag] = useState([]);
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

  const [media_rules_dd, setMediaRulesDD] = useState([]);
  const [screen_resolution_dd, setScreenResolutionDD] = useState([]);
  const [screen_physical_size_dd, setScreenPhysicalSize] = useState([]);
  const [city_data, setCityData] = useState([]);

  const [openModalNewTag, setOpenModalNewTag] = useState(false);
  const [maNotification, setMaNotification] = useState();

  const [resolutionData, setResulotionData] = useState(null);
  const [adsCapacityData, setAdsCapacityData] = useState(null);
  const [mediaTypeData, setMediaTypeData] = useState(null);

  useEffect(() => {
    getCity();
    getMediaRules();
    getScreenOption();
    getConfiguration();
  }, []);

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
    setScreenResolutionDD(screen_option.screenresolution);
    setScreenPhysicalSize(screen_option.screenphysicalsize);
  };

  const getConfiguration = async () => {
    const {
      configuration: { brandconfig },
    } = await User.getConfiguration(token);

    const initialValues = brandconfig.reduce((acc, item) => {
      acc[item.ParameterKey] = item.ParameterValue;
      return acc;
    }, {});

    setMaNotification(initialValues.NOTIDELAY_SEC);
    setNotificationDelay(initialValues.NOTIDELAY_SEC);
  };

  const handleDeleteTagInSelectTag = (id) => {
    const tag = screenTag.filter((tag) => tag.TagID !== id);
    setScreenTag(tag);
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

  const generateTime = (time) => {
    let inputTime = time;
    // Remove non-numeric characters
    inputTime = inputTime.replace(/\D/g, "");
    // Format to HH:MM:SS format
    if (inputTime.length >= 4) {
      inputTime = inputTime.replace(/(\d{2})(\d{2})(\d{2})/, "$1:$2:$3");
    }

    return inputTime;
  };

  const toggleMaintenanceSwitch = () => {
    setIsMaintenanceSwitchOn(!IsMaintenanceSwitchOn);
  };

  const handleCreateScreen = async () => {
    if (IsMaintenanceSwitchOn) {
      if (notificationDelay >= maNotification) {
        const obj = {
          screenname: screenName,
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
        if (obj.screenname) {
          try {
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
                      setOpenAddNewScreenModal(!openAddNewScreenModal);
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
                    setOpenAddNewScreenModal(!openAddNewScreenModal);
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
        screenname: screenName,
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
        try {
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
                    setOpenAddNewScreenModal(!openAddNewScreenModal);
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
                  setOpenAddNewScreenModal(!openAddNewScreenModal);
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
  };

  const handleSetOpenTime = (time) => {
    setOpenTime(time.format("HH:mm:ss"));
  };

  const handleSetCloseTime = (time) => {
    setCloseTime(time.format("HH:mm:ss"));
  };

  const setMediaRuleDetail = (e) => {
    const id = e.target.value;
    const data = media_rules_dd.find(
      (items) => items.MediaRuleID === parseInt(id)
    );

    setResulotionData(
      `W: ${parseInt(data.Width).toString()} x H: ${parseInt(
        data.Height
      ).toString()}`
    );
    setAdsCapacityData(data.AdsCapacity);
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
        onChange={(e) => setLatLong({ ...latLong, [key]: e.target.value })}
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
      <Modal
        level={2}
        title="Create New Screens"
        onClose={() => setOpenAddNewScreenModal(false)}
        footer={
          <button
            type="button"
            onClick={() => handleCreateScreen()}
            className="w-full sm:w-[315px] h-12 bg-primary hover:bg-primary-dark text-white font-bold font-poppins rounded-lg transition-colors"
          >
            Create Screen
          </button>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
          <Section title="Screen Information">
            <Field label="Screen Name">
              <input
                className={`${ctl} font-bold`}
                value={screenName ?? ""}
                onChange={(e) => setScreenName(e.target.value)}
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
                {mediaTypeData ? mediaTypeData : "-"}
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

          <Section title="Screen Detail">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Location">
                <input
                  value={screenLocationName ?? ""}
                  onChange={(e) => setScreenLocationName(e.target.value)}
                  type="text"
                  className={`${ctl} font-bold`}
                />
              </Field>
              <Field label="City">
                <ChevronSelect
                  name="screenCity"
                  id="screenCity"
                  onChange={(e) => setScreenCityName(e.target.value)}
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
                onChange={(e) => setScreenDescription(e.target.value)}
                className={`${ctl} h-[147px] py-3 resize-none font-bold`}
                style={{ whiteSpace: "pre-wrap", wordWrap: "break-word" }}
                maxLength={255}
              />
            </Field>

            <Field label="Media Rule">
              <ChevronSelect
                name="mediaRule"
                id="mediaRule"
                onChange={(e) => setMediaRuleDetail(e)}
                value={mediaRule ?? ""}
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
                  />
                </LocalizationProvider>
              </div>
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
                  onChange={(e) => setNotificationDelay(e.target.value)}
                  disabled={!IsMaintenanceSwitchOn}
                />
              </div>
            </div>

            <div className="font-poppins text-sm text-muted text-center">
              Add screen details for precise ad targeting. Enter size,
              resolution, and operating hours to optimize your advertising
              strategy.
            </div>
          </Section>
        </div>
      </Modal>

      {openModalNewTag && (
        <New_Tag
          level={3}
          setOpenModalNewTag={setOpenModalNewTag}
          openModalNewTag={openModalNewTag}
          screenTag={screenTag}
          setScreenTag={setScreenTag}
        />
      )}
    </>
  );
};

export default New_screen;
