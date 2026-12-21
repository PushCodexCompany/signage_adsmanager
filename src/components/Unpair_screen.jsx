import React from "react";
import { BiUnlink } from "react-icons/bi";
import FirebaseHelper from "../utils/FirebaseHelper";
import Modal from "./Modal";

const Unpair_screen = ({
  setOpenUnPairScreenModal,
  openUnPairScreenModal,
  screen_select,
}) => {
  const closeModal = () => setOpenUnPairScreenModal(false);

  const handleUnpairScreen = async () => {
    const screenData = {
      AccountCode: screen_select.AccountCode,
      BrandCode: screen_select.BrandCode,
      BranchCode: screen_select.BranchCode,
      ScreenCode: screen_select.ScreenCode,
    };

    FirebaseHelper.setScreenFlag(screenData, "needs_unpair", 1);
    FirebaseHelper.setScreenFlag(screenData, "is_paired", 0);
    FirebaseHelper.setScreenFlag(screenData, "os", "");
    FirebaseHelper.setScreenFlag(screenData, "os_version", "");

    closeModal();
  };

  return (
    <Modal
      title="Unpair Confirmation"
      subtitle={`${screen_select?.ScreenName} is currently paired to a physical screen. Would you like to unpair them? Please note that after unpaired, you will no longer be able to send new media to the screen unless the physical screen is paired back to the system.`}
      onClose={closeModal}
      footer={
        <>
          <button
            type="button"
            onClick={closeModal}
            className="w-full sm:w-[220px] h-12 border border-ink-soft text-primary font-poppins font-semibold text-lg rounded-lg hover:bg-surface transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleUnpairScreen}
            className="w-full sm:w-[220px] h-12 bg-primary hover:bg-primary-dark text-white font-poppins font-semibold text-lg rounded-lg transition-colors"
          >
            Confirm
          </button>
        </>
      }
    >
      <div className="h-full flex flex-col items-center justify-center text-center">
        <div className="bg-ink w-36 h-36 sm:w-48 sm:h-48 rounded-full flex justify-center items-center">
          <BiUnlink className="text-white w-20 h-20 sm:w-28 sm:h-28" />
        </div>
        <div className="font-poppins text-ink text-lg mt-6">
          Select "Confirm" to unpair.
        </div>
      </div>
    </Modal>
  );
};

export default Unpair_screen;
