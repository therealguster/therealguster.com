import { join } from "path";
type FSModule = any;
type Stats = any;
type EmscriptenFileSystem = any;
type MountableFileSystem = any;
type CallbackError = (NodeJS.ErrnoException & { code?: string; path?: string }) | null;
const FileType = {} as any;
import { useEffect, useMemo, useRef, useState } from "react";
import type * as IBrowserFS from "browserfs";


import {
  ICON_CACHE,
  ICON_CACHE_EXTENSION,
  SESSION_FILE,
} from "utils/constants";
import * as BrowserFS from "public/System/BrowserFS/browserfs.min.js";
import {
  UNKNOWN_STATE_CODES,
  get9pSize,
  supportsIndexedDB,
} from "contexts/fileSystem/core";
import FileSystemConfig from "contexts/fileSystem/FileSystemConfig";
import { isExistingFile } from "components/system/Files/FileEntry/functions";

export type AsyncFS = {
  exists: (path: string) => Promise<boolean>;
  lstat: (path: string) => Promise<Stats>;
  mkdir: (path: string, overwrite?: boolean) => Promise<boolean>;
  readFile: (path: string) => Promise<Buffer>;
  readdir: (path: string) => Promise<string[]>;
  rename: (oldPath: string, newPath: string) => Promise<boolean>;
  rmdir: (path: string) => Promise<boolean>;
  stat: (path: string) => Promise<Stats>;
  unlink: (path: string) => Promise<boolean>;
  writeFile: (
    path: string,
    data: Buffer | string,
    overwrite?: boolean
  ) => Promise<boolean>;
};

const { BFSRequire, configure } = BrowserFS as typeof IBrowserFS;

export type EmscriptenFS = {
  DB_NAME: () => string;
  DB_STORE_NAME: string;
};

export type ExtendedEmscriptenFileSystem = Omit<EmscriptenFileSystem, "_FS"> & {
  _FS?: EmscriptenFS;
};

export type Mount = {
  _data?: Buffer;
  data?: Buffer;
  getName: () => string;
};

export type RootFileSystem = Omit<
  MountableFileSystem,
  "mntMap" | "mountList"
> & {
  mntMap: Record<string, Mount>;
  mountList: string[];
};

type AsyncFSModule = AsyncFS & {
  fs?: FSModule;
  rootFs?: RootFileSystem;
};

type FsQueueCall = [string, unknown[]];

const mockFsCallQueue: FsQueueCall[] = [];

const runQueuedFsCalls = (fs: FSModule): void => {
  if (mockFsCallQueue.length > 0) {
    const [name, args] = mockFsCallQueue.shift() as FsQueueCall;

    if (name in fs) {
      const fsCall = fs[name as keyof FSModule];

      if (typeof fsCall === "function") {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type, @typescript-eslint/no-unsafe-call
        (fsCall as unknown as Function)(...args);
      }
    }

    runQueuedFsCalls(fs);
  }
};

const useAsyncFs = (): AsyncFSModule => {
  const [fs, setFs] = useState<FSModule>();
  const fsRef = useRef<FSModule>(undefined);
  const [rootFs, setRootFs] = useState<RootFileSystem>();
  const asyncFs: AsyncFS = useMemo(
    () => ({
      exists: (path) =>
        new Promise((resolve) => {
          fs?.exists(path, resolve);
        }),
      lstat: (path) =>
        new Promise((resolve, reject) => {
          fs?.lstat(
            path,
            (error: CallbackError, stats: Stats = Object.create(null) as Stats) =>
              error ? reject(error) : resolve(stats)
          );
        }),
      mkdir: (path, overwrite = false) =>
        new Promise((resolve, reject) => {
          fs?.mkdir(
            path,
            { flag: overwrite ? "w" : "wx" },
            (error: CallbackError) => (error ? reject(error) : resolve(true))
          );
        }),
      readFile: (path) =>
        new Promise((resolve, reject) => {
          fs?.readFile(
            path,
            (error: CallbackError, data: Buffer = Buffer.from("")) => {
              const errorCode = error?.code;

              if (!error || (errorCode && UNKNOWN_STATE_CODES.has(errorCode))) {
                return resolve(data);
              }

              if (errorCode === "EISDIR" && rootFs?.mntMap[path]) {
                const mountData =
                  rootFs.mntMap[path]._data || rootFs.mntMap[path].data;

                if (mountData) return resolve(mountData);
              }

              return reject(error ?? new Error("Unknown readFile error"));
            }
          );
        }),
      readdir: (path) =>
        new Promise((resolve, reject) => {
          fs?.readdir(
            path,
            (error: CallbackError, data: string[] = []) =>
              error ? reject(error) : resolve(data)
          );
        }),
      rename: (oldPath, newPath) =>
        new Promise((resolve, reject) => {
          fs?.rename(
            oldPath,
            newPath,
            (renameError: CallbackError) => {
              const renameCode = renameError?.code;

              if (!renameError) {
                resolve(true);
              } else if (renameCode === "ENOTSUP") {
                fs.lstat(
                  oldPath,
                  (
                    _statsError: CallbackError,
                    stats: Stats = Object.create(null) as Stats
                  ) => {
                    if (stats.isDirectory()) {
                      reject(
                        new Error("Renaming directories is not supported.")
                      );
                    } else {
                      fs.readFile(
                        oldPath,
                        (readError: CallbackError, data?: Buffer) =>
                          fs.writeFile(
                            newPath,
                            data ?? Buffer.from(""),
                            (writeError: CallbackError) =>
                              readError || writeError
                                ? reject(
                                    readError ||
                                      writeError ||
                                      new Error("Failed to rename file.")
                                  )
                                : resolve(false)
                          )
                      );
                    }
                  }
                );
              } else if (renameCode === "EISDIR") {
                rootFs?.umount(oldPath);
                asyncFs.rename(oldPath, newPath).then(resolve, reject);
              } else if (renameCode && UNKNOWN_STATE_CODES.has(renameCode)) {
                resolve(false);
              } else {
                reject(renameError ?? new Error("Unknown rename error"));
              }
            }
          );
        }),
      rmdir: (path) =>
        new Promise((resolve, reject) => {
          fs?.rmdir(
            path,
            (error: CallbackError) => (error ? reject(error) : resolve(true))
          );
        }),
      stat: (path) =>
        new Promise((resolve, reject) => {
          fs?.stat(
            path,
            (error: CallbackError, stats: Stats = Object.create(null) as Stats) => {
              const statErrorCode = error?.code;

              if (statErrorCode && !UNKNOWN_STATE_CODES.has(statErrorCode)) {
                return reject(error);
              }

              if (error && !statErrorCode) {
                return reject(error);
              }

              if (error) {
                return resolve(Object.assign(stats || {}, { size: -1 }));
              }

              return resolve(
                stats.size === -1 && isExistingFile(stats)
                  ? Object.assign(stats, {
                      size: get9pSize(path),
                      mode: stats.mode,
                      atimeMs:
                        stats.atimeMs ?? stats.atime?.getTime() ?? Date.now(),
                      mtimeMs:
                        stats.mtimeMs ?? stats.mtime?.getTime() ?? Date.now(),
                      ctimeMs:
                        stats.ctimeMs ?? stats.ctime?.getTime() ?? Date.now(),
                      birthtimeMs:
                        (stats as any).birthtimeMs ??
                        stats.birthtime?.getTime() ??
                        Date.now(),
                    })
                  : stats
              );
            }
          );
        }),
      unlink: (path) =>
        new Promise((resolve, reject) => {
          fs?.unlink(path, (error: CallbackError) => {
            const unlinkCode = error?.code;

            if (unlinkCode && !UNKNOWN_STATE_CODES.has(unlinkCode)) {
              return reject(error);
            }

            if (error && !unlinkCode) {
              return reject(error);
            }

            return resolve(!error);
          });
        }),
      writeFile: (path, data, overwrite = false) =>
        new Promise((resolve, reject) => {
          fs?.writeFile(
            path,
            data,
            { flag: overwrite ? "w" : "wx" },
            (error: CallbackError) => {
              const errorCode = error?.code;

              if (error && (!overwrite || errorCode !== "EEXIST")) {
                if (errorCode === "ENOENT" && error?.path === "/") {
                  import("contexts/fileSystem/functions").then(
                    ({ resetStorage }) =>
                      resetStorage(rootFs).finally(() =>
                        window.location.reload()
                      )
                  );
                }

                reject(error ?? new Error("Unknown writeFile error"));
                return;
              }

              resolve(!error);

              try {
                if (path !== SESSION_FILE) {
                  const cachedIconPath = join(
                    ICON_CACHE,
                    `${path}${ICON_CACHE_EXTENSION}`
                  );

                  fs?.exists(
                    cachedIconPath,
                    (exists: boolean) => exists && fs?.unlink(cachedIconPath)
                  );
                }
              } catch {
                // Ignore icon cache issues
              }
            }
          );
        }),
    }),
    [fs, rootFs]
  );

  useEffect(() => {
    if (!fs) {
      const queueFsCall =
        (name: string) =>
        (...args: unknown[]) => {
          if (fsRef.current) {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type, @typescript-eslint/no-unsafe-call
            (fsRef.current[name as keyof FSModule] as unknown as Function)(
              ...args
            );
          } else mockFsCallQueue.push([name, args]);
        };

      setFs({
        exists: queueFsCall("exists"),
        lstat: queueFsCall("lstat"),
        mkdir: queueFsCall("mkdir"),
        readFile: queueFsCall("readFile"),
        readdir: queueFsCall("readdir"),
        rename: queueFsCall("rename"),
        rmdir: queueFsCall("rmdir"),
        stat: queueFsCall("stat"),
        unlink: queueFsCall("unlink"),
        writeFile: queueFsCall("writeFile"),
      } as Partial<FSModule> as FSModule);
    } else if ("getRootFS" in fs) {
      runQueuedFsCalls(fs);
    } else {
      const setupFs = (writeToIndexedDB: boolean): void =>
        configure(FileSystemConfig(!writeToIndexedDB), () => {
          const loadedFs = BFSRequire("fs") as FSModule & {
            getRootFS: () => unknown;
          };

          fsRef.current = loadedFs;
          setFs(loadedFs);
          setRootFs(loadedFs.getRootFS() as RootFileSystem);
        });

      supportsIndexedDB().then(setupFs);
    }
  }, [fs]);

  return useMemo(
    () => ({
      ...asyncFs,
      fs,
      rootFs,
    }),
    [asyncFs, fs, rootFs]
  );
};

export default useAsyncFs;
