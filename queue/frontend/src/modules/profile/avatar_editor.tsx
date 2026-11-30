import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Banner } from '../../components/common/banner';
import { Button } from '../../components/common/button';
import { IconButton } from '../../components/common/icon_button';
import { Modal } from '../../components/common/modal';
import { Row } from '../../components/common/row';
import { use_toast } from '../../components/common/toast';
import { ApiError } from '../../services/api_service';
import './avatar_editor.css';

const OUTPUT_SIZE = 320;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.25;
const KEY_STEP = 12;

interface Point {
  x: number;
  y: number;
}

interface AvatarEditorProps {
  file: File;
  on_close: () => void;
  on_save: (image: string) => Promise<void>;
}

export function AvatarEditor({ file, on_close, on_save }: AvatarEditorProps) {
  const { notify } = use_toast();
  const stage_ref = useRef<HTMLDivElement>(null);
  const drag_ref = useRef<{ pointer: number; start: Point; origin: Point } | null>(null);
  const [image, set_image] = useState<HTMLImageElement | null>(null);
  const [failed, set_failed] = useState(false);
  const [size, set_size] = useState(256);
  const [zoom, set_zoom] = useState(MIN_ZOOM);
  const [offset, set_offset] = useState<Point>({ x: 0, y: 0 });
  const [saving, set_saving] = useState(false);
  const [source, set_source] = useState('');

  useEffect(() => {
    let active = true;
    const url = URL.createObjectURL(file);
    const loaded = new Image();
    loaded.onload = () => {
      if (!active) return;
      set_source(url);
      set_image(loaded);
    };
    loaded.onerror = () => {
      if (active) set_failed(true);
    };
    loaded.src = url;
    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useLayoutEffect(() => {
    const stage = stage_ref.current;
    if (!stage) return;
    const measure = () => set_size(stage.clientWidth || 256);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [image]);

  const scale = image ? (size / Math.min(image.naturalWidth, image.naturalHeight)) * zoom : 1;
  const width = image ? image.naturalWidth * scale : 0;
  const height = image ? image.naturalHeight * scale : 0;

  const clamp = (point: Point, next_scale = scale): Point => {
    if (!image) return point;
    const limit_x = Math.max(0, (image.naturalWidth * next_scale - size) / 2);
    const limit_y = Math.max(0, (image.naturalHeight * next_scale - size) / 2);
    return { x: Math.min(limit_x, Math.max(-limit_x, point.x)), y: Math.min(limit_y, Math.max(-limit_y, point.y)) };
  };

  const change_zoom = (next: number) => {
    if (!image) return;
    const bounded = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    const next_scale = (size / Math.min(image.naturalWidth, image.naturalHeight)) * bounded;
    set_zoom(bounded);
    set_offset((current) => clamp(current, next_scale));
  };

  const on_pointer_down = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag_ref.current = { pointer: event.pointerId, start: { x: event.clientX, y: event.clientY }, origin: offset };
  };

  const on_pointer_move = (event: PointerEvent<HTMLDivElement>) => {
    const drag = drag_ref.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    set_offset(clamp({ x: drag.origin.x + event.clientX - drag.start.x, y: drag.origin.y + event.clientY - drag.start.y }));
  };

  const on_pointer_end = (event: PointerEvent<HTMLDivElement>) => {
    if (drag_ref.current?.pointer === event.pointerId) drag_ref.current = null;
  };

  const on_key = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, Point> = {
      ArrowLeft: { x: -KEY_STEP, y: 0 },
      ArrowRight: { x: KEY_STEP, y: 0 },
      ArrowUp: { x: 0, y: -KEY_STEP },
      ArrowDown: { x: 0, y: KEY_STEP },
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      set_offset((current) => clamp({ x: current.x + move.x, y: current.y + move.y }));
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      change_zoom(zoom + ZOOM_STEP);
    } else if (event.key === '-') {
      event.preventDefault();
      change_zoom(zoom - ZOOM_STEP);
    }
  };

  const save = async () => {
    if (!image || saving) return;
    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const context = canvas.getContext('2d');
    if (!context) {
      notify('This browser cannot prepare the photo.', 'error');
      return;
    }
    context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--surface_muted').trim() || 'transparent';
    context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    const source_size = size / scale;
    const source_x = image.naturalWidth / 2 - (size / 2 + offset.x) / scale;
    const source_y = image.naturalHeight / 2 - (size / 2 + offset.y) / scale;
    context.drawImage(image, source_x, source_y, source_size, source_size, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    let data = canvas.toDataURL('image/webp', 0.85);
    if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/jpeg', 0.88);
    set_saving(true);
    try {
      await on_save(data);
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'The photo was not saved. Try again.', 'error');
      set_saving(false);
    }
  };

  return (
    <Modal
      title="Edit Photo"
      on_close={saving ? () => undefined : on_close}
      footer={
        <>
          <Button onClick={on_close} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" icon="check" loading={saving} disabled={!image} onClick={save}>
            Save Photo
          </Button>
        </>
      }
    >
      {failed ? (
        <Banner tone="error">This image cannot be read. Pick a JPEG, PNG, or WebP photo.</Banner>
      ) : (
        <div className="avatar_editor">
          <div
            ref={stage_ref}
            className="avatar_editor_stage"
            tabIndex={0}
            role="img"
            aria-label="Photo preview. Drag or use the arrow keys to move. Use plus and minus to zoom."
            onPointerDown={on_pointer_down}
            onPointerMove={on_pointer_move}
            onPointerUp={on_pointer_end}
            onPointerCancel={on_pointer_end}
            onKeyDown={on_key}
          >
            {image ? (
              <img
                className="avatar_editor_image"
                src={source}
                alt=""
                draggable={false}
                style={{ width, height, transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))` }}
              />
            ) : null}
            <span className="avatar_editor_mask" aria-hidden="true" />
          </div>
          <Row justify="between" className="avatar_editor_zoom">
            <IconButton icon="minus" label="Zoom Out" disabled={zoom <= MIN_ZOOM} onClick={() => change_zoom(zoom - ZOOM_STEP)} />
            <span className="avatar_editor_zoom_value">{Math.round(zoom * 100)}%</span>
            <IconButton icon="plus" label="Zoom In" disabled={zoom >= MAX_ZOOM} onClick={() => change_zoom(zoom + ZOOM_STEP)} />
          </Row>
        </div>
      )}
    </Modal>
  );
}
