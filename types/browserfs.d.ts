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
  export interface EmscriptenBinding {
    Create: (
      options: { FS: unknown },
      callback: BFSCallback<unknown>
    ) => void;
  }

  export interface HttpRequestBinding {
    Create: (
      options: { baseUrl?: string; index: unknown },
      callback: BFSCallback<unknown>
    ) => void;
  }

  export interface IsoFsBinding {
    Create: (
      options: { data: ArrayBuffer | Buffer },
      callback: BFSCallback<unknown>
    ) => void;
  }

  export interface ZipFsBinding {
    Create: (
      options: { zipData: ArrayBuffer | Buffer },
      callback: BFSCallback<unknown>
    ) => void;
  }

  export const FileSystem: {
    Emscripten?: EmscriptenBinding;
    HTTPRequest?: HttpRequestBinding;
    IsoFS?: IsoFsBinding;
    ZipFS?: ZipFsBinding;
    [key: string]: unknown;
  };

  const BrowserFS: {
    BFSRequire: typeof BFSRequire;
    configure: typeof configure;
    FileSystem: typeof FileSystem;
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
