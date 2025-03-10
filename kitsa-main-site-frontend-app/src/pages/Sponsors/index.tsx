"use client";

import SiteSelectionMain from "./SiteSelection/Main";
import FindRightSites from "./SiteSelection/FindRightSites";
import SelectRightSite from "./SiteSelection/SelectRightSite";
import ProtocolFeasibilityMain from "./ProtocolFeasibility/Main";
import OptimizeTrial from "./ProtocolFeasibility/OptimizeTrial";
import Kitsa from "./ProtocolFeasibility/Kitsa";
import PartnerWithKitsa from "./PartnerWithKitsa";

function Sponsors() {
  return (
    <>
      <SiteSelectionMain />
      <FindRightSites />
      <SelectRightSite />
      <ProtocolFeasibilityMain />
      <OptimizeTrial />
      <Kitsa />
      <PartnerWithKitsa />
    </>
  );
}

export default Sponsors;
