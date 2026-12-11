import { Link } from "react-router-dom";
import { Heart, BedDouble, Bath, Ruler, MapPin } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { DEALS, TYPES, formatPrice, toggleFavorite, useFavorites } from "../../data/properties";

export default function PropertyCard({ property: x, variant, tag }) {
  const faved = useFavorites().includes(x.id);
  const { user } = useAuth();
  // المفضلة للمشتري والزائر بس
  const canFav = !user || user.role === "buyer";

  // شكل كارت اللاندينج بيدج
  if (variant === "landing") {
    return (
      <article className="lcard">
        <div className="lcard__media">
          <Link to={`/property/${x.id}`} aria-label={x.title} style={{ display: "block", height: "100%" }}>
            <img src={x.image} alt={x.title} loading="lazy" />
          </Link>
          <span className="lcard__tag">{tag || DEALS[x.deal]}</span>
          {canFav && (
            <button
              type="button"
              className={`lcard__fav ${faved ? "on" : ""}`}
              onClick={() => toggleFavorite(x.id)}
              aria-pressed={faved}
              aria-label={faved ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
            >
              <Heart size={17} fill={faved ? "currentColor" : "none"} />
            </button>
          )}
        </div>
        <div className="lcard__body">
          <strong className="lcard__price">{x.price.toLocaleString("en-US")} ج.م{x.deal === "rent" ? " / شهر" : ""}</strong>
          <Link to={`/property/${x.id}`} className="lcard__title">{x.title}</Link>
          <span className="lcard__loc"><MapPin size={14} />{x.district}، {x.city}</span>
          <div className="lcard__meta">
            <span><BedDouble size={15} />{x.beds} غرف</span>
            <span><Bath size={15} />{x.baths} حمامات</span>
            <span><Ruler size={15} />{x.area} م²</span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="pcard">
      <Link to={`/property/${x.id}`} className="pcard__media">
        <img src={x.image} alt={x.title} loading="lazy" />
        <span className="pcard__tag">{DEALS[x.deal]}</span>
      </Link>
      {canFav && (
        <button
          type="button"
          className={`pcard__fav ${faved ? "on" : ""}`}
          onClick={() => toggleFavorite(x.id)}
          aria-pressed={faved}
          aria-label={faved ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
        >
          <Heart size={18} fill={faved ? "currentColor" : "none"} />
        </button>
      )}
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
