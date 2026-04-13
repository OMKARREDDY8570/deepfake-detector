// API Configuration
const API_URL = "http://127.0.0.1:8000/analyze";

// DOM Elements
const uploadZone = document.getElementById("uploadZone");
const fileInput = document.getElementById("fileInput");
const fileDisplay = document.getElementById("fileDisplay");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");
const clearBtn = document.getElementById("clearBtn");
const errorMessage = document.getElementById("errorMessage");
const analyzeBtn = document.getElementById("analyzeBtn");
const progressSection = document.getElementById("progressSection");
const progressText = document.getElementById("progressText");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");
const progressShimmer = document.getElementById("progressShimmer");
const connectionError = document.getElementById("connectionError");
const connectionErrorText = document.getElementById("connectionErrorText");
const verdictSection = document.getElementById("verdictSection");
const verdictIcon = document.getElementById("verdictIcon");
const verdictText = document.getElementById("verdictText");
const verdictSubtext = document.getElementById("verdictSubtext");
const confidencePercent = document.getElementById("confidencePercent");
const confidenceFill = document.getElementById("confidenceFill");
const warningBox = document.getElementById("warningBox");
const resetBtn = document.getElementById("resetBtn");

// State
let selectedFile = null;
let isProcessing = false;

// Helper Functions
function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateFile(file) {
  if (!file.type.includes("video/mp4") && !file.name.toLowerCase().endsWith(".mp4")) {
    showError("Only MP4 video files are accepted");
    return false;
  }
  hideError();
  return true;
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
}

function hideError() {
  errorMessage.classList.add("hidden");
}

function setFile(file) {
  selectedFile = file;
  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);
  uploadZone.classList.add("hidden");
  fileDisplay.classList.remove("hidden");
  analyzeBtn.classList.remove("hidden");
}

function clearFile() {
  selectedFile = null;
  fileInput.value = "";
  fileDisplay.classList.add("hidden");
  uploadZone.classList.remove("hidden");
  analyzeBtn.classList.add("hidden");
  hideError();
}

function resetAll() {
  selectedFile = null;
  isProcessing = false;
  fileInput.value = "";
  
  // Reset visibility
  uploadZone.classList.remove("hidden", "disabled");
  fileDisplay.classList.add("hidden");
  analyzeBtn.classList.add("hidden");
  progressSection.classList.add("hidden");
  connectionError.classList.add("hidden");
  verdictSection.classList.add("hidden");
  resetBtn.classList.add("hidden");
  warningBox.classList.add("hidden");
  
  // Reset progress
  progressFill.style.width = "0%";
  progressFill.classList.remove("analyzing");
  progressShimmer.classList.remove("hidden");
  
  hideError();
}

function updateProgress(percent, text) {
  progressPercent.textContent = `${Math.round(percent)}%`;
  progressFill.style.width = `${percent}%`;
  if (text) {
    progressText.textContent = text;
  }
}

function getConfidenceLevel(confidence) {
  if (confidence >= 0.8) return "High";
  if (confidence >= 0.5) return "Medium";
  return "Low";
}

function showVerdict(verdict, confidence) {
  const isDeepfake = verdict.toLowerCase().includes("deepfake");
  const confidenceValue = Math.round(confidence * 100);
  
  // Set verdict styling
  verdictSection.classList.remove("authentic", "deepfake");
  verdictSection.classList.add(isDeepfake ? "deepfake" : "authentic");
  
  // Set icon
  if (isDeepfake) {
    verdictIcon.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>
        <path d="m14.5 9-5 5"/>
        <path d="m9.5 9 5 5"/>
      </svg>
    `;
  } else {
    verdictIcon.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>
        <path d="m9 12 2 2 4-4"/>
      </svg>
    `;
  }
  
  // Set text
  verdictText.textContent = verdict;
  verdictSubtext.textContent = `Analysis complete • ${getConfidenceLevel(confidence)} confidence detection`;
  
  // Set confidence bar
  confidencePercent.textContent = `${confidenceValue}%`;
  confidenceFill.style.width = `${confidenceValue}%`;
  
  // Show warning if deepfake
  if (isDeepfake) {
    warningBox.classList.remove("hidden");
  } else {
    warningBox.classList.add("hidden");
  }
  
  verdictSection.classList.remove("hidden");
}

// Event Handlers
uploadZone.addEventListener("click", () => {
  if (!isProcessing) {
    fileInput.click();
  }
});

fileInput.addEventListener("change", (e) => {
  const files = e.target.files;
  if (files && files.length > 0) {
    const file = files[0];
    if (validateFile(file)) {
      setFile(file);
    }
  }
});

uploadZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (!isProcessing) {
    uploadZone.classList.add("drag-over");
  }
});

uploadZone.addEventListener("dragleave", (e) => {
  e.preventDefault();
  e.stopPropagation();
  uploadZone.classList.remove("drag-over");
});

uploadZone.addEventListener("drop", (e) => {
  e.preventDefault();
  e.stopPropagation();
  uploadZone.classList.remove("drag-over");
  
  if (isProcessing) return;
  
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    const file = files[0];
    if (validateFile(file)) {
      setFile(file);
    }
  }
});

clearBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (!isProcessing) {
    clearFile();
  }
});

analyzeBtn.addEventListener("click", async () => {
  if (!selectedFile || isProcessing) return;
  
  isProcessing = true;
  
  // Disable interactions
  uploadZone.classList.add("disabled");
  clearBtn.style.display = "none";
  analyzeBtn.classList.add("hidden");
  connectionError.classList.add("hidden");
  progressSection.classList.remove("hidden");
  
  // Simulate upload progress
  let progress = 0;
  const uploadInterval = setInterval(() => {
    progress += Math.random() * 10;
    if (progress >= 40) {
      progress = 40;
      clearInterval(uploadInterval);
    }
    updateProgress(progress, "Uploading video...");
  }, 200);
  
  // Wait a bit for upload simulation
  await new Promise(resolve => setTimeout(resolve, 1000));
  clearInterval(uploadInterval);
  updateProgress(40, "Analyzing for deepfakes...");
  progressFill.classList.add("analyzing");
  
  // Simulate analysis progress
  const analyzeInterval = setInterval(() => {
    progress += Math.random() * 8;
    if (progress >= 85) {
      progress = 85;
      clearInterval(analyzeInterval);
    }
    updateProgress(progress);
  }, 300);
  
  try {
    const formData = new FormData();
    formData.append("file", selectedFile);
    
    const response = await fetch(API_URL, {
      method: "POST",
      body: formData
    });
    
    clearInterval(analyzeInterval);
    
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Complete progress
    progressFill.classList.remove("analyzing");
    progressShimmer.classList.add("hidden");
    updateProgress(100, "Analysis complete");
    
    // Show verdict after a brief delay
    setTimeout(() => {
      showVerdict(data.verdict, data.confidence);
      resetBtn.classList.remove("hidden");
    }, 500);
    
  } catch (err) {
    clearInterval(analyzeInterval);
    progressSection.classList.add("hidden");
    
    let errorMsg = "An unexpected error occurred";
    if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
      errorMsg = "Cannot connect to backend. Make sure the FastAPI server is running on http://127.0.0.1:8000";
    } else {
      errorMsg = err.message;
    }
    
    connectionErrorText.textContent = errorMsg;
    connectionError.classList.remove("hidden");
    resetBtn.classList.remove("hidden");
  }
  
  isProcessing = false;
});

resetBtn.addEventListener("click", resetAll);

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  resetAll();
});
