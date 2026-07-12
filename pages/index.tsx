import dynamic from "next/dynamic";
import { memo, useEffect, useState } from "react";

const DesktopExperience = dynamic(
  () => import("components/pages/DesktopExperience"),
  { ssr: false }
);
const MobileIOS = dynamic(() => import("components/pages/MobileIOS"), {
  ssr: false,
});

const MOBILE_QUERY =
  "(max-width: 760px), (max-width: 950px) and (hover: none) and (pointer: coarse)";

const Index = (): React.ReactElement | null => {
  const [mobile, setMobile] = useState<boolean>();

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);
    const updateExperience = (): void => setMobile(mediaQuery.matches);

    updateExperience();
    mediaQuery.addEventListener("change", updateExperience);

    return () => mediaQuery.removeEventListener("change", updateExperience);
  }, []);

  if (mobile === undefined) return null;

  return mobile ? <MobileIOS /> : <DesktopExperience />;
};

export default memo(Index);
