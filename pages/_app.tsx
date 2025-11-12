import { type AppProps } from "next/app";
import { memo, useEffect } from "react";
import { ErrorBoundary } from "components/pages/ErrorBoundary";
import Metadata from "components/pages/Metadata";
import StyledApp from "components/pages/StyledApp";
import WelcomeModal from "components/pages/WelcomeModal";
import { FileSystemProvider } from "contexts/fileSystem";
import { MenuProvider } from "contexts/menu";
import { ProcessProvider } from "contexts/process";
import { SessionProvider } from "contexts/session";
import { ViewportProvider } from "contexts/viewport";

const App = ({ Component: Index, pageProps }: AppProps): React.ReactElement => {
  useEffect(() => {
    const suppressContextMenu = (event: MouseEvent): void => {
      event.preventDefault();
    };

    document.addEventListener("contextmenu", suppressContextMenu);

    return () => {
      document.removeEventListener("contextmenu", suppressContextMenu);
    };
  }, []);

  return (
    <ViewportProvider>
      <ProcessProvider>
        <FileSystemProvider>
          <SessionProvider>
            <ErrorBoundary>
              <Metadata />
              <StyledApp>
                <MenuProvider>
                  <Index {...pageProps} />
                </MenuProvider>
                <WelcomeModal />
              </StyledApp>
            </ErrorBoundary>
          </SessionProvider>
        </FileSystemProvider>
      </ProcessProvider>
    </ViewportProvider>
  );
};

export default memo(App);
