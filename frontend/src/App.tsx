import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import MembersPage from "./pages/MembersPage";
import MemberDetailPage from "./pages/MemberDetailPage";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<MembersPage />} />
        <Route path="/members/:id" element={<MemberDetailPage />} />
      </Routes>
    </Layout>
  );
}
