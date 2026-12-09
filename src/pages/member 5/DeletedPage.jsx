import SentPage from "./SentPage";

// نفس تصميم SentPage (بصورة الفيلا) بنصوص "تم حذف الإعلان"
export default function DeletedPage({ onDashboard = () => {}, onAddNew = () => {}, imageSrc }) {
  return (
    <SentPage
      title="تم حذف الإعلان."
      propertyTitle="الإعلان لم يعد ظاهرًا للزوار"
      lead="تم حذف العقار المحدد من قائمة إعلاناتك."
      nextTitle="الخطوة التالية"
      nextText="يمكنك إضافة إعلان جديد في أي وقت من لوحة المالك."
      primaryLabel="العودة للوحة المالك"
      secondaryLabel="إضافة عقار جديد"
      onBack={onDashboard}
      onBook={onAddNew}
      {...(imageSrc ? { imageSrc } : {})}
    />
  );
}
