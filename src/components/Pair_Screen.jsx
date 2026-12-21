import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import User from "../libs/admin";
import Modal, { Field, Section, inputCls } from "./Modal";

const Pair_Screen = ({
  openPairScreenModal,
  setOpenPairScreenModal,
  screen_preselect,
  openSelectPairScreenModel,
  setOpenSelectPairScreenModel,
  screen_select,
  setOpenIsPairModal,
  openIsPairModal,
}) => {
  const [select_screen_data, setSelectScreenData] = useState(null);
  const [pairingCode, setPairingCode] = useState(null);

  useEffect(() => {
    setSelectScreenData(screen_select);
    // console.log("screen_preselect " + JSON.stringify(screen_preselect));
    // if (screen_preselect) {
    //   console.log("select screen " + screen_preselect.ScreenID);
    //   setSelectScreen(screen_preselect.ScreenID);
    // } else {
    //   console.log("deselect screen ");
    //   setSelectScreen(null);
    // }
  }, [screen_select]);

  const handlePairScreen = async () => {
    if (!select_screen_data) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณาเลือกจอที่ต้องการ ...",
      });
      return;
    }

    if (!pairingCode) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "กรุณากรอกรหัสจอ ...",
      });
      return;
    }

    const screenData = {
      AccountCode: select_screen_data.AccountCode,
      BrandCode: select_screen_data.BrandCode,
      BranchCode: select_screen_data.BranchCode,
      ScreenCode: select_screen_data.ScreenCode,
      ScreenName: select_screen_data.ScreenName,
      PairingCode: pairingCode,
    };

    try {
      const isScreenWithPairingCodeAvailable = await User.checkScreenAvailable(
        pairingCode
      );
      // console.log(
      //   "isScreenWithPairingCodeAvailable " + isScreenWithPairingCodeAvailable
      // );

      const pairScreenResult = await User.pairScreen(
        screenData.AccountCode,
        screenData.BrandCode,
        screenData.BranchCode,
        screenData.ScreenCode,
        screenData.ScreenName,
        pairingCode
      );

      // save data

      if (pairScreenResult) {
        setOpenPairScreenModal(!openPairScreenModal);
        setOpenIsPairModal(!openIsPairModal);
      } else {
        return "error";
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง",
      });
    }
  };

  const handleBack = () => setOpenPairScreenModal(false);

  return (
    <Modal
      title="New Pairing Screen"
      subtitle="Launch the Signage App, obtain the pairing code on your screen, and enter it into the pairing code field to complete the pairing process."
      onClose={() => setOpenPairScreenModal(false)}
      footer={
        <>
          <button
            type="button"
            onClick={handleBack}
            className="w-full sm:w-[220px] h-12 border border-primary text-primary font-poppins font-semibold text-lg rounded-lg hover:bg-primary/5 transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => handlePairScreen()}
            className="w-full sm:w-[220px] h-12 bg-primary hover:bg-primary-dark text-white font-poppins font-semibold text-lg rounded-lg transition-colors"
          >
            Pair
          </button>
        </>
      }
    >
      <div className="max-w-xl mx-auto">
        <Section>
          <Field label="Screen Name">
            <div className="font-poppins text-lg text-ink">
              {select_screen_data?.ScreenName}
            </div>
          </Field>
          <Field label="Pairing Code">
            <input
              type="text"
              value={pairingCode || ""}
              onChange={(e) => setPairingCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handlePairScreen()}
              autoFocus
              className={inputCls}
            />
          </Field>
        </Section>
      </div>
    </Modal>
  );
};

export default Pair_Screen;
