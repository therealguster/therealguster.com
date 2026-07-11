import styled from "styled-components";
import Image from "next/image";

const links = [
  {
    detail: "Professional profile and experience",
    href: "https://www.linkedin.com/in/andrew-gu-b32348372/",
    icon: "/System/Icons/linkedin.png",
    label: "LinkedIn",
  },
  {
    detail: "Videos, projects, and channel updates",
    href: "https://www.youtube.com/@andrewg6031",
    icon: "/System/Icons/youtube.png",
    label: "YouTube",
  },
  {
    detail: "Competitive gaming and community",
    href: "https://competopia.ai",
    icon: "/System/Icons/competopia-mobile.png",
    label: "Competopia",
  },
  {
    detail: "Creative work and Klangers projects",
    href: "https://theklangers.com",
    icon: "/System/Icons/theklangers.png",
    label: "Klangers",
  },
  {
    detail: "Photography by @klangersmedia",
    href: "https://www.instagram.com/klangersmedia/",
    icon: "/System/Icons/instagram-mobile.png",
    label: "Instagram",
  },
  {
    detail: "klangersmedia@gmail.com",
    href: "mailto:klangersmedia@gmail.com",
    icon: "/System/Icons/email-mobile.png",
    label: "Email",
  },
];

const MobilePage = styled.main`
  background: #f2f2f7;
  color: #111;
  display: none;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI",
    sans-serif;
  inset: 0;
  min-height: 100dvh;
  overflow-y: auto;
  padding: max(12px, env(safe-area-inset-top)) 16px
    calc(82px + env(safe-area-inset-bottom));
  position: fixed;

  @media (width <= 760px) {
    display: flex;
    flex-direction: column;
  }
`;

const Navigation = styled.header`
  margin: 0 auto;
  max-width: 620px;
  width: 100%;

  nav {
    align-items: center;
    color: #c99100;
    display: flex;
    font-size: 17px;
    height: 44px;
    justify-content: space-between;

    span:first-child {
      font-weight: 500;

      &::before {
        content: "‹";
        font-size: 35px;
        font-weight: 300;
        line-height: 0;
        margin-right: 4px;
        position: relative;
        top: 2px;
      }
    }

    span:last-child {
      background: rgb(118 118 128 / 12%);
      border-radius: 999px;
      color: #a97900;
      font-size: 20px;
      height: 32px;
      line-height: 24px;
      text-align: center;
      width: 32px;
    }
  }

  h1 {
    font-size: 34px;
    letter-spacing: -0.035em;
    line-height: 1;
    margin: 8px 0 18px;
  }
`;

const Search = styled.div`
  align-items: center;
  background: rgb(118 118 128 / 12%);
  border-radius: 10px;
  color: #737377;
  display: flex;
  font-size: 16px;
  gap: 7px;
  height: 36px;
  margin-bottom: 22px;
  padding: 0 11px;

  &::before {
    content: "⌕";
    font-size: 23px;
    line-height: 1;
    transform: rotate(-20deg);
  }
`;

const Links = styled.nav`
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 3%);
  margin: 0 auto;
  max-width: 620px;
  overflow: hidden;
  width: 100%;

  a {
    align-items: center;
    color: #111;
    display: flex;
    gap: 13px;
    min-height: 76px;
    padding: 10px 14px;
    position: relative;
    text-decoration: none;
    touch-action: manipulation;

    &:not(:last-child)::after {
      background: #dedede;
      bottom: 0;
      content: "";
      height: 1px;
      left: 70px;
      position: absolute;
      right: 0;
    }

    &::before {
      color: #b0b0b5;
      content: "›";
      font-size: 30px;
      font-weight: 300;
      order: 3;
    }

    &:active {
      background: #e9e9ee;
    }
  }

  img {
    border-radius: 9px;
    height: 44px;
    object-fit: contain;
    width: 44px;
  }

  div {
    flex: 1;
    min-width: 0;

    strong {
      display: block;
      font-size: 16px;
      font-weight: 650;
      line-height: 1.25;
    }

    span {
      color: #77777c;
      display: block;
      font-size: 14px;
      line-height: 1.25;
      margin-top: 3px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
`;

const Toolbar = styled.footer`
  align-items: center;
  backdrop-filter: blur(18px);
  background: rgb(248 248 250 / 88%);
  border-top: 1px solid rgb(0 0 0 / 8%);
  bottom: 0;
  color: #777;
  display: flex;
  font-size: 12px;
  height: calc(54px + env(safe-area-inset-bottom));
  justify-content: center;
  left: 0;
  padding-bottom: env(safe-area-inset-bottom);
  position: fixed;
  right: 0;

  span:last-child {
    color: #c99100;
    font-size: 27px;
    position: absolute;
    right: 22px;
  }
`;

const MobilePortfolio = (): React.ReactElement => (
  <MobilePage aria-label="Andrew Gu mobile portfolio">
    <Navigation>
      <nav aria-label="Notes navigation">
        <span>Folders</span>
        <span aria-label="More options">•••</span>
      </nav>
      <h1>Andrew Gu</h1>
      <Search aria-label="Search portfolio">Search</Search>
    </Navigation>
    <Links aria-label="Portfolio links">
      {links.map(({ detail, href, icon, label }) => (
        <a
          key={label}
          href={href}
          rel={href.startsWith("mailto:") ? undefined : "noreferrer"}
          target={href.startsWith("mailto:") ? undefined : "_blank"}
        >
          <Image alt="" height={44} src={icon} width={44} />
          <div>
            <strong>{label}</strong>
            <span>{detail}</span>
          </div>
        </a>
      ))}
    </Links>
    <Toolbar>
      <span>{links.length} Notes</span>
      <span aria-label="New note">□</span>
    </Toolbar>
  </MobilePage>
);

export default MobilePortfolio;
