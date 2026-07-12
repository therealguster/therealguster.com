import { memo, useCallback, useEffect, useState, type FC } from "react";
import { useRouter } from "next/router";
import styled from "styled-components";

const WELCOME_STORAGE_KEY = "welcome-modal-dismissed";
const MOBILE_QUERY =
  "(max-width: 760px), (max-width: 950px) and (hover: none) and (pointer: coarse)";

const Overlay = styled.div`
  align-items: center;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  inset: 0;
  justify-content: center;
  position: fixed;
  z-index: 1000;
`;

const Modal = styled.div`
  background-color: #111a2b;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: #fff;
  max-width: 420px;
  padding: 24px 32px 28px;
  position: relative;
  text-align: center;
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.45);
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  color: #fff;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
  padding: 6px;
  position: absolute;
  right: 8px;
  top: 8px;
`;

const Heading = styled.h2`
  font-size: 20px;
  margin: 0 0 12px;
`;

const Copy = styled.p`
  font-size: 15px;
  line-height: 1.5;
  margin: 0;
`;

const WelcomeModal: FC = () => {
  const { pathname } = useRouter();
  const [mobile, setMobile] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches
  );
  const [visible, setVisible] = useState(false);
  const shouldShow =
    !mobile &&
    !pathname.startsWith("/photography") &&
    !pathname.startsWith("/yovaai");

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);
    const updateMobile = (): void => setMobile(mediaQuery.matches);

    mediaQuery.addEventListener("change", updateMobile);

    return () => mediaQuery.removeEventListener("change", updateMobile);
  }, []);

  useEffect(() => {
    if (!shouldShow) {
      setVisible(false);
      return;
    }

    try {
      if (!localStorage.getItem(WELCOME_STORAGE_KEY)) {
        setVisible(true);
      }
    } catch {
      // localStorage unavailable, ignore
    }
  }, [shouldShow]);

  const dismiss = useCallback(() => {
    try {
      localStorage.setItem(WELCOME_STORAGE_KEY, "1");
    } catch {
      // localStorage unavailable, ignore
    }
    setVisible(false);
  }, []);

  if (!visible || !shouldShow) return false;

  return (
    <Overlay>
      <Modal>
        <CloseButton aria-label="Close welcome message" onClick={dismiss}>
          ×
        </CloseButton>
        <Heading>Welcome!</Heading>
        <Copy>
          Welcome to my site! Here, I showcase projects that I&apos;ve worked
          on, apps that I made, and more about me!
        </Copy>
      </Modal>
    </Overlay>
  );
};

export default memo(WelcomeModal);
