import { Route, Routes } from 'react-router-dom'
import { SettingsProvider } from './lib/hooks.jsx'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Packages from './pages/Packages.jsx'
import PackageDetail from './pages/PackageDetail.jsx'
import Kurma from './pages/Kurma.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import Dashboard from './admin/Dashboard.jsx'
import AdminPackages from './admin/AdminPackages.jsx'
import AdminProducts from './admin/AdminProducts.jsx'
import AdminInquiries from './admin/AdminInquiries.jsx'
import AdminSettings from './admin/AdminSettings.jsx'

export default function App() {
  return (
    <SettingsProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="paket" element={<Packages />} />
          <Route path="paket/:slug" element={<PackageDetail />} />
          <Route path="kurma" element={<Kurma />} />
          <Route path="tentang" element={<About />} />
          <Route path="kontak" element={<Contact />} />
          <Route path="*" element={<div className="page wrap"><h1>Halaman tidak ditemukan</h1></div>} />
        </Route>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="paket" element={<AdminPackages />} />
          <Route path="kurma" element={<AdminProducts />} />
          <Route path="pemesanan" element={<AdminInquiries />} />
          <Route path="pengaturan" element={<AdminSettings />} />
        </Route>
      </Routes>
    </SettingsProvider>
  )
}
