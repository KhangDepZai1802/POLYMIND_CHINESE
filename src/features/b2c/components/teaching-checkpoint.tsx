"use client";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { Camera, ChevronDown, ImageUp } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import {
  teachingPhotoTicket,
  recordTeachingCheckpoint,
  reverseGeocodeCheckpoint,
} from "@/features/b2c/server/teaching-actions";
import { shiftPhotoTicket, recordShiftCheckpoint } from "@/features/b2c/server/work-shift-actions";

type CheckpointLocation = {
  latitude: number;
  longitude: number;
  accuracy: number;
  address?: string | null;
};

// iPhone (nhất là trình duyệt trong Zalo/Facebook) có thể không gọi lại callback
// nào, nên mọi bước chờ đều phải có hạn riêng thay vì để màn hình xoay mãi.
function withTimeout<T>(
  work: PromiseLike<T>,
  ms: number,
  message: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    work,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

const LOCATION_DENIED =
  "Trình duyệt đang chặn vị trí. Hãy cho phép truy cập vị trí cho trang này rồi bấm Thử lại.";
const LOCATION_FAILED =
  "Không lấy được vị trí. Hãy bật định vị, mở trang bằng Safari hoặc Chrome (không mở trong Zalo) rồi bấm Thử lại.";

function locate(options: PositionOptions): Promise<CheckpointLocation> {
  return withTimeout(
    new Promise<CheckpointLocation>((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(
        ({ coords }) =>
          resolve({
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: coords.accuracy,
          }),
        (error) =>
          reject(
            new Error(error?.code === 1 ? LOCATION_DENIED : LOCATION_FAILED),
          ),
        options,
      ),
    ),
    // `timeout` của trình duyệt không tính lúc chờ hộp thoại xin quyền.
    (options.timeout ?? 0) + 5000,
    LOCATION_FAILED,
  );
}

async function currentLocation(): Promise<CheckpointLocation> {
  if (!navigator.geolocation)
    throw new Error("Thiết bị không hỗ trợ lấy vị trí.");
  try {
    return await locate({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });
  } catch (e) {
    if (e instanceof Error && e.message === LOCATION_DENIED) throw e;
    // GPS yếu trong nhà: thử lại bằng định vị Wi-Fi/mạng.
    return locate({
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 60000,
    });
  }
}

const NETWORK_SLOW = "Mạng quá chậm hoặc bị ngắt. Vui lòng thử lại.";
const PHOTO_FAILED = "Không đọc được ảnh. Vui lòng chụp lại hoặc chọn ảnh khác.";

type DecodedPhoto = {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
};

async function decodePhoto(file: File): Promise<DecodedPhoto> {
  let abandoned = false;
  try {
    const decoding = createImageBitmap(file);
    void decoding.then(
      (late) => {
        if (abandoned) late.close();
      },
      () => undefined,
    );
    const bitmap = await withTimeout(decoding, 8000, PHOTO_FAILED);
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      release: () => bitmap.close(),
    };
  } catch {
    abandoned = true;
  }
  // Safari có thể lỗi hoặc treo createImageBitmap với ảnh camera; thẻ img thì đọc được.
  const url = URL.createObjectURL(file);
  try {
    const image = document.createElement("img");
    await withTimeout(
      new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error(PHOTO_FAILED));
        image.src = url;
      }),
      15000,
      PHOTO_FAILED,
    );
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      release: () => URL.revokeObjectURL(url),
    };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

async function stampPhoto(
  file: File,
  location: CheckpointLocation,
  kind: "in" | "out",
) {
  const image = await decodePhoto(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Không xử lý được ảnh trên thiết bị này.");
  context.drawImage(image.source, 0, 0, canvas.width, canvas.height);
  image.release();
  const fontSize = Math.max(18, Math.round(canvas.width / 38));
  const lines = [
    `${kind === "in" ? "CHECK-IN" : "CHECK-OUT"} · ${new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "medium" }).format(new Date())}`,
    location.address
      ? `ĐỊA ĐIỂM · ${location.address}`
      : `VỊ TRÍ · ${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)} · ±${Math.round(location.accuracy)} m`,
  ];
  context.font = `600 ${fontSize}px sans-serif`;
  const padding = Math.round(fontSize * 0.7);
  const lineHeight = Math.round(fontSize * 1.35);
  const boxHeight = lineHeight * lines.length + padding * 2;
  context.fillStyle = "rgba(0,0,0,0.68)";
  context.fillRect(0, canvas.height - boxHeight, canvas.width, boxHeight);
  context.fillStyle = "white";
  const fittedLines = lines.map((line) => {
    let fitted = line;
    while (
      fitted.length > 1 &&
      context.measureText(`${fitted}…`).width > canvas.width - padding * 2
    )
      fitted = fitted.slice(0, -1);
    return fitted === line ? line : `${fitted}…`;
  });
  fittedLines.forEach((line, index) =>
    context.fillText(
      line,
      padding,
      canvas.height - boxHeight + padding + fontSize + index * lineHeight,
    ),
  );
  const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await withTimeout(
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.86)),
    15000,
    PHOTO_FAILED,
  );
  if (!blob) throw new Error("Không đóng dấu được ảnh chấm công.");
  return new File(
    [blob],
    file.name.replace(/\.[^.]+$/, mime === "image/png" ? ".png" : ".jpg"),
    { type: mime },
  );
}
export function TeachingCheckpoint({
  id,
  kind,
  previousPhotoUrl,
  shift = false,
}: {
  id: string;
  kind: "in" | "out";
  previousPhotoUrl?: string;
  shift?: boolean;
}) {
  // A session can appear in both today's section and the monthly list.
  const photoInputId = useId();
  const cameraInput = useRef<HTMLInputElement>(null);
  const uploadInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState("");
  const [retryPhoto, setRetryPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null);
  const [pendingLocation, setPendingLocation] =
    useState<CheckpointLocation | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const router = useRouter();
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );
  async function preparePhoto(selected: File | null) {
    setFile(null);
    setPreviewUrl(null);
    setPendingPhoto(null);
    setPendingLocation(null);
    setError("");
    setRetryPhoto(null);
    if (!selected) return;
    setPreparing("Đang lấy vị trí… Nếu máy hỏi quyền vị trí, hãy bấm Cho phép.");
    try {
      const location = await currentLocation();
      setPreparing("Đang thêm thời gian và địa điểm lên ảnh…");
      // Địa chỉ chỉ để đọc cho dễ; thiếu thì ảnh vẫn đóng dấu toạ độ.
      location.address = await withTimeout(
        reverseGeocodeCheckpoint(location.latitude, location.longitude),
        10000,
        "",
      ).catch(() => null);
      const stamped = await stampPhoto(selected, location, kind);
      setFile(stamped);
      setPendingLocation(location);
      setPreviewUrl(URL.createObjectURL(stamped));
    } catch (e) {
      setRetryPhoto(selected);
      setError(
        e instanceof Error
          ? e.message
          : "Không tạo được ảnh xem trước có thời gian và địa điểm.",
      );
    } finally {
      setPreparing("");
    }
  }
  function choosePhoto(e: ChangeEvent<HTMLInputElement>) {
    void preparePhoto(e.currentTarget.files?.[0] ?? null);
    e.currentTarget.value = "";
  }
  async function submit() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      let path = pendingPhoto;
      const location = pendingLocation;
      if (!path) {
        if (!location)
          throw Error("Thiếu vị trí chấm công. Vui lòng chọn lại ảnh.");
        const ticket = await withTimeout<
          Awaited<ReturnType<typeof shiftPhotoTicket | typeof teachingPhotoTicket>>
        >(
          (shift ? shiftPhotoTicket : teachingPhotoTicket)(
            id,
            kind,
            file.type,
            file.size,
          ),
          30000,
          NETWORK_SLOW,
        );
        if ("error" in ticket) throw Error(ticket.error);
        const result = await withTimeout(
          createClient()
            .storage.from(shift ? "b2c-shift-photos" : "b2c-check-photos")
            .uploadToSignedUrl(ticket.path, ticket.token, file, {
              contentType: file.type,
            }),
          60000,
          NETWORK_SLOW,
        );
        if (result.error) throw Error("Không tải được ảnh. Vui lòng thử lại.");
        path = ticket.path;
        setPendingPhoto(path);
        setPendingLocation(location);
      }
      if (!location)
        throw Error("Thiếu vị trí chấm công. Vui lòng chọn lại ảnh.");
      const r = await withTimeout<
        Awaited<
          ReturnType<typeof recordShiftCheckpoint | typeof recordTeachingCheckpoint>
        >
      >(
        (shift ? recordShiftCheckpoint : recordTeachingCheckpoint)({
          id,
          kind,
          photo: path,
          ...location,
        }),
        30000,
        "Chưa nhận được phản hồi khi ghi nhận. Hãy tải lại trang để xem đã chấm công chưa trước khi thử lại.",
      );
      if (r.error) throw Error(r.error);
      setFile(null);
      setPreviewUrl(null);
      setPendingPhoto(null);
      setPendingLocation(null);
      toast.success(
        kind === "in" ? "Check-in thành công" : "Check-out thành công",
      );
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không chấm công được.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={`w-full min-w-0 space-y-2 break-words ${shift ? "" : "max-w-sm"}`}>
      <Label htmlFor={photoInputId} className={shift ? "sr-only" : undefined}>
        Ảnh {kind === "in" ? "check-in" : "check-out"}
      </Label>
      {previousPhotoUrl && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            Đã check-in
          </p>
          <a
            href={previousPhotoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative block overflow-hidden rounded-lg border"
          >
            <Image
              src={previousPhotoUrl}
              alt="Ảnh check-in đã ghi nhận"
              width={320}
              height={180}
              unoptimized
              className="h-auto max-h-80 w-full object-contain"
            />
          </a>
        </div>
      )}
      {previewUrl && (
        <Image
          src={previewUrl}
          alt={`Ảnh ${kind === "in" ? "check-in" : "check-out"} đã chọn`}
          width={320}
          height={180}
          unoptimized
          className="h-auto max-h-80 w-full rounded-lg border object-contain"
        />
      )}
      <div className={`relative items-center gap-2 ${shift ? "grid grid-cols-2" : "flex flex-wrap"}`}>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="sm"
              variant={shift ? "outline" : "default"}
              disabled={busy || Boolean(preparing)}
              className={`min-h-11 max-sm:flex-1 ${shift ? "border-primary/40 text-primary" : ""}`}
            >
              <Camera className="size-4" aria-hidden />
              {file ? "Đổi ảnh" : "Thêm ảnh"}
              <ChevronDown className="size-4" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="min-w-(--radix-dropdown-menu-trigger-width)"
          >
            <DropdownMenuItem
              className="min-h-11"
              onSelect={() => cameraInput.current?.click()}
            >
              <Camera aria-hidden />
              Chụp ảnh
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11"
              onSelect={() => uploadInput.current?.click()}
            >
              <ImageUp aria-hidden />
              Tải ảnh lên
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {/* Hai ô file nằm ngoài menu để không bị gỡ khi menu đóng. */}
        <input
          ref={cameraInput}
          id={photoInputId}
          className="sr-only"
          tabIndex={-1}
          type="file"
          accept="image/*"
          capture={shift ? "user" : "environment"}
          disabled={busy || Boolean(preparing)}
          onChange={choosePhoto}
        />
        <input
          ref={uploadInput}
          aria-label={`Tải ảnh ${kind === "in" ? "check-in" : "check-out"} lên`}
          className="sr-only"
          tabIndex={-1}
          type="file"
          accept="image/*"
          disabled={busy || Boolean(preparing)}
          onChange={choosePhoto}
        />
        <Button
          size="sm"
          className="min-h-11 max-sm:flex-1"
          disabled={busy || Boolean(preparing) || !file}
          onClick={() => void submit()}
        >
          {busy ? "Đang ghi nhận…" : kind === "in" ? "Check-in" : "Check-out"}
        </Button>
      </div>
      {shift && !file && !preparing && !error && (
        <p className="text-muted-foreground text-xs">
          Chụp hoặc tải ảnh lên và cho phép truy cập vị trí để {kind === "in" ? "check-in" : "check-out"}.
        </p>
      )}
      {preparing && (
        <p className="text-primary text-sm font-medium" role="status">
          {preparing}
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      {retryPhoto && !preparing && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-11"
          onClick={() => void preparePhoto(retryPhoto)}
        >
          Thử lại
        </Button>
      )}
    </div>
  );
}
