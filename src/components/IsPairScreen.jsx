import React from "react";
import { BiLinkAlt } from "react-icons/bi";
import Modal from "./Modal";

const IsPairScreen = ({ setOpenIsPairModal, screen_select }) => {
  const closeModal = () => setOpenIsPairModal(false);

  return (
    <Modal
      title={`${screen_select?.ScreenName} Is Paired`}
      subtitle="The selected screen has been successfully paired."
      onClose={closeModal}
      footer={
        <button
          type="button"
          onClick={closeModal}
          className="w-full sm:w-[260px] h-12 border border-primary text-primary font-poppins font-semibold text-lg rounded-lg hover:bg-primary/5 transition-colors"
        >
          Close
        </button>
      }
    >
      <div className="h-full flex flex-col items-center justify-center text-center">
        <div className="bg-ink w-36 h-36 sm:w-48 sm:h-48 rounded-full flex justify-center items-center">
          <BiLinkAlt className="text-white w-20 h-20 sm:w-28 sm:h-28" />
        </div>
        <div className="font-poppins text-ink text-lg mt-6 max-w-md">
          Press ‘Close’ to proceed. You may cancel the pairing at any time
          should it become unnecessary.
        </div>
      </div>
    </Modal>
  );
};

export default IsPairScreen;
