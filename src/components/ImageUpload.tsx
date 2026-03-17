import React, { useRef, useState } from "react";
import { Camera, Upload, X } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface ImageUploadProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  className?: string;
}

export function ImageUpload({ onImageSelected, className }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
        onImageSelected(base64, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setIsCameraOpen(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(videoRef.current, 0, 0);
      const base64 = canvas.toDataURL("image/jpeg");
      setPreview(base64);
      onImageSelected(base64, "image/jpeg");
      stopCamera();
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach((track) => track.stop());
    setIsCameraOpen(false);
  };

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      {!preview && !isCameraOpen && (
        <div className="flex gap-4">
          <button
            onClick={startCamera}
            className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-emerald-500 rounded-2xl bg-emerald-50/50 hover:bg-emerald-50 transition-colors text-emerald-600"
          >
            <Camera className="w-8 h-8 mb-2" />
            <span className="text-sm font-medium">Take Photo</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-emerald-500 rounded-2xl bg-emerald-50/50 hover:bg-emerald-50 transition-colors text-emerald-600"
          >
            <Upload className="w-8 h-8 mb-2" />
            <span className="text-sm font-medium">Upload</span>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </button>
        </div>
      )}

      {isCameraOpen && (
        <div className="relative w-full max-w-md aspect-video bg-black rounded-2xl overflow-hidden shadow-xl">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
            <button
              onClick={capturePhoto}
              className="w-16 h-16 bg-white rounded-full border-4 border-emerald-500 flex items-center justify-center shadow-lg active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 bg-emerald-500 rounded-full" />
            </button>
            <button
              onClick={stopCamera}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {preview && !isCameraOpen && (
        <div className="relative w-full max-w-md aspect-video rounded-2xl overflow-hidden shadow-xl border-2 border-emerald-500">
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          <button
            onClick={() => {
              setPreview(null);
              onImageSelected("", "");
            }}
            className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
