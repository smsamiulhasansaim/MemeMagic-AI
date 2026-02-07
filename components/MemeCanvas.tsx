
import React, { useRef, useEffect } from 'react';

interface MemeCanvasProps {
  imageSrc: string;
  topText: string;
  bottomText: string;
  onExport: (dataUrl: string) => void;
}

export const MemeCanvas: React.FC<MemeCanvasProps> = ({ imageSrc, topText, bottomText, onExport }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;
    img.onload = () => {
      // Set canvas size based on image
      const maxWidth = 800;
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Text styling
      const fontSize = Math.floor(canvas.width / 12);
      ctx.font = `bold ${fontSize}px Impact`;
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = fontSize / 15;
      ctx.textAlign = 'center';

      // Draw Top Text
      if (topText) {
        ctx.textBaseline = 'top';
        const lines = topText.toUpperCase().split('\n');
        lines.forEach((line, i) => {
          const y = 20 + i * (fontSize * 1.1);
          ctx.strokeText(line, canvas.width / 2, y);
          ctx.fillText(line, canvas.width / 2, y);
        });
      }

      // Draw Bottom Text
      if (bottomText) {
        ctx.textBaseline = 'bottom';
        const lines = bottomText.toUpperCase().split('\n');
        lines.reverse().forEach((line, i) => {
          const y = canvas.height - 20 - i * (fontSize * 1.1);
          ctx.strokeText(line, canvas.width / 2, y);
          ctx.fillText(line, canvas.width / 2, y);
        });
      }

      onExport(canvas.toDataURL('image/png'));
    };
  }, [imageSrc, topText, bottomText, onExport]);

  return (
    <div className="relative group w-full flex justify-center bg-slate-800 rounded-xl overflow-hidden shadow-2xl">
      <canvas 
        ref={canvasRef} 
        className="max-w-full h-auto rounded-lg shadow-inner"
      />
      <div className="absolute inset-0 border-4 border-transparent group-hover:border-indigo-500/30 transition-colors pointer-events-none rounded-xl"></div>
    </div>
  );
};
