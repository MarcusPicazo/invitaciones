'use client';

import { useRef, useState, type DragEvent, type ReactNode } from 'react';

import { cx } from '@/components/studio/ui';

import { FileButton } from './FileButton';

interface DropZoneProps {
  /** Tipos aceptados, como en `<input accept>`. */
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  /** "Arrastra un archivo aquí, o". */
  prompt: ReactNode;
  /** Texto mientras hay un archivo encima: "Suéltalo aquí". */
  activePrompt: ReactNode;
  /** Texto del botón: "Elegir archivo". */
  buttonLabel: ReactNode;
  /** `id` del texto que describe qué se acepta. */
  describedBy?: string;
  testId?: string;
  /** `data-testid` del `<input type="file">`. */
  inputTestId?: string;
}

const hasFiles = (event: DragEvent) => Array.from(event.dataTransfer.types).includes('Files');

/**
 * Zona para subir archivos: se pueden arrastrar encima o elegir con el botón
 * (que es un `<input type="file">` de verdad, usable con teclado).
 */
export function DropZone({
  accept,
  multiple = false,
  disabled = false,
  onFiles,
  prompt,
  activePrompt,
  buttonLabel,
  describedBy,
  testId,
  inputTestId,
}: DropZoneProps) {
  const [over, setOver] = useState(false);
  // `dragenter` y `dragleave` también saltan al pasar por los hijos: se cuentan.
  const depth = useRef(0);

  const onDragEnter = (event: DragEvent) => {
    if (disabled || !hasFiles(event)) return;
    event.preventDefault();
    depth.current += 1;
    setOver(true);
  };
  const onDragOver = (event: DragEvent) => {
    if (disabled || !hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };
  const onDragLeave = () => {
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setOver(false);
  };
  const onDrop = (event: DragEvent) => {
    depth.current = 0;
    setOver(false);
    if (disabled || !hasFiles(event)) return;
    event.preventDefault();
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
  };

  return (
    <div
      data-testid={testId}
      data-over={over ? 'true' : undefined}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cx(
        'flex flex-col items-center gap-2.5 rounded-2xl border border-dashed px-4 py-5 text-center transition-colors',
        over ? 'border-gold bg-gold/10' : 'border-paper/30 bg-ink-2',
        disabled && 'opacity-60',
      )}
    >
      <p className="text-paper-2 text-sm leading-snug">{over ? activePrompt : prompt}</p>
      <FileButton
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onFiles={onFiles}
        testId={inputTestId}
        describedBy={describedBy}
      >
        {buttonLabel}
      </FileButton>
    </div>
  );
}
