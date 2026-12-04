import { Facebook, Instagram, Linkedin, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { supabase, type Sponsor } from '../lib/supabase';
import logo from '../images/logo.webp';
import diddeniya from '../images/diddeniya.webp';
import spiderpluse from '../images/spiderplus.webp';
import thambapanni from '../images/thambapanni.webp';
import kibsons from '../images/kibsons.webp';
import Gulf from '../images/gulf.jpeg';
import Mcs from '../images/mcs.webp';
import fazza from '../images/fazaa.webp';

type FooterSponsor = Pick<Sponsor, 'name' | 'logo_url' | 'website_url'>;
const partners: FooterSponsor[] = [
  { name: 'Diddeniya', logo_url: diddeniya, website_url: 'https://diddeniya.com/' },
  { name: 'Spiderplus', logo_url: spiderpluse, website_url: 'https://spiderplus.ae/' },
  { name: 'Thambapanni', logo_url: thambapanni, website_url: 'https://thambapanni.com/' },
  { name: 'Kibsons', logo_url: kibsons, website_url: 'https://kibsons.com/' },
  { name: 'Fazaa', logo_url: fazza, website_url: 'https://fazaa.ae/' },
  { name: 'Gulf Sports', logo_url: Gulf, website_url: 'https://gulfsportz.com/' },
  { name: 'McGettigan’s', logo_url: Mcs, website_url: 'https://www.mcgettigans.com/' },
  { name: 'Noon', logo_url: '/images/sponsors/noon.webp', website_url: 'https://www.noon.com/' },
  { name: 'Mahraj Events', logo_url: '/images/sponsors/mahraj.webp', website_url: 'https://mahrajevents.com/' },
  { name: 'Corporate Capture', logo_url: '/images/sponsors/corporate-capture.webp', website_url: 'https://www.instagram.com/ccfze.ae' },
];
const sponsorKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

export default function Footer() {
  const [sponsors, setSponsors] = useState<FooterSponsor[]>(partners);
  const [current, setCurrent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setCurrent(prev => (prev + 1) % sponsors.length), 3000);
    return () => clearInterval(interval);
  }, [sponsors.length]);
  useEffect(() => {
    const measure = () => setWidth(contentRef.current?.scrollWidth ?? 0);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [sponsors]);
  useEffect(() => {
    containerRef.current?.style.setProperty('--loop-width', `${width + 24}px`);
  }, [width]);
  useEffect(() => {
    let active = true;
    supabase.from('sponsors').select('*').order('display_order').then(({ data }) => {
      const used = new Set(partners.map(p => sponsorKey(p.name)));
      const extra = (data ?? []).filter(sponsor => {
        const key = sponsorKey(sponsor.name);
        if (key.includes('rehab') || key.includes('noon') || key.includes('mahraj') || key.includes('corporatecapture') || used.has(key)) return false;
        used.add(key);
        return true;
      });
      if (active) setSponsors([...partners, ...extra]);
    });
    return () => { active = false; };
  }, []);
  return (
    <footer className="bg-[#0f1235] text-white">
      {sponsors.length > 0 && (
        <div className="border-b border-gray-800 overflow-hidden">
          <div className="container mx-auto px-4 py-8">
            <h3 className="text-center text-3xl font-bold mb-6 text-[#f5a623]">
              OUR SPONSORS & PARTNERS
            </h3>
            <div className="relative overflow-hidden hidden md:block">
              <div
                ref={containerRef}
                className="flex gap-6"
                style={{
                  width: width ? width * 2 : 'auto',
                  animation: width ? `scrollLoop ${width / 50}s linear infinite` : '',
                }}
              >
                <div ref={contentRef} className="flex gap-6">
                  {sponsors.map((s, i) => (
                    <a key={i} href={s.website_url || undefined} aria-label={s.name} className="bg-white w-80 h-40 flex items-center justify-center flex-shrink-0">
                      <img src={s.logo_url} alt={s.name} className="w-full h-full object-contain p-3" />
                    </a>
                  ))}
                </div>

                <div style={{ width: '1.5rem' }} />
                <div className="flex gap-6">
                  {sponsors.map((s, i) => (
                    <a key={`clone-${i}`} href={s.website_url || undefined} aria-label={s.name} className="bg-white w-80 h-40 flex items-center justify-center flex-shrink-0">
                      <img src={s.logo_url} alt={s.name} className="w-full h-full object-contain p-3" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:hidden flex justify-center items-center h-40">
              <a
                href={sponsors[current % sponsors.length].website_url || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white w-64 h-40 flex items-center justify-center shadow-sm hover:shadow-lg transition-all"
              >
                <img
                  src={sponsors[current % sponsors.length].logo_url}
                  alt={sponsors[current % sponsors.length].name}
                  className="w-full h-full object-contain p-3"
                />
              </a>
            </div>

          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <img
              src={logo}
              alt="Dubai Tuskers RFC"
              className="h-16 w-auto mb-4 bg-white rounded-lg px-4"
            />
            <p className="text-gray-400 text-sm leading-relaxed">
              Dubai Tuskers RFC is a premier rugby club in Dubai, founded by
              Dayan Diddeniya. We are committed to developing rugby talent and
              building a strong community through sport.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-4 text-[#f5a623]">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-gray-400 hover:text-[#f5a623] transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#f5a623] transition-colors">
                  Membership
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#f5a623] transition-colors">
                  Fixtures & Results
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#f5a623] transition-colors">
                  Sponsorship
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#f5a623] transition-colors">
                  Policies & Documents
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-4 text-[#f5a623]">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <Mail className="h-5 w-5 text-[#f5a623] flex-shrink-0 mt-0.5" />
                <a
                  href="mailto:info@dubaituskers.com"
                  className="text-gray-400 hover:text-[#f5a623] transition-colors"
                >
                  info@dubaituskers.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="h-5 w-5 text-[#f5a623] flex-shrink-0 mt-0.5" />
                <a
                  href="tel:+971521329719"
                  className="text-gray-400 hover:text-[#f5a623] transition-colors"
                >
                  +971 52 132 9719
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-5 w-5 text-[#f5a623] flex-shrink-0 mt-0.5" />
                <span className="text-gray-400">Dubai, UAE</span>
              </li>
            </ul>

            <div className="flex items-center gap-3 mt-6">
              <a
                href="https://www.facebook.com/dubaituskersrfc"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#1a1f4e] p-2 rounded-full hover:bg-[#f5a623] transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="https://www.instagram.com/dubaituskersrfc"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#1a1f4e] p-2 rounded-full hover:bg-[#f5a623] transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="https://www.linkedin.com/company/dubaituskersrfc"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#1a1f4e] p-2 rounded-full hover:bg-[#f5a623] transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="https://www.youtube.com/@DubaiTuskers/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#1a1f4e] p-2 rounded-full hover:bg-[#f5a623] transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 text-center text-sm text-gray-400">
          <p>
            &copy; {new Date().getFullYear()} Dubai Tuskers RFC. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
