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
  background-color: #03070d;
  background-image: repeating-linear-gradient(
      90deg,
      rgb(65 220 255 / 5%) 0,
      rgb(65 220 255 / 5%) 1px,
      transparent 1px,
      transparent 28px
    ),
    repeating-linear-gradient(
      0deg,
      rgb(65 220 255 / 4%) 0,
      rgb(65 220 255 / 4%) 1px,
      transparent 1px,
      transparent 28px
    ),
    linear-gradient(rgb(2 8 17 / 60%), rgb(1 5 12 / 90%)),
    url("/System/Wallpapers/mobile-portfolio.png");
  background-position: center;
  background-size: auto, auto, cover, cover;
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
    color: #f4fbff;
    font-size: clamp(34px, 10vw, 46px);
    font-weight: 750;
    letter-spacing: -0.02em;
    line-height: 1;
    text-shadow: 0 0 22px rgb(42 199 255 / 45%);

    &::after {
      background: linear-gradient(90deg, transparent, #39d9ff, transparent);
      content: "";
      display: block;
      height: 1px;
      margin: 16px auto 0;
      width: min(190px, 52vw);
    }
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
    border: 1px solid rgb(67 210 255 / 48%);
    border-radius: 4px;
    box-shadow: inset 0 0 24px rgb(18 87 132 / 14%),
      0 8px 28px rgb(0 0 0 / 42%);
    clip-path: polygon(
      0 10px,
      10px 0,
      100% 0,
      100% calc(100% - 10px),
      calc(100% - 10px) 100%,
      0 100%
    );
    color: #fff;
    display: flex;
    flex-direction: column;
    font-size: 15px;
    font-weight: 700;
    gap: 12px;
    justify-content: center;
    letter-spacing: 0.08em;
    min-height: 142px;
    padding: 20px 12px;
    text-decoration: none;
    text-transform: uppercase;
    touch-action: manipulation;
    transition: border-color 140ms ease, box-shadow 140ms ease,
      transform 140ms ease;

    &:active {
      background: #000;
      border-color: #7ee9ff;
      box-shadow: inset 0 0 30px rgb(31 163 229 / 28%),
        0 0 20px rgb(22 186 255 / 32%);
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
