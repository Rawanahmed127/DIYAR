import { Link } from "react-router-dom";
import { Heart, BedDouble, Bath, Ruler } from "lucide-react";
import { DEALS, TYPES, formatPrice, toggleFavorite, useFavorites } from "../../data/properties";

export default function PropertyCard({ property: x }) {
  const faved = useFavorites().includes(x.id);

  return (
    <article className="pcard">
      <Link to={`/property/${x.id}`} className="pcard__media">
        <img src={x.image} alt={x.title} loading="lazy" />
        <span className="pcard__tag">{DEALS[x.deal]}</span>
      </Link>
      <button
        type="button"
        className={`pcard__fav ${faved ? "on" : ""}`}
        onClick={() => toggleFavorite(x.id)}
        aria-pressed={faved}
        aria-label={faved ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
      >
        <Heart size={18} fill={faved ? "currentColor" : "none"} />
      </button>
      <div className="pcard__body">
        <strong className="pcard__price">{formatPrice(x)}</strong>
        <Link to={`/property/${x.id}`} className="pcard__title">{x.title}</Link>
        <span className="pcard__loc">{TYPES[x.type]} · {x.district}، {x.city}</span>
        <div className="pcard__meta">
          <span><BedDouble size={16} /> {x.beds}</span>
          <span><Bath size={16} /> {x.baths}</span>
          <span><Ruler size={16} /> {x.area} م²</span>
        </div>
      </div>
    </article>
  );
}
