"use client";

import { useSearchParams } from "next/navigation";
import OnBoardPage from "@/components/onBoard";
import FormBusiness from "@/components/onBoard/formbusiness";
import FormIndividual from "../formIndividual";

const OnBoardCompleteProfile = () => {
  const searchParams = useSearchParams();
  const addTypeParam = searchParams.get("addType");
  const addFrom = searchParams.get("from");

  const addType = addTypeParam ? Number(addTypeParam) : null;
  const redirect = addFrom ? Number(addFrom) : null;

  if (!addType) {
    return <OnBoardPage redirect={redirect} />;
  }

  if (addType === 4) {
    return <FormIndividual directTo={1}/>;
  }

  return <FormBusiness addType={addType} directTo = {1}/>;
};

export default OnBoardCompleteProfile;
