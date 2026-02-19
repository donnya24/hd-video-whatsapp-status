// @ts-ignore
import { FFmpeg } from "@ffmpeg/ffmpeg";
// @ts-ignore
import { fetchFile, toBlobURL } from "@ffmpeg/util";

let ffmpegInstance: any = null;
let loaded = false;

interface ProgressEvent {
  progress: number;
}

export async function getFFmpeg() {
  if (!ffmpegInstance) {
    ffmpegInstance = new FFmpeg();
  }

  if (!loaded) {
    try {
      const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";

      await ffmpegInstance.load({
        coreURL: await toBlobURL(
          `${baseURL}/ffmpeg-core.js`,
          "text/javascript",
        ),
        wasmURL: await toBlobURL(
          `${baseURL}/ffmpeg-core.wasm`,
          "application/wasm",
        ),
      });

      loaded = true;
      console.log("FFmpeg loaded successfully");
    } catch (error) {
      console.error("Failed to load FFmpeg:", error);
      throw error;
    }
  }

  return ffmpegInstance;
}

export async function processVideoToHD(
  file: File,
  onProgress: (progress: number) => void,
): Promise<Uint8Array> {
  const ffmpeg = await getFFmpeg();

  // Listen to progress events
  ffmpeg.on("progress", ({ progress }: ProgressEvent) => {
    onProgress(Math.round(progress * 100));
  });

  // Write input file to FFmpeg virtual filesystem
  const inputFileName = "input.mp4";
  const outputFileName = "output.mp4";

  try {
    ffmpeg.writeFile(inputFileName, await fetchFile(file));

    // Execute FFmpeg command for HD conversion with padding
    await ffmpeg.exec([
      "-i",
      inputFileName,
      "-vf",
      "scale=1080:1920:force_original_aspect_ratio=increase,pad=1080:1920:(ow-iw)/2:(oh-ih)/2",
      "-c:v",
      "libx264",
      "-crf",
      "18",
      "-preset",
      "slow",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      outputFileName,
    ]);

    // Read output file
    const data = await ffmpeg.readFile(outputFileName);

    return data as Uint8Array;
  } finally {
    // Cleanup
    try {
      ffmpeg.deleteFile(inputFileName);
      ffmpeg.deleteFile(outputFileName);
    } catch (error) {
      console.warn("Cleanup error:", error);
    }
  }
}
