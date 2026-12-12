import villaImg from "../../assets/Modern-villa.png";

export default function AuthImagePanel({
  tag = "مكان لبدايتك الجديدة",
  title = "بدايتك الجديدة أقرب مما تتخيل.",
  text = "احفظ البيوت التي تحبها. وتواصل مع من يعرفونها جيدا.",
}) {
  return (
    <aside className="auth-image-panel">
      <img src={villaImg} alt="فيلا عصرية فاخرة" />
      <div className="auth-image-panel__overlay" />

      <span className="auth-image-panel__tag">{tag}</span>

      <div className="auth-image-panel__content">
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
    </aside>
  );
}