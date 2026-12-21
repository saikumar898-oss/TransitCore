import { Route } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import About from '../pages/public/About';
import Contact from '../pages/public/Contact';
import Features from '../pages/public/Features';
import Home from '../pages/public/Home';
import HowItWorks from '../pages/public/HowItWorks';
import Login from '../pages/public/Login';

export const PublicRoutes = (
  <Route element={<PublicLayout />}>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/features" element={<Features />} />
    <Route path="/how-it-works" element={<HowItWorks />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="/login" element={<Login />} />
  </Route>
);
