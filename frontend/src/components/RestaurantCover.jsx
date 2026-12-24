import { Utensils } from "lucide-react";
import { menuImageURL } from "../api";

export default function RestaurantCover({ url, loading }) {
  return url ? (
    <img className="qb-cover" src={menuImageURL(url)} alt="" loading={loading} />
  ) : (
    <div className="qb-cover qb-placeholder" aria-hidden="true">
      <Utensils size={32} />
    </div>
  );
}
