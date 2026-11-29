import { useEffect, useState } from 'react';
import { api_url } from '../../services/api_client';
import { class_names } from '../../shared/utils/class_names';
import { initials_of } from '../../shared/utils/formatters';

interface AvatarProps {
  name: string;
  src: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Avatar({ name, src, size = 'md' }: AvatarProps) {
  const [failed, set_failed] = useState(false);
  useEffect(() => set_failed(false), [src]);
  return (
    <span className={class_names('avatar', `avatar_${size}`)} aria-hidden="true">
      {src && !failed ? <img className="avatar_image" src={src.startsWith('data:') ? src : api_url(src)} alt="" onError={() => set_failed(true)} /> : initials_of(name)}
    </span>
  );
}
