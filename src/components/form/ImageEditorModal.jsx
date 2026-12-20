import { useCallback, useEffect, useState } from "react";
import Cropper from "react-easy-crop";
import "../css/imageEditor.css";

const ASPECT_OPTIONS = [
  { id: "original", label: "Original" },
  { id: "1:1", label: "1:1", value: 1 },
  { id: "4:3", label: "4:3", value: 4 / 3 },
  { id: "3:4", label: "3:4", value: 3 / 4 },
  { id: "16:9", label: "16:9", value: 16 / 9 },
];

const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (err) => reject(err));
    image.src = url;
  });

const rotateSize = (width, height, rotation) => {
  const rad = (rotation * Math.PI) / 180;
  return {
    width: Math.abs(Math.cos(rad) * width) + Math.abs(Math.sin(rad) * height),
    height: Math.abs(Math.sin(rad) * width) + Math.abs(Math.cos(rad) * height),
  };
};

const cropImage = async (imageSrc, pixelCrop, rotation = 0) => {
  const image = await createImage(imageSrc);
  const rotRad = (rotation * Math.PI) / 180;
  const bBox = rotateSize(image.width, image.height, rotation);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bBox.width);
  canvas.height = Math.round(bBox.height);
  const ctx = canvas.getContext("2d");

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rotRad);
  ctx.translate(-image.width / 2, -image.height / 2);
  ctx.drawImage(image, 0, 0);

  const out = document.createElement("canvas");
  out.width = Math.round(pixelCrop.width);
  out.height = Math.round(pixelCrop.height);
  const outCtx = out.getContext("2d");
  // fondo blanco para PNG con transparencia al exportar JPEG
  outCtx.fillStyle = "#ffffff";
  outCtx.fillRect(0, 0, out.width, out.height);
  outCtx.drawImage(
    canvas,
    Math.round(pixelCrop.x),
    Math.round(pixelCrop.y),
    out.width,
    out.height,
    0,
    0,
    out.width,
    out.height
  );

  return new Promise((resolve, reject) => {
    out.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("No se pudo procesar la imagen"));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      0.92
    );
  });
};

export function ImageEditorModal({ file, onCancel, onConfirm, title = "Editar imagen" }) {
  const [imageSrc, setImageSrc] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState(1);
  const [originalAspect, setOriginalAspect] = useState(1);
  const [aspectId, setAspectId] = useState("original");
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!file) {
      setImageSrc("");
      return;
    }
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setAspectId("original");
    setCroppedAreaPixels(null);
    setAspect(1);
    setOriginalAspect(1);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !processing) onCancel?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, processing]);

  const onCropComplete = useCallback((_croppedArea, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleMediaLoaded = ({ naturalWidth, naturalHeight }) => {
    const ratio = naturalHeight ? naturalWidth / naturalHeight : 1;
    setOriginalAspect(ratio);
    setAspect(ratio);
  };

  const changeAspect = (option) => {
    setAspectId(option.id);
    setAspect(option.id === "original" ? originalAspect : option.value);
    setCrop({ x: 0, y: 0 });
  };

  const rotate = (delta) => {
    setRotation((r) => (r + delta + 360) % 360);
  };

  const reset = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setAspectId("original");
    setAspect(originalAspect);
  };

  const handleConfirm = async () => {
    if (!croppedAreaPixels || processing) return;
    setProcessing(true);
    try {
      const blob = await cropImage(imageSrc, croppedAreaPixels, rotation);
      const baseName = (file.name || "imagen").replace(/\.[^.]+$/, "");
      const editedFile = new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
      onConfirm(editedFile);
    } catch (error) {
      console.error("Error al editar la imagen", error);
      alert("No se pudo editar la imagen. Intenta con otro archivo.");
    } finally {
      setProcessing(false);
    }
  };

  if (!file) return null;

  return (
    <div className="image_editor_overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="image_editor_modal">
        <div className="image_editor_header">
          <h3>{title}</h3>
          <button type="button" className="image_editor_close" onClick={onCancel} disabled={processing}>✕</button>
        </div>

        <div className="image_editor_cropper">
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspect || 1}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              onMediaLoaded={handleMediaLoaded}
              showGrid={true}
            />
          )}
        </div>

        <div className="image_editor_controls">
          <div className="image_editor_row">
            <span className="image_editor_label">Proporción</span>
            <div className="image_editor_buttons">
              {ASPECT_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={`image_editor_chip ${aspectId === option.id ? "active" : ""}`}
                  onClick={() => changeAspect(option)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="image_editor_row">
            <span className="image_editor_label">Zoom</span>
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="image_editor_range"
            />
          </div>

          <div className="image_editor_row">
            <span className="image_editor_label">Rotar</span>
            <div className="image_editor_buttons">
              <button type="button" className="image_editor_chip" onClick={() => rotate(-90)}>↺ 90°</button>
              <button type="button" className="image_editor_chip" onClick={() => rotate(90)}>↻ 90°</button>
              <button type="button" className="image_editor_chip" onClick={reset}>Restablecer</button>
            </div>
          </div>
        </div>

        <div className="image_editor_footer">
          <button type="button" className="image_editor_btn secondary" onClick={onCancel} disabled={processing}>
            Cancelar
          </button>
          <button type="button" className="image_editor_btn primary" onClick={handleConfirm} disabled={processing || !croppedAreaPixels}>
            {processing ? "Procesando..." : "Usar imagen"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImageEditorModal;
