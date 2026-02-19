<script lang="ts">
  import { onMount } from 'svelte';
  import VideoProcessor from '$lib/components/VideoProcessor.svelte';
  import { getFFmpeg } from '$lib/utils/ffmpeg';

  let processedVideoBlob: Blob | null = null;
  let downloadUrl: string | null = null;
  let isLoading = true;
  let loadError: string | null = null;
  let showSuccess = false;

  onMount(async () => {
    try {
      // Preload FFmpeg saat halaman dimuat
      await getFFmpeg();
      isLoading = false;
    } catch (err) {
      loadError = err instanceof Error ? err.message : 'Gagal memuat FFmpeg';
      isLoading = false;
      console.error('FFmpeg load error:', err);
    }
  });

  const handleProcessComplete = (blob: Blob) => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
    }
    
    processedVideoBlob = blob;
    downloadUrl = URL.createObjectURL(blob);
    showSuccess = true;
    
    // Auto download
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `hd-status-${new Date().getTime()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Hide success message after 5 seconds
    setTimeout(() => {
      showSuccess = false;
    }, 5000);
  };

  const downloadAgain = () => {
    if (downloadUrl) {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `hd-status-${new Date().getTime()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
</script>

<div class="min-h-screen bg-gradient-to-br from-primary-50 to-purple-50">
  <div class="container mx-auto px-4 py-12">
    <!-- Header -->
    <div class="text-center mb-12">
      <h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
        Video to HD Status WhatsApp
      </h1>
      <p class="text-lg text-gray-600 max-w-2xl mx-auto">
        Konversi video Anda menjadi kualitas HD 1080x1920 untuk Status WhatsApp 
        dengan kualitas terbaik menggunakan FFmpeg di browser
      </p>
    </div>

    <!-- Main Content -->
    {#if isLoading}
      <div class="flex justify-center items-center py-12">
        <div class="text-center">
          <div class="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p class="text-gray-600">Memuat FFmpeg...</p>
          <p class="text-sm text-gray-500 mt-2">Inisialisasi video processor</p>
        </div>
      </div>
    {:else if loadError}
      <div class="max-w-md mx-auto bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <svg class="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <p class="text-red-700 mb-2 font-medium">⚠️ Gagal Memuat FFmpeg</p>
        <p class="text-sm text-red-600 mb-4">
          {loadError}
        </p>
        <p class="text-xs text-gray-500">
          Pastikan browser Anda mendukung SharedArrayBuffer dan halaman dimuat dengan header COOP/COEP yang benar.
          <br />Chrome 92+, Firefox 90+, Edge 92+ direkomendasikan.
        </p>
        <button
          on:click={() => window.location.reload()}
          class="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
        >
          Muat Ulang Halaman
        </button>
      </div>
    {:else}
      <div class="bg-white rounded-xl shadow-xl p-6 md:p-8">
        <VideoProcessor onProcessComplete={handleProcessComplete} />
      </div>
    {/if}

    <!-- Features -->
    <div class="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
      <div class="text-center">
        <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 class="font-medium text-gray-900 mb-2">Private & Aman</h3>
        <p class="text-sm text-gray-600">Video diproses sepenuhnya di browser. File tidak dikirim ke server.</p>
      </div>
      <div class="text-center">
        <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 class="font-medium text-gray-900 mb-2">Kualitas HD</h3>
        <p class="text-sm text-gray-600">Output 1080x1920 dengan CRF 18 untuk kualitas terbaik.</p>
      </div>
      <div class="text-center">
        <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 class="font-medium text-gray-900 mb-2">Cepat & Mudah</h3>
        <p class="text-sm text-gray-600">Proses cepat dengan progress bar real-time.</p>
      </div>
    </div>

    <!-- Success Notification -->
    {#if showSuccess}
      <div class="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2 animate-fade-in-up">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
        </svg>
        <span>Video berhasil diproses! Download dimulai...</span>
      </div>
    {/if}

    <!-- Floating Download Button -->
    {#if processedVideoBlob}
      <div class="fixed bottom-6 right-6 animate-fade-in">
        <button
          on:click={downloadAgain}
          class="bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>Download Lagi</span>
        </button>
      </div>
    {/if}
  </div>
</div>

<style>
  @keyframes fade-in-up {
    from {
      opacity: 0;
      transform: translate(-50%, 1rem);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }
  
  .animate-fade-in-up {
    animation: fade-in-up 0.3s ease-out;
  }
  
  .animate-fade-in {
    animation: fade-in 0.3s ease-out;
  }
  
  @keyframes fade-in {
    from {
      opacity: 0;
      transform: translateY(1rem);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>