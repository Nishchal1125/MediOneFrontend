"use client";

import { DIT_Config } from "@/config";
import { getLocalStorage } from "@/factory/DIT";
import FormBusiness from "../formbusiness";
import FormIndividual from "../formIndividual";

const AddOnboardPage = () => {
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);
  return isB2B === "true" ? <FormBusiness addType={2} /> : <FormIndividual />;
};

export default AddOnboardPage;
