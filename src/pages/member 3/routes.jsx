import { Route } from 'react-router-dom';
import OwnerDashboard from './OwnerDashboard';
import PropertyForm from './PropertyForm';
import Submitted from './Submitted';
import AdminDashboard from './AdminDashboard';
import ReviewQueue from './ReviewQueue';
import ReviewListing from './ReviewListing';

// الاستخدام: <Routes>{member3Routes}</Routes>
export const member3Routes = (
  <>
    <Route path="/owner" element={<OwnerDashboard />} />
    <Route path="/owner/properties/new" element={<PropertyForm />} />
    <Route path="/owner/properties/:id/edit" element={<PropertyForm />} />
    <Route path="/owner/submitted" element={<Submitted />} />
    <Route path="/admin" element={<AdminDashboard />} />
    <Route path="/admin/reviews" element={<ReviewQueue />} />
    <Route path="/admin/reviews/:id" element={<ReviewListing />} />
  </>
);
