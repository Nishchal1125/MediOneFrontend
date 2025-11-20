"use client";

import { DIT_Config } from "@/config";
import { getLocalStorage } from "@/factory/DIT";
import FormBusiness from "../formbusiness";
import FormIndividual from "../formIndividual";

const EditOnboardPage = ({ params }: { params: { type: string } }) => {
  const id = params.type;
  const outletId = id.split("-")[0];
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);
  return isB2B === "true" ? (
    <FormBusiness outletId={outletId} addType={2} directTo={2}/>
  ) : (
    <FormIndividual outletId={outletId} directTo={2}/>
  );
};

export default EditOnboardPage;