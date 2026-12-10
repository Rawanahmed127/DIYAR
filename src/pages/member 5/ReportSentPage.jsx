import SentPage from "./SentPage";
import Footer from "../../components/public/Footer";
import "../../styles/pages.css";

// نفس تصميم SentPage بنصوص "تم استلام بلاغك"
export default function ReportSentPage({ onExplore = () => {}, onBack = () => {}, imageSrc }) {
  return (
    <SentPage
      title="تم استلام بلاغك."
      propertyTitle="شكرًا لمساعدتنا في تحسين التجربة"
      lead="سيراجع فريق الإدارة البيانات التي أرسلتها."
      nextTitle="الخطوة التالية"
      nextText="تقديم البلاغ لا يعني حذف الإعلان قبل المراجعة."
      primaryLabel="استكشف العقارات"
      secondaryLabel="العودة إلى العقار"
      onBack={onExplore}
      onBook={onBack}
      {...(imageSrc ? { imageSrc } : {})}
    />
  );
}
