import React from "react";
import Modal from "./Modal";

// Wizard แบบหลายขั้นตอนใน Modal กลาง: stepper อยู่บนสุดของเนื้อหา, ปุ่ม Back/Next อยู่ footer
const New_Booking_Steps_Modal = (props) => {
  const {
    children,
    options = [],
    currentStep = 1,
    handleNextStep = () => {},
    handleBackStep = () => {},
    setStep = () => {},
    onClose = () => {},
    title = "New Booking",
  } = props;

  const currentStepItem = options.find((op) => op.stepIndex === currentStep);
  const currentStepIndex = options.indexOf(currentStepItem);

  const HAS_NEXT = currentStepIndex < options.length - 1;
  const HAS_PREV = currentStepIndex > 0;

  const handleStepClicked = (clickedStep) => {
    if (clickedStep < currentStep) setStep(`${clickedStep}`);
  };

  const footer = HAS_NEXT ? (
    <div className="flex w-full sm:w-auto gap-3">
      {HAS_PREV && (
        <button
          type="button"
          onClick={() => handleBackStep(currentStep)}
          className="flex-1 sm:flex-none sm:w-48 h-11 rounded-lg border-2 border-primary text-primary hover:bg-primary/5 font-poppins transition-colors"
        >
          Back
        </button>
      )}
      <button
        type="button"
        onClick={() => handleNextStep(currentStep)}
        className="flex-1 sm:flex-none sm:w-48 h-11 rounded-lg border-2 border-primary bg-primary hover:bg-primary-dark text-white font-poppins transition-colors"
      >
        Next
      </button>
    </div>
  ) : null;

  return (
    <Modal title={title} onClose={onClose} footer={footer}>
      <ol className="flex items-center gap-2 mb-6">
        {options.map((step, index) => {
          const isActive = `${currentStep}` === `${step.stepIndex}`;
          const isDone = step.stepIndex < currentStep;
          return (
            <React.Fragment key={`step_${index}`}>
              <li
                className={`flex items-center gap-2 min-w-0 ${
                  isDone ? "cursor-pointer" : ""
                }`}
                onClick={() => handleStepClicked(step.stepIndex)}
              >
                <div
                  className={`shrink-0 flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full font-poppins text-sm md:text-lg ${
                    isActive
                      ? "bg-primary text-white"
                      : isDone
                      ? "bg-primary/20 text-primary"
                      : "bg-gray-300 text-gray-500"
                  }`}
                >
                  {step.stepIndex}
                </div>
                <div
                  className={`font-poppins text-sm lg:text-lg truncate ${
                    isActive ? "block text-ink font-semibold" : "hidden md:block text-gray-500"
                  }`}
                >
                  {step.label}
                </div>
              </li>
              {index < options.length - 1 && (
                <div className="flex-1 h-px bg-line min-w-[12px]" />
              )}
            </React.Fragment>
          );
        })}
      </ol>
      {children}
    </Modal>
  );
};

export default New_Booking_Steps_Modal;
