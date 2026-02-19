// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
  namespace App {
    // interface Error {}
    // interface Locals {}
    // interface PageData {}
    // interface PageState {}
    // interface Platform {}
  }
}

// FFmpeg types
declare module "@ffmpeg/ffmpeg" {
  export class FFmpeg {
    constructor();
    load(options: { coreURL: string; wasmURL: string }): Promise<void>;
    on(event: "progress", callback: (data: { progress: number }) => void): void;
    writeFile(path: string, data: Uint8Array): void;
    readFile(path: string): Promise<Uint8Array>;
    deleteFile(path: string): void;
    exec(args: string[]): Promise<void>;
  }
}

declare module "@ffmpeg/util" {
  export function fetchFile(file: File | string | Blob): Promise<Uint8Array>;
  export function toBlobURL(url: string, type: string): Promise<string>;
}

export {};
