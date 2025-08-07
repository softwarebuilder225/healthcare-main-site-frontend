"use client";
import React, { useEffect, useState } from "react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import SiteCardDetailModal from "../Mapbox/MapLayerControl/SiteCardDetailModal";
import { getSiteProfileId } from "@/app/api/site/detail";

function SiteFinderProfileDetail() {
  const params = useParams<{ profileId: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [open, setOpen] = React.useState(false);
  const [resolvedProfileId, setResolvedProfileId] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfileId = async () => {
      if (params?.profileId?.startsWith("site_id-")) {
        // Extract site_id from the param
        const siteIdStr = params.profileId.replace("site_id-", "");
        const siteId = Number(siteIdStr);
        if (!isNaN(siteId)) {
          try {
            const response = await getSiteProfileId(siteId);
            // Assume API returns { profile_id: string }
            setResolvedProfileId(response?.data?.profile_id ?? null);
          } catch (e) {
            setResolvedProfileId(null);
          }
        } else {
          setResolvedProfileId(null);
        }
      } else if (params?.profileId) {
        setResolvedProfileId(params.profileId);
      } else {
        setResolvedProfileId(null);
      }
      setOpen(!!params?.profileId);
    };

    fetchProfileId();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const onClose = () => {
    // Get the current path
    const currentPath = pathname;

    // Split the path and remove the last segment
    const pathSegments = currentPath.split("/");
    pathSegments.pop();

    // Join the remaining segments
    const parentPath = pathSegments.join("/");

    // Navigate to the parent path
    router.push(`${parentPath}?${searchParams}`);
  };

  return (
    <div className="relative h-full w-full">
      <SiteCardDetailModal
        isOpen={open}
        onClose={onClose}
        facilityId={resolvedProfileId ?? undefined}
      />
    </div>
  );
}

export default SiteFinderProfileDetail;
