import { useState, useEffect } from "react";
// import b from '../images/b2.webp';
import c from '../images/DT_15s.webp';
import f from '../images/DT_10s.webp';
import g from '../images/DT_7s.webp';
import d from '../images/DT_touch.webp';
import { Link } from "react-router-dom";

export default function HeroWithMembership() {
  const slides = [
    { img: '/images/banners/slide-1.webp', title: 'Gulf Men’s Social Bowl Champions 2026', subtitle: 'Emirates Dubai Rugby 7s', link: '/news/gulf-mens-social-bowl-champions-2026', cta: 'Read our story' },
    { img: '/images/banners/slide-2.webp', title: 'One Team. One Dream. One Family.', subtitle: 'Dubai Tuskers RFC', link: '/membership', cta: 'Become a Member' },
    { img: '/images/banners/slide-3.webp', title: 'Stronger Together', subtitle: 'Dubai Tuskers RFC', link: '/about', cta: 'Our History' },
    { img: '/images/banners/slide-4.webp', title: 'Our Championship Journey', subtitle: 'Gulf Men’s Social Bowl Champions 2026', link: '/fixtures', cta: 'Match Results' },
    { img: '/images/banners/slide-5.webp', title: 'Our Sponsors & Partners', subtitle: 'Thank you for supporting the Tuskers family', link: '/sponsorship', cta: 'Partner With Us' },
    { img: '/images/banners/slide-6.webp', title: 'Train With the Tuskers', subtitle: 'Senior Men • Senior Women • Touch Rugby', link: '/membership', cta: 'Become a Member' },
    { img: '/images/banners/slide-7.webp', title: 'One Team. One Dream. One Family.', subtitle: 'Join the Tuskers rugby family', link: '/membership', cta: 'Become a Member' },
    { img: '/images/banners/slide-8.webp', title: 'Gulf Men’s Social Plate Champions 2024', subtitle: 'Emirates Dubai Rugby 7s', link: '/about', cta: 'Our History' },
  ];

  const mem = [
    {
      id: 1,
      title: "15S Rugby",
      link: "/teams/15s",
      img: c,
    },
    {
      id: 2,
      title: "10S Rugby",
      link: "/teams/10s",
      img: f,
    },
    {
      id: 3,
      title: "7s Rugby",
      link: "/teams/7s",
      img: g,
    },
    {
      id: 4,
      title: "Touch Rugby",
      link: "/teams/touch",
      img: d,
    },
  ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);


  return (
    <div className="w-full overflow-hidden bg-[#1a1f4e]">
      <div className="relative">
        <div className="relative aspect-[1265/408] overflow-hidden" aria-roledescription="carousel" aria-label="Dubai Tuskers highlights">
          {slides.map((slide, i) => (
            <div key={slide.img} aria-hidden={i !== index} className={`absolute inset-0 transition-opacity duration-700 ${i === index ? 'opacity-100' : 'opacity-0'}`}>
              <img src={slide.img} alt={slide.title} className="w-full h-full object-contain" fetchPriority={i === 0 ? 'high' : 'auto'} />
            </div>
          ))}
        </div>
        <div className="px-4 sm:px-6 py-5 bg-[#1a1f4e] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div><h1 className="text-xl sm:text-3xl font-bold">{slides[index].title}</h1><p className="text-gray-200">{slides[index].subtitle}</p></div>
          <Link to={slides[index].link} className="self-start shrink-0 bg-[#f5a623] text-[#1a1f4e] px-5 py-3 font-bold">{slides[index].cta}</Link>
        </div>
        <div className="flex justify-center gap-2 pb-4" aria-label="Choose banner">
          {slides.map((slide, i) => <button key={slide.img} onClick={() => setIndex(i)} aria-label={`Show banner ${i + 1}`} aria-pressed={i === index} className={`h-3 rounded-full ${i === index ? 'w-8 bg-[#f5a623]' : 'w-3 bg-white/50'}`} />)}
        </div>
        <div className="relative z-20 py-6 md:py-8 flex flex-col items-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 px-4 md:px-20">
            {mem.map((card, idx) => (
              <Link
                to={card.link}
                key={idx}
                className="bg-black/80 backdrop-blur-sm overflow-hidden shadow-lg"
              >
                <img
                  src={card.img}
                  alt={card.title}
                  className="w-full h-40 sm:h-52 md:h-80 object-cover"
                />
                <div className="p-3 sm:p-4">
                  <h3 className="text-white text-sm sm:text-base md:text-lg font-semibold mb-2">
                    {card.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}





