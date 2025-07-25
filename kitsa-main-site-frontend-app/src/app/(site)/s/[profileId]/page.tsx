"use client";
import React, { useEffect } from "react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import SiteCardDetailModal from "../Mapbox/MapLayerControl/SiteCardDetailModal";

function SiteFinderProfileDetail() {
  const params = useParams<{ profileId: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [open, setOpen] = React.useState(false);

  useEffect(() => {
    // Check if profileId exists in params
    if (params?.profileId) {
      setOpen(true);
    } else {
      setOpen(false);
    }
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
        facilityId={params?.profileId}
      />
    </div>
  );
}

export default SiteFinderProfileDetail;
