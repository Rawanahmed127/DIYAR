import { useState } from 'react';
import Icon from './Icon';

// صورة عقار مع fallback لو الصورة مفتحتش
export default function PropertyImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(!src);
  if (failed) {
    return (
      <div className={`prop-img-fallback ${className}`} role="img" aria-label={alt}>
        <Icon name="home" size={32} />
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
}
