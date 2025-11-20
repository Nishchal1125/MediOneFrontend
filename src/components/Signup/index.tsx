"use client";

import styles from "./scss/signup.module.scss";
import Modal from "@/factory/genericAssets/Modal/modal";
import { __isMobile, getImage } from "@/factory/DIT";
import { useState } from "react";
import Image from "next/image";

import SignupPage from "./signupPage";
import ShopAddressPage from "./shopAddressPage";
import DocumentPage from "./documentPage";
import AccountSetupSuccessPopup from "../accountSetupPopup";

interface FormData {
  businessDetails: any;
  shopAddress: any;
  documents: any;
}

const SignupModal = ({ isOpen, handleShow }) => {
  const [step, setStep] = useState(1);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    businessDetails: {},
    shopAddress: {},
    documents: {},
  });

  const isMobile = __isMobile();

  const updateFormData = (stepKey: keyof FormData, data: any) => {
    setFormData(prev => ({
      ...prev,
      [stepKey]: data
    }));
  };

  const handleComplete = () => {
    console.log("Complete form data:", formData);
    handleShow(false);
    setShowSuccessPopup(true);
  };

  const resetForm = () => {
    setStep(1);
    setFormData({
      businessDetails: {},
      shopAddress: {},
      documents: {},
    });
  };

  const stepLabels = [
    "Business Details",
    "Shop Address", 
    "Add Documents"
  ];

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={() => {
          handleShow(false);
          resetForm();
        }}
        isCloseActive={!isMobile}
        maxWidthClass="modal-content-login-width"
        isCenter={false}
      >
        <div className={styles["signup-container"]}>
          
          {/* LEFT STEPPER */}
          <div className={styles["left-pane"]}>
            <div className={styles["background-patterns"]}>
              <Image
                src={getImage("signup/Vector 5.svg")}
                alt="Background Pattern Left"
                width={300}
                height={350}
                className={styles["pattern-image-left"]}
              />
              <Image
                src={getImage("signup/Vector 6.svg")}
                alt="Background Pattern Center"
                width={320}
                height={380}
                className={styles["pattern-image-center"]}
              />
              <Image
                src={getImage("signup/Vector 4.svg")}
                alt="Background Pattern Right"
                width={380}
                height={320}
                className={styles["pattern-image-right"]}
              />
            </div>
            <p className={styles["title"]}>Setup your Account</p>

            <div className={styles["stepper"]}>
              {stepLabels.map((label, index) => {
                const stepNumber = index + 1;
                const isActive = step >= stepNumber;
                const isCurrentStep = step === stepNumber;
                const isCompleted = step > stepNumber;
                
                return (
                  <div 
                    key={stepNumber}
                    className={`${styles.step} ${isActive ? styles.active : ""} ${isCompleted ? styles.completed : ""}`}
                  >
                    <span className={`${styles.circle} ${isCurrentStep ? styles.current : ""}`}>
                      {isCompleted && (
                        <Image
                          src={getImage("signup/Group.svg")}
                          alt="Completed"
                          width={20}
                          height={20}
                          className={styles.checkIcon}
                        />
                      )}
                    </span>
                    <span className={styles.label}>{label}</span>
                    
                    {/* Dynamic SVG Lines between steps */}
                    {index < stepLabels.length - 1 && (
                      <div className={styles.stepperLine}>
                        <Image
                          src={getImage(isCompleted ? "signup/Line 19.svg" : "signup/Line 21.svg")}
                          alt="stepper line"
                          width={2}
                          height={30}
                          priority={true}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT FORM */}
          <div className={styles["right-pane"]}>
            <div className={styles["card"]}>
              {step === 1 && (
                <SignupPage 
                  setStep={setStep} 
                  formData={formData.businessDetails}
                  onDataChange={(data) => updateFormData('businessDetails', data)}
                />
              )}
              {step === 2 && (
                <ShopAddressPage 
                  setStep={setStep}
                  formData={formData.shopAddress}
                  onDataChange={(data) => updateFormData('shopAddress', data)}
                />
              )}
              {step === 3 && (
                <DocumentPage 
                  setStep={setStep}
                  formData={formData.documents}
                  onDataChange={(data) => updateFormData('documents', data)}
                  onComplete={handleComplete}
                />
              )}
            </div>
          </div>
        </div>
      </Modal>

      {/* Success Popup */}
      <AccountSetupSuccessPopup 
        show={showSuccessPopup}
        setShow={setShowSuccessPopup}
      />
    </>
  );
};

export default SignupModal;
