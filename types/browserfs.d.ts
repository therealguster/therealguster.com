declare module "browserfs" {
  export type FileSystemConfiguration = Record<string, unknown>;
  export type BFSCallback<T = unknown> = (
    error?: NodeJS.ErrnoException | null,
    result?: T
  ) => void;

  export const BFSRequire: (module: string) => unknown;
  export const configure: (
    config: FileSystemConfiguration,
    callback: (error?: NodeJS.ErrnoException | null) => void
  ) => void;

  const BrowserFS: {
    BFSRequire: typeof BFSRequire;
    configure: typeof configure;
  };

  export default BrowserFS;
}

declare module "browserfs/dist/node/core/file_system" {
  export type BFSCallback<T = unknown> = (
    error?: NodeJS.ErrnoException | null,
    result?: T
  ) => void;
  export type FileSystem = Record<string, unknown>;
}
