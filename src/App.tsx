import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ExploreCountriesPage from './pages/ExploreCountriesPage';
import CountryDiscoveryPage from './pages/CountryDiscoveryPage';
import LanguagesPage from './pages/LanguagesPage';
import AllMoviesPage from './pages/AllMoviesPage';
import QuickSpinPage from './pages/QuickSpinPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import SearchPage from './pages/SearchPage';
import WhereToWatchPage from './pages/WhereToWatchPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import AdminPage from './pages/AdminPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExploreCountriesPage />} />
          <Route path="/country/:slug" element={<CountryDiscoveryPage />} />
          <Route path="/languages" element={<LanguagesPage />} />
          <Route path="/movies" element={<AllMoviesPage />} />
          <Route path="/quick-spin" element={<QuickSpinPage />} />
          <Route path="/movie/:slugAndId" element={<MovieDetailsPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/where-to-watch" element={<WhereToWatchPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
