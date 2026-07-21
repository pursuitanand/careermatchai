"use client";

import { useEffect, useRef, useState } from "react";
import { Video, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function WebcamPreview() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setEnabled(false);
  };

  const startStream = async (deviceId?: string) => {
    setError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        "Camera access isn't available here. Browsers only allow it over HTTPS or on localhost — if you're on a " +
          "LAN/network address, open the app via http://localhost:3000 instead."
      );
      return;
    }

    // Stop whatever's currently running before switching devices, so only
    // one camera is ever active (and its indicator light) at a time.
    streamRef.current?.getTracks().forEach((track) => track.stop());

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: deviceId ? { deviceId: { exact: deviceId } } : true,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setEnabled(true);

      // Device labels are blank until permission has been granted at least
      // once, so (re)enumerate now that we have it, to populate the picker.
      const mediaDevices = await navigator.mediaDevices.enumerateDevices();
      setDevices(mediaDevices.filter((d) => d.kind === "videoinput"));

      const activeDeviceId = stream.getVideoTracks()[0]?.getSettings().deviceId;
      if (activeDeviceId) setSelectedDeviceId(activeDeviceId);
    } catch (err) {
      const reason = err instanceof DOMException ? err.name : "unknown error";
      setError(`Couldn't access the camera (${reason}). Check your browser's site permissions and try again.`);
    }
  };

  useEffect(() => () => stopStream(), []);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Webcam practice</CardTitle>
        <Button variant="outline" size="sm" onClick={enabled ? stopStream : () => startStream(selectedDeviceId || undefined)}>
          {enabled ? (
            <>
              <VideoOff className="mr-1.5 h-4 w-4" />
              Disable camera
            </>
          ) : (
            <>
              <Video className="mr-1.5 h-4 w-4" />
              Enable camera
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {error && <p className="text-sm text-destructive">{error}</p>}

        {enabled && devices.length > 1 && (
          <div className="space-y-1.5">
            <Label className="text-xs">Camera</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={selectedDeviceId}
              onChange={(e) => {
                setSelectedDeviceId(e.target.value);
                startStream(e.target.value);
              }}
            >
              {devices.map((d, i) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Camera ${i + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}

        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={cn("aspect-video w-full rounded-md border bg-black object-cover", !enabled && "hidden")}
        />
        {!enabled && !error && (
          <p className="text-sm text-muted-foreground">
            Optional — preview yourself while practicing. Nothing is recorded, uploaded, or stored; the stream
            stops the moment you disable it or leave this page.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
