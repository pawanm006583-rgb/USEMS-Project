import { useState, useEffect } from 'react';
import PublicLayout from '../../layouts/PublicLayout';
import Hero from '../../components/landing/Hero';
import StatsBar from '../../components/landing/StatsBar';
import FeaturedEvents from '../../components/landing/FeaturedEvents';
import SportsDisciplines from '../../components/landing/SportsDisciplines';
import FixturesSection from '../../components/landing/FixturesSection';
import HowItWorks from '../../components/landing/HowItWorks';
import AnnouncementsSection from '../../components/landing/AnnouncementsSection';
import api from '../../services/api';

export default function LandingPage() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [matches, setMatches] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLandingData = async () => {
      try {
        const [statsRes, eventsRes, catsRes, matchesRes, annRes] = await Promise.all([
          api.get('/analytics/public'),
          api.get('/events?limit=6'),
          api.get('/categories?activeOnly=true'),
          api.get('/matches'),
          api.get('/announcements?limit=3'),
        ]);
        setStats(statsRes.data.data);
        setEvents(eventsRes.data.data || []);
        setCategories(catsRes.data.data || []);
        setMatches(matchesRes.data.data || []);
        setAnnouncements(annRes.data.data || []);
      } catch (err) {
        console.error('Failed to load landing data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadLandingData();
  }, []);

  return (
    <PublicLayout transparentNav>
      <Hero featuredEvent={events[0]} />
      <StatsBar stats={stats} />
      <FeaturedEvents events={events} loading={loading} />
      <SportsDisciplines categories={categories} />
      <FixturesSection matches={matches} loading={loading} />
      <HowItWorks />
      <AnnouncementsSection announcements={announcements} loading={loading} />
    </PublicLayout>
  );
}
