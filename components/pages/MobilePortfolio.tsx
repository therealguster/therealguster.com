import styled from "styled-components";

const folders = [
  { href: "https://www.instagram.com/klangersmedia/", label: "Instagram" },
  { href: "https://www.youtube.com/@andrewg6031", label: "YouTube" },
  {
    href: "https://www.linkedin.com/in/andrew-gu-b32348372/",
    label: "LinkedIn",
  },
  { href: "https://competopia.ai", label: "Competopia" },
  { href: "https://theklangers.com", label: "Klangers" },
  { href: "mailto:klangersmedia@gmail.com", label: "Email" },
];

const MobilePage = styled.main`
  background: #000;
  color: #f5f5f7;
  display: none;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI",
    sans-serif;
  inset: 0;
  min-height: 100dvh;
  overflow-y: auto;
  padding: max(18px, env(safe-area-inset-top)) 20px
    calc(94px + env(safe-area-inset-bottom));
  position: fixed;

  @media (width <= 760px) {
    display: block;
  }
`;

const Header = styled.header`
  margin: 0 auto 24px;
  max-width: 620px;

  nav {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-bottom: 32px;
  }

  button {
    align-items: center;
    background: #1c1c1e;
    border-radius: 999px;
    color: #f5f5f7;
    display: flex;
    font: inherit;
    height: 48px;
    justify-content: center;
    padding: 0 19px;
  }

  button:first-child {
    font-size: 25px;
    padding: 0;
    width: 48px;
  }

  h1 {
    font-size: 38px;
    letter-spacing: -0.035em;
    line-height: 1;
  }
`;

const Content = styled.div`
  margin: 0 auto;
  max-width: 620px;
`;

const Section = styled.section`
  margin-bottom: 34px;

  h2 {
    font-size: 24px;
    letter-spacing: -0.02em;
    margin: 0 0 13px;
  }
`;

const Group = styled.div`
  background: #1c1c1e;
  border-radius: 22px;
  overflow: hidden;
  padding: 0 16px;
`;

const Row = styled.a`
  align-items: center;
  color: #f5f5f7;
  display: flex;
  gap: 14px;
  min-height: 68px;
  position: relative;
  text-decoration: none;
  touch-action: manipulation;

  &:not(:last-child)::after {
    background: #38383a;
    bottom: 0;
    content: "";
    height: 1px;
    left: 48px;
    position: absolute;
    right: 0;
  }

  &:active {
    opacity: 60%;
  }

  strong {
    flex: 1;
    font-size: 17px;
    font-weight: 450;
  }

  small {
    color: #8e8e93;
    font-size: 17px;
  }

  > span:last-child {
    color: #636366;
    font-size: 29px;
    font-weight: 300;
    line-height: 1;
  }
`;

const StaticRow = styled(Row).attrs({ as: "div" })``;

const FolderIcon = styled.span`
  border: 2px solid #e0aa00;
  border-radius: 3px;
  height: 19px;
  position: relative;
  width: 29px;

  &::before {
    border: 2px solid #e0aa00;
    border-bottom: 0;
    border-radius: 3px 3px 0 0;
    content: "";
    height: 5px;
    left: 1px;
    position: absolute;
    top: -7px;
    width: 12px;
  }
`;

const QuickIcon = styled.span`
  border: 2px solid #e0aa00;
  border-radius: 4px;
  color: #e0aa00;
  font-size: 16px;
  font-style: italic;
  height: 28px;
  line-height: 22px;
  text-align: center;
  width: 30px;
`;

const SharedIcon = styled.span`
  border: 2px solid #e0aa00;
  border-radius: 50%;
  height: 28px;
  position: relative;
  width: 28px;

  &::after {
    background: #e0aa00;
    border-radius: 50% 50% 42% 42%;
    content: "";
    height: 12px;
    left: 5px;
    position: absolute;
    top: 7px;
    width: 14px;
  }
`;

const Toolbar = styled.footer`
  align-items: center;
  bottom: calc(12px + env(safe-area-inset-bottom));
  display: flex;
  gap: 14px;
  left: 20px;
  position: fixed;
  right: 20px;

  div {
    align-items: center;
    background: #1c1c1e;
    border: 1px solid #2c2c2e;
    border-radius: 999px;
    color: #8e8e93;
    display: flex;
    flex: 1;
    font-size: 17px;
    gap: 10px;
    height: 52px;
    padding: 0 18px;
  }

  div::before {
    content: "⌕";
    font-size: 27px;
    transform: rotate(-20deg);
  }

  button {
    background: #1c1c1e;
    border: 1px solid #2c2c2e;
    border-radius: 50%;
    color: #f5f5f7;
    font-size: 24px;
    height: 52px;
    width: 52px;
  }
`;

const MobilePortfolio = (): React.ReactElement => (
  <MobilePage aria-label="Andrew Gu mobile portfolio">
    <Header>
      <nav aria-label="Folder actions">
        <button aria-label="New folder" type="button">
          ▣
        </button>
        <button type="button">Edit</button>
      </nav>
      <h1>Folders</h1>
    </Header>

    <Content>
      <Section aria-label="Pinned folders">
        <Group>
          <StaticRow>
            <QuickIcon>⌁</QuickIcon>
            <strong>Quick Notes</strong>
            <small>6</small>
            <span>›</span>
          </StaticRow>
          <StaticRow>
            <SharedIcon />
            <strong>Shared</strong>
            <small>0</small>
            <span>›</span>
          </StaticRow>
        </Group>
      </Section>

      <Section>
        <h2>iCloud</h2>
        <Group>
          {folders.map(({ href, label }) => (
            <Row
              key={label}
              href={href}
              rel={href.startsWith("mailto:") ? undefined : "noreferrer"}
              target={href.startsWith("mailto:") ? undefined : "_blank"}
            >
              <FolderIcon />
              <strong>{label}</strong>
              <small>1</small>
              <span>›</span>
            </Row>
          ))}
        </Group>
      </Section>
    </Content>

    <Toolbar>
      <div>Search</div>
      <button aria-label="New note" type="button">
        □
      </button>
    </Toolbar>
  </MobilePage>
);

export default MobilePortfolio;
