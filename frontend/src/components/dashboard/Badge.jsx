import { STATUS } from "../../services/listings";

export default function Badge({ status }) {
  return <span className={`badge ${status}`}>{STATUS[status]}</span>;
}
