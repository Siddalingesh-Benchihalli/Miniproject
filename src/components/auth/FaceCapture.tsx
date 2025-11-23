
'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Camera, CameraOff, CircleDotDashed } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

interface FaceCaptureProps {
  onCapture: (imageDataUrl: string) => void;
}

export default function FaceCapture({ onCapture }: FaceCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw the current video frame onto the canvas
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

        // Get the image data URL from the canvas
        const imageDataUrl = canvas.toDataURL('image/png');
        onCapture(imageDataUrl);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full max-w-lg rounded-lg border bg-muted overflow-hidden">
        {hasCameraPermission === null && (
            <div className="flex flex-col items-center justify-center p-4 aspect-video">
                <CircleDotDashed className="h-12 w-12 text-muted-foreground animate-spin mb-4" />
                <p className="text-muted-foreground">Requesting camera access...</p>
            </div>
        )}

        <video
          ref={videoRef}
          className={`w-full aspect-video rounded-md transform -scale-x-100 ${hasCameraPermission === false ? 'hidden' : ''}`}
          autoPlay
          muted
          playsInline
        />

        {hasCameraPermission === false && (
          <div className="flex flex-col items-center justify-center p-4 aspect-video">
            <Alert variant="destructive">
              <CameraOff className="h-4 w-4" />
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Please allow camera access in your browser settings to use this feature.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <Button onClick={handleCapture} disabled={!hasCameraPermission}>
        <Camera className="mr-2 h-4 w-4" />
        Take Picture
      </Button>
    </div>
  );
}
