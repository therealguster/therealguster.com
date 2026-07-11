import styled from "styled-components";
import Image from "next/image";

const links = [
  {
    href: "https://www.linkedin.com/in/andrew-gu-b32348372/",
    icon: "/System/Icons/linkedin.png",
    label: "LinkedIn",
  },
  {
    href: "https://www.youtube.com/@andrewg6031",
    icon: "/System/Icons/youtube.png",
    label: "YouTube",
  },
  {
    href: "https://competopia.ai",
    icon: "/System/Icons/competopia-mobile.png",
    label: "Competopia",
  },
  {
    href: "https://theklangers.com",
    icon: "/System/Icons/theklangers.png",
    label: "Klangers",
  },
  {
    href: "https://www.instagram.com/klangersmedia/",
    icon: "/System/Icons/instagram-mobile.png",
    label: "Instagram",
  },
  {
    href: "mailto:klangersmedia@gmail.com",
    icon: "/System/Icons/email-mobile.png",
    label: "Email",
  },
];

const MobilePage = styled.main`
  background: linear-gradient(rgb(7 10 14 / 52%), rgb(7 10 14 / 82%)),
    url("/System/Wallpapers/mobile-portfolio.png") center / cover no-repeat;
  color: #fff;
  display: none;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI",
    sans-serif;
  inset: 0;
  min-height: 100dvh;
  overflow-y: auto;
  padding: max(34px, env(safe-area-inset-top)) 22px
    max(30px, env(safe-area-inset-bottom));
  position: fixed;

  @media (width <= 760px) {
    display: flex;
    flex-direction: column;
  }
`;

const Intro = styled.header`
  margin: auto 0 34px;
  text-align: center;

  h1 {
    font-size: clamp(34px, 10vw, 46px);
    letter-spacing: -0.04em;
    line-height: 1;
  }
`;

const Links = styled.nav`
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0 auto auto;
  max-width: 420px;
  width: 100%;

  a {
    align-items: center;
    background: #000;
    border: 1px solid rgb(255 255 255 / 15%);
    border-radius: 20px;
    color: #fff;
    display: flex;
    flex-direction: column;
    font-size: 15px;
    font-weight: 700;
    gap: 12px;
    justify-content: center;
    min-height: 142px;
    padding: 20px 12px;
    text-decoration: none;
    touch-action: manipulation;

    &:active {
      background: #151515;
      transform: scale(0.98);
    }
  }

  img {
    height: 52px;
    object-fit: contain;
    width: 52px;
  }
`;

const MobilePortfolio = (): React.ReactElement => (
  <MobilePage aria-label="Andrew Gu mobile portfolio">
    <Intro>
      <h1>Andrew Gu</h1>
    </Intro>
    <Links aria-label="Portfolio links">
      {links.map(({ href, icon, label }) => (
        <a
          key={label}
          href={href}
          rel={href.startsWith("mailto:") ? undefined : "noreferrer"}
          target={href.startsWith("mailto:") ? undefined : "_blank"}
        >
          <Image alt="" height={52} src={icon} width={52} />
          <span>{label}</span>
        </a>
      ))}
    </Links>
  </MobilePage>
);

export default MobilePortfolio;
