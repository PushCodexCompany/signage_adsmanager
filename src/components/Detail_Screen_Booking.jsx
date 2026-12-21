import React, { useState, useEffect } from "react";
import Modal, { Field, Section, inputCls } from "./Modal";
import User from "../libs/admin";
import empty_img from "../assets/img/empty_location.png";
import location_img from "../assets/img/location.png";

import moment from "moment";

import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";

const Detail_Screen_Booking = ({ setShowDetailScreen, detailScreen }) => {
  const { token } = User.getCookieData();
  const [media_rules_dd, setMediaRulesDD] = useState([]);
  const [city_data, setCityData] = useState([]);
  const [screen_resolution_dd, setScreenResolutionDD] = useState([]);
  const [screen_physical_size_dd, setScreenPhysicalSize] = useState([]);

  const [resolutionData, setResulotionData] = useState(null);
  const [adsCapacityData, setAdsCapacityData] = useState(null);
  const [mediaTypeData, setMediaTypeData] = useState(null);

  useEffect(() => {
    getMediaRules();
    getCity();
    getScreenOption();
    setResolutionAdsCapacity(detailScreen.ScreenRule[0]?.MediaRuleID);
  }, []);

  const getMediaRules = async () => {
    const media_rules = await User.getMediaRules(token);
    setMediaRulesDD(media_rules);
  };

  const getCity = async () => {
    const data = await User.getConfiguration(token);
    setCityData(data?.configuration?.cities);
  };

  const getScreenOption = async () => {
    const screen_option = await User.getScreensOptions(token);
    setScreenResolutionDD(screen_option.screenresolution);
    setScreenPhysicalSize(screen_option.screenphysicalsize);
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

  const ro = (label, value) => (
    <Field label={label}>
      <input
        className={`${inputCls} bg-gray-50`}
        value={value ?? ""}
        disabled
        readOnly
      />
    </Field>
  );

  const stat = (label, value) => (
    <div className="border border-gray-300 rounded-lg shadow-sm p-3 text-center">
      <div className="font-poppins text-lg font-bold">{label}</div>
      <div className="font-poppins text-sm text-gray-500">{value || "-"}</div>
    </div>
  );

  const cap = (v) => (v ? v[0].toUpperCase() + v.slice(1) : "");
  const coords = (detailScreen.ScreenCoords || "").split(",");
  const timeVal = (t) => (t ? moment(t, "HH:mm:ss") : null);

  return (
    <Modal
      level={2}
      title={`Screen Detail : ${detailScreen.ScreenName}`}
      onClose={() => setShowDetailScreen(false)}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
        <Section title="Screen Information">
          {ro("Screen Name", detailScreen.ScreenName)}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {stat("Resolution", resolutionData)}
            {stat(
              "Ads Capacity",
              adsCapacityData ? `${adsCapacityData} Slot Per Day` : ""
            )}
            {stat("Media Type", mediaTypeData)}
          </div>
          <Field label="Screen Tag">
            <div className="flex flex-wrap gap-2">
              {detailScreen.ScreenTag.length > 0 ? (
                detailScreen.ScreenTag.map((item, index) => (
                  <div
                    key={index}
                    className="border border-gray-300 px-3 h-9 rounded-lg flex items-center font-poppins text-sm"
                  >
                    {item.TagName}
                  </div>
                ))
              ) : (
                <div className="font-poppins text-sm text-muted">-</div>
              )}
            </div>
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-center items-center w-full aspect-square max-w-[315px] mx-auto border border-gray-300 rounded-lg overflow-hidden">
                {detailScreen.ScreenPhoto ? (
                  <img
                    src={detailScreen.ScreenPhoto}
                    className="w-full h-full object-cover"
                    alt="Screen"
                  />
                ) : (
                  <img
                    src={empty_img}
                    className="w-1/2 object-cover"
                    alt="No screen"
                  />
                )}
              </div>
              <div className="mt-2 bg-[#6425FE] text-center text-white font-bold font-poppins py-3 rounded-lg max-w-[315px] mx-auto">
                Screen Image
              </div>
            </div>
            <div>
              <div className="flex justify-center items-center w-full aspect-square max-w-[315px] mx-auto border border-gray-300 rounded-lg">
                <img
                  src={location_img}
                  className="object-cover w-[112px] h-[90px]"
                  alt="Location"
                />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 max-w-[315px] mx-auto">
                <input
                  value={coords[0] ?? ""}
                  placeholder="Lat"
                  className="w-full h-12 rounded-lg px-3 font-poppins border border-gray-300"
                  disabled
                />
                <input
                  value={coords[1] ?? ""}
                  placeholder="Long"
                  className="w-full h-12 rounded-lg px-3 font-poppins border border-gray-300"
                  disabled
                />
              </div>
            </div>
          </div>
        </Section>

        <Section title="Screen Detail">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ro("Location", detailScreen.ScreenLocation)}
            {ro(
              "City",
              city_data.find((items) => items.CityID === detailScreen.ScreenCity)
                ?.NameEN
            )}
          </div>
          <Field label="Screen Description">
            <textarea
              className={`${inputCls} bg-gray-50 min-h-[90px]`}
              value={detailScreen.ScreenDesc ?? ""}
              disabled
              readOnly
            />
          </Field>
          {ro("Media Rule", detailScreen.ScreenRule?.[0]?.MediaRuleName)}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ro("Orientation", cap(detailScreen.ScreenOrientation))}
            {ro("Placement", cap(detailScreen.ScreenPlacement))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 [&_.MuiFormControl-root]:w-full">
            {detailScreen.ScreenOpenTime !== undefined && (
              <LocalizationProvider dateAdapter={AdapterMoment}>
                <TimePicker
                  ampm={false}
                  label="Open time"
                  views={["hours", "minutes", "seconds"]}
                  defaultValue={timeVal(detailScreen.ScreenOpenTime)}
                  readOnly
                />
              </LocalizationProvider>
            )}
            {detailScreen.ScreenCloseTime !== undefined && (
              <LocalizationProvider dateAdapter={AdapterMoment}>
                <TimePicker
                  ampm={false}
                  label="Close time"
                  views={["hours", "minutes", "seconds"]}
                  defaultValue={timeVal(detailScreen.ScreenCloseTime)}
                  readOnly
                />
              </LocalizationProvider>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ro(
              "Maintenance Notification",
              detailScreen.MANotifyDelay ? "On" : "Off"
            )}
            {ro(
              "Notification Delay (sec)",
              detailScreen.MANotifyDelay ? detailScreen.MANotifyDelay : ""
            )}
          </div>
        </Section>
      </div>
    </Modal>
  );
};

export default Detail_Screen_Booking;
