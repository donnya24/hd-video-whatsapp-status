<script lang="ts">
  import { onDestroy } from 'svelte';
  import { processVideoToHD } from '$lib/utils/ffmpeg';

  export let onProcessComplete: (blob: Blob) => void;

  let videoFile: File | null = null;
  let videoPreview: string | null = null;
  let isProcessing = false;
  let progress = 0;
  let error: string | null = null;
  let dropzoneActive = false;
  let videoElement: HTMLVideoElement | null = null;

  const handleFileSelect = (event: Event) => {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      validateAndSetFile(input.files[0]);
    }
  };

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    dropzoneActive = true;
  };

  const handleDragLeave = (event: DragEvent) => {
    event.preventDefault();
    dropzoneActive = false;
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    dropzoneActive = false;
    
    if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
      validateAndSetFile(event.dataTransfer.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    error = null;
    
    // Validasi tipe file
    if (!file.type.startsWith('video/')) {
      error = 'File harus berupa video';
      return;
    }

    // Validasi ukuran file (maksimal 100MB)
    if (file.size > 100 * 1024 * 1024) {
      error = 'Ukuran file maksimal 100MB';
      return;
    }

    videoFile = file;
    
    // Buat preview
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }
    videoPreview = URL.createObjectURL(file);
  };

  const processVideo = async () => {
    if (!videoFile) return;

    isProcessing = true;
    progress = 0;
    error = null;

    try {
      const processedData = await processVideoToHD(videoFile, (p) => {
        progress = p;
      });

      const blob = new Blob([processedData], { type: 'video/mp4' });
      onProcessComplete(blob);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses video';
      console.error('Processing error:', err);
    } finally {
      isProcessing = false;
    }
  };

  const resetForm = () => {
    videoFile = null;
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
      videoPreview = null;
    }
    progress = 0;
    error = null;
  };

  onDestroy(() => {
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }
  });
</script>

<div class="w-full max-w-2xl mx-auto">
  {#if !videoFile}
    <!-- Upload Zone -->
    <div
      class="relative border-2 border-dashed rounded-lg p-8 transition-colors cursor-pointer
        {dropzoneActive 
          ? 'border-primary-500 bg-primary-50' 
          : 'border-gray-300 hover:border-gray-400'}"
      on:dragover={handleDragOver}
      on:dragleave={handleDragLeave}
      on:drop={handleDrop}
      on:click={() => document.getElementById('videoInput')?.click()}
    >
      <input
        id="videoInput"
        type="file"
        accept="video/*"
        class="hidden"
        on:change={handleFileSelect}
      />
      <div class="text-center">
        <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H8a4 4 0 01-4-4V12a4 4 0 014-4h12m20 0v4" 
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p class="mt-2 text-sm text-gray-600">
          {dropzoneActive ? 'Lepaskan video di sini' : 'Klik atau drag & drop video di sini'}
        </p>
        <p class="text-xs text-gray-500 mt-1">MP4, MOV, AVI (Maks. 100MB)</p>
      </div>
    </div>
  {:else}
    <!-- Preview & Processing -->
    <div class="bg-white rounded-lg shadow-lg p-6">
      <div class="mb-4">
        <h3 class="text-lg font-medium text-gray-900 mb-2">Preview Video</h3>
        <video
          bind:this={videoElement}
          src={videoPreview}
          controls
          class="w-full rounded-lg"
        />
      </div>

      {#if !isProcessing}
        <div class="flex space-x-4">
          <button
            on:click={processVideo}
            class="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            Proses ke HD
          </button>
          <button
            on:click={resetForm}
            class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Pilih Video Lain
          </button>
        </div>
      {:else}
        <div class="space-y-3">
          <div class="flex justify-between text-sm">
            <span class="text-gray-700">Memproses video...</span>
            <span class="text-gray-900 font-medium">{progress}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2.5">
            <div
              class="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
              style="width: {progress}%"
            />
          </div>
          <p class="text-xs text-gray-500 text-center">
            Proses ini mungkin memakan waktu beberapa saat tergantung ukuran video
          </p>
        </div>
      {/if}

      {#if error}
        <div class="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      {/if}
    </div>
  {/if}
</div>