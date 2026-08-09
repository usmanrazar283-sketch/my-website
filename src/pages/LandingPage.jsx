import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useInView, animate, useSpring, AnimatePresence } from 'motion/react';
import Hls from 'hls.js';
import { ArrowUpRight, Play, Menu, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import 'iconify-icon';
import { useAuth } from '../contexts/AuthContext';

const heroVideo = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260307_083826_e938b29f-a43a-41ec-a153-3d4730578ab8.mp4';
const thesisVideo = 'https://stream.mux.com/9JXDljEVWYwWu01PUkAemafDugK89o01BR6zqJ3aS9u00A.m3u8';
const statsVideo = 'https://stream.mux.com/NcU3HlHeF7CUL86azTTzpy3Tlb00d6iF3BmCdFslMJYM.m3u8';
const footerVideo = 'https://stream.mux.com/8wrHPCX2dC3msyYU9ObwqNdm00u3ViXvOSHUMRYSEe5Q.m3u8';
const finlyticGif = 'https://motionsites.ai/assets/hero-finlytic-preview-CV9g0FHP.gif';
const wealthGif = 'https://motionsites.ai/assets/hero-wealth-preview-B70idl_u.gif';

const staggerContainer = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
  viewport: { once: true, margin: "-100px" }
};

const fadeIn = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }
};

function HlsVideo({ src, className = '', saturate = true }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "200px" });

  useEffect(() => {
    const video = ref.current;
    if (!video || !isInView) return undefined;

    if (src.endsWith('.m3u8') && Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
      return () => hls.destroy();
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    } else {
      video.src = src;
    }
  }, [src, isInView]);

  return (
    <video
      ref={ref}
      className={`${className} ${saturate ? '' : 'saturate-0'}`}
      autoPlay
      loop
      muted
      playsInline
    />
  );
}

function BlurText({ text, className = '' }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block"
          initial={{ y: 40, opacity: 0, filter: 'blur(10px)' }}
          whileInView={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          viewport={{ once: true }}
          transition={{ type: 'spring', damping: 20, stiffness: 100, delay: index * 0.08 }}
        >
          {word}{index < text.split(' ').length - 1 ? '\u00a0' : ''}
        </motion.span>
      ))}
    </span>
  );
}

function MagneticButton({ children, className }) {
    const ref = useRef(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouse = (e) => {
        const { clientX, clientY } = e;
        const { height, width, left, top } = ref.current.getBoundingClientRect();
        const middleX = clientX - (left + width / 2);
        const middleY = clientY - (top + height / 2);
        setPosition({ x: middleX * 0.2, y: middleY * 0.2 });
    };

    const reset = () => {
        setPosition({ x: 0, y: 0 });
    };

    const { x, y } = position;
    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouse}
            onMouseLeave={reset}
            animate={{ x, y }}
            transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

function LiquidButton({ children, variant = 'glass', href, icon = 'arrow', onClick }) {
  const primary = variant === 'primary';
  const Icon = icon === 'play' ? Play : ArrowUpRight;
  
  const content = (
      <motion.span
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition ${
          primary
            ? 'bg-white text-black hover:bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]'
            : 'liquid-glass text-white hover:bg-white/[0.04]'
        }`}
      >
        {children}
        <Icon size={16} />
      </motion.span>
  );

  return (
    <MagneticButton className="inline-block">
        {href ? (
            href.startsWith('/') ? (
                <Link to={href} onClick={onClick}>{content}</Link>
            ) : (
                <a href={href} onClick={onClick}>{content}</a>
            )
        ) : (
            <button onClick={onClick}>{content}</button>
        )}
    </MagneticButton>
  );
}

function Navbar() {
  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout, signInWithGoogle } = useAuth();
  
  const links = ['Home', 'About', 'Services', 'Pricing', 'Contact'];

  useEffect(() => {
    const handleScroll = () => {
      const sections = links.map(link => link.toLowerCase());
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollTo = (e, targetId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(targetId);
    if (element) {
      window.scrollTo({
        top: element.offsetTop,
        behavior: 'smooth'
      });
    }
  };

  return (
    <>
    <nav className="fixed left-0 right-0 top-4 z-50 pointer-events-none px-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <a href="#home" onClick={(e) => handleScrollTo(e, 'home')} className="liquid-glass pointer-events-auto rounded-full px-5 py-3 text-sm font-medium transition hover:scale-105">
          Usman Raza
        </a>
        <div className="liquid-glass pointer-events-auto hidden rounded-full px-2 py-2 md:flex relative">
          {links.map((link) => {
              const isActive = activeSection === link.toLowerCase();
              return (
                <a 
                    key={link} 
                    href={`#${link.toLowerCase()}`} 
                    onClick={(e) => handleScrollTo(e, link.toLowerCase())}
                    className={`relative rounded-full px-5 py-2 text-sm transition-colors duration-300 z-10 ${isActive ? 'text-white' : 'text-white/70 hover:text-white'}`}
                >
                {isActive && (
                    <motion.div
                        layoutId="active-nav"
                        className="absolute inset-0 rounded-full bg-white/15"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                )}
                {link}
                </a>
              )
          })}
        </div>
        <div className="flex items-center gap-3">
          {!user && (
            <button 
              onClick={() => signInWithGoogle()} 
              className="pointer-events-auto hidden rounded-full bg-white/10 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 sm:inline-flex items-center gap-2 border border-white/10 shadow-glass"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Login with Google
            </button>
          )}
          <a href="#contact" onClick={(e) => handleScrollTo(e, 'contact')} className="pointer-events-auto hidden rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/90 hover:scale-105 sm:inline-flex shadow-[0_0_20px_rgba(255,255,255,0.2)]">
            Hire Me
          </a>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="liquid-glass pointer-events-auto inline-flex size-11 items-center justify-center rounded-full md:hidden transition hover:scale-105" 
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </nav>
    
    <AnimatePresence>
        {mobileMenuOpen && (
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="fixed inset-0 z-40 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center gap-8 md:hidden"
            >
                {links.map((link) => (
                    <motion.a 
                        key={link}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        href={`#${link.toLowerCase()}`} 
                        onClick={(e) => handleScrollTo(e, link.toLowerCase())}
                        className="text-4xl font-serif italic text-white"
                    >
                        {link}
                    </motion.a>
                ))}
                <motion.div className="flex gap-4 mt-8">
                    {!user && (
                         <button onClick={() => { setMobileMenuOpen(false); signInWithGoogle(); }} className="rounded-full bg-white/10 px-6 py-3 text-sm font-medium text-white flex items-center gap-2">
                           <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                             <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                             <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                             <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                             <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                           </svg>
                           Login with Google
                         </button>
                    )}
                    <a href="#contact" onClick={(e) => handleScrollTo(e, 'contact')} className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black">Hire Me</a>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
    </>
  );
}

function Hero() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 300]);
  const opacity = useTransform(scrollY, [0, 800], [1, 0]);

  return (
    <section id="home" className="relative h-[1000px] sm:h-screen sm:min-h-[800px] overflow-hidden bg-black">
      <motion.div style={{ y: y1, opacity }} className="absolute inset-0 z-0">
        <video src={heroVideo} className="h-full w-full object-cover opacity-100" autoPlay loop muted playsInline />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute bottom-0 left-0 right-0 h-[300px] bg-gradient-to-b from-transparent to-black" />
      </motion.div>
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pb-20 pt-36">
        <motion.div variants={staggerContainer} initial="initial" animate="whileInView" className="max-w-6xl">
          {/* <motion.div variants={fadeIn} className="mb-8 inline-flex rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-black">
            JA 🇯🇲
          </motion.div> */}
          <h1 className="font-serif text-[4.7rem] italic leading-[0.87] tracking-normal text-white sm:text-[7.5rem] lg:text-[9.4rem]">
            <BlurText text="Usman Raza" />
          </h1>
          <motion.h2 variants={fadeIn} className="mt-5 font-serif text-4xl italic leading-none text-white/85 sm:text-6xl">
            Web Developer & Designer
          </motion.h2>
          <motion.p variants={fadeIn} className="mt-8 max-w-3xl text-lg font-light leading-8 text-white/70 sm:text-xl">
            I create modern, high-performance websites, landing pages, dashboards, and AI-powered web experiences using React, Tailwind CSS, Next.js, and modern web technologies.
          </motion.p>
          <motion.div variants={fadeIn} className="mt-10 flex flex-wrap gap-4">
            <LiquidButton variant="primary" href="#contact">Hire Me</LiquidButton>
            <LiquidButton href="#services" icon="play">View Portfolio</LiquidButton>
          </motion.div>
        </motion.div>
        <motion.div variants={fadeIn} initial="initial" animate="whileInView" className="flex flex-col gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-white/45">Companies Under Management</p>
            <p className="mt-2 text-2xl font-light text-white">Modern web experiences for ambitious brands</p>
          </div>
          <div className="flex gap-3">
            {['solar:delivery-bold-duotone', 'solar:widget-5-bold-duotone', 'solar:t-shirt-bold-duotone'].map((icon, i) => (
              <motion.span 
                key={icon}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + i * 0.1, type: "spring" }}
                whileHover={{ scale: 1.15, rotate: 5 }}
                className="liquid-glass-strong flex size-14 items-center justify-center rounded-full"
              >
                <iconify-icon icon={icon} width="27" height="27"></iconify-icon>
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function About() {
  const { scrollYProgress } = useScroll({ offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.5], [1.1, 1]);

  return (
    <section id="about" className="relative overflow-hidden bg-black py-28">
      <motion.div style={{ scale }} className="absolute inset-0 z-0 opacity-70">
        <HlsVideo src={thesisVideo} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/70" />
      </motion.div>
      <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="relative z-10 mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
        <motion.div variants={fadeIn}>
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/50">About</p>
          <h2 className="font-serif text-6xl italic leading-none text-white sm:text-8xl">Usman Raza</h2>
        </motion.div>
        <motion.div variants={fadeIn} whileHover={{ scale: 1.02 }} className="liquid-glass p-8 sm:p-12 transition-transform duration-500">
          <p className="text-2xl font-light leading-10 text-white/82">
            Professional Web Developer & Designer specializing in React, Tailwind CSS, Next.js, JavaScript, responsive websites, UI/UX, landing pages, and AI web applications.
          </p>
        </motion.div>
      </motion.div>
    </section>
  );
}

function FeaturesChess() {
  const blocks = [
    {
      eyebrow: 'Portfolio System',
      title: 'Websites that feel sharp, fast, and premium.',
      description: 'I design and develop conversion-focused websites, landing pages, and responsive interfaces with a polished visual direction and clean modern code.',
      tags: ['React', 'Tailwind CSS', 'Next.js'],
      gif: finlyticGif
    },
    {
      eyebrow: 'AI Experiences',
      title: 'Interactive products powered by practical AI.',
      description: 'From dashboards to AI-assisted flows, I create web applications that feel clear, useful, and ready for real users.',
      tags: ['AI Web Apps', 'JavaScript', 'UI/UX'],
      gif: wealthGif,
      reverse: true
    }
  ];

  return (
    <section className="bg-black py-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-24 px-4">
        {blocks.map((block) => (
          <motion.div
            key={block.title}
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            className={`grid gap-12 lg:grid-cols-2 lg:items-center ${block.reverse ? 'lg:[&>*:first-child]:order-2' : ''}`}
          >
            <div className="max-w-xl">
              <motion.p variants={fadeIn} className="mb-5 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/50">{block.eyebrow}</motion.p>
              <motion.h3 variants={fadeIn} className="font-serif text-5xl italic leading-[0.95] text-white sm:text-7xl">{block.title}</motion.h3>
              <motion.p variants={fadeIn} className="mt-7 text-lg font-light leading-8 text-white/62">{block.description}</motion.p>
              <motion.div variants={fadeIn} className="mt-8 flex flex-wrap gap-3">
                {block.tags.map((tag) => (
                  <span key={tag} className="liquid-glass rounded-full px-4 py-2 text-xs uppercase tracking-[0.18em] text-white/70 hover:bg-white/10 transition">{tag}</span>
                ))}
              </motion.div>
              <motion.div variants={fadeIn} className="mt-9">
                <LiquidButton variant="primary">View Portfolio</LiquidButton>
              </motion.div>
            </div>
            <motion.div variants={fadeIn} className="liquid-glass group overflow-hidden p-4 relative">
              <motion.img 
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.7 }}
                src={block.gif} 
                alt="" 
                className="aspect-[1.18/1] w-full rounded-[6px] object-cover opacity-80 mix-blend-screen transition duration-500 group-hover:opacity-100" 
              />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Services() {
  const services = [
    ['solar:code-square-bold-duotone', 'Website Development', 'Custom sites with responsive layouts, fast performance, and premium interaction details.'],
    ['solar:document-add-bold-duotone', 'Landing Pages', 'Focused pages built to present your offer clearly and convert attention into action.'],
    ['solar:widget-bold-duotone', 'React Applications', 'Dynamic application interfaces using React patterns that stay scalable and clean.'],
    ['solar:figma-bold-duotone', 'UI/UX Design', 'Interface systems shaped around clarity, hierarchy, and smooth user journeys.'],
    ['solar:palette-bold-duotone', 'Tailwind CSS Development', 'Production-friendly styling with precise utility systems and responsive polish.'],
    ['solar:stars-bold-duotone', 'AI Website Development', 'AI-powered web experiences, assistants, generators, and smart user workflows.']
  ];

  return (
    <section id="services" className="bg-black py-28">
      <div className="relative z-10 mx-auto max-w-7xl px-4">
        <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <motion.div variants={fadeIn}>
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/50">Services</p>
            <h2 className="font-serif text-6xl italic leading-none text-white sm:text-8xl">What I build</h2>
          </motion.div>
          <motion.p variants={fadeIn} className="max-w-lg text-lg font-light leading-8 text-white/60">A compact studio-style service set for founders, creators, and teams that need polished digital presence.</motion.p>
        </motion.div>
        <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map(([icon, title, copy]) => (
            <motion.article 
              key={title} 
              variants={fadeIn} 
              whileHover={{ y: -5 }}
              className="liquid-glass min-h-[280px] p-8 transition-transform duration-300 group"
            >
              <span className="liquid-glass-strong mb-9 flex size-14 items-center justify-center rounded-full group-hover:scale-110 transition-transform duration-300">
                <iconify-icon icon={icon} width="26" height="26"></iconify-icon>
              </span>
              <h3 className="font-serif text-3xl italic text-white group-hover:text-white/90">{title}</h3>
              <p className="mt-4 text-sm font-light leading-7 text-white/58">{copy}</p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function AnimatedCounter({ from, to, duration = 2, suffix = "" }) {
  const nodeRef = useRef();
  const isInView = useInView(nodeRef, { once: true, margin: "-100px" });
  
  useEffect(() => {
    if (!isInView) return;
    
    const node = nodeRef.current;
    
    const controls = animate(from, to, {
      duration,
      onUpdate(value) {
        if(node) {
            node.textContent = Math.round(value) + suffix;
        }
      },
    });

    return () => controls.stop();
  }, [from, to, isInView, duration, suffix]);

  return <span ref={nodeRef}>{from}{suffix}</span>;
}

function Stats() {
  const items = [
    { value: 6, suffix: '+', label: 'Core services', isCounter: true },
    { value: 100, suffix: '%', label: 'Responsive builds', isCounter: true },
    { value: 2026, suffix: '', label: 'Modern standards', isCounter: true },
    { value: '24/7', suffix: '', label: 'Digital presence', isCounter: false }
  ];
  return (
    <section className="relative overflow-hidden bg-black py-24">
      <div className="absolute inset-0 z-0">
        <HlsVideo src={statsVideo} saturate={false} className="h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-black/55" />
      </div>
      <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="relative z-10 mx-auto max-w-7xl px-4">
        <motion.div variants={fadeIn} className="rounded-[8px] border border-white/5 bg-white/[0.03] p-8 shadow-glass backdrop-blur-xl sm:p-12 transition-transform hover:scale-[1.01] duration-500">
          <div className="grid gap-8 md:grid-cols-4">
            {items.map((item, idx) => (
              <motion.div key={item.label} variants={fadeIn}>
                <p className="font-serif text-5xl italic text-white sm:text-6xl">
                  {item.isCounter ? <AnimatedCounter from={0} to={item.value} suffix={item.suffix} /> : item.value}
                </p>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/48">{item.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

function Pricing() {
  const plans = [
    ['Starter', 'For simple business pages and personal launches.', ['Responsive landing page', 'Modern UI styling', 'Contact integration']],
    ['Professional', 'For polished websites with stronger content depth.', ['Multi-section website', 'React/Tailwind build', 'Portfolio or service flow']],
    ['Premium', 'For custom interfaces, dashboards, and AI features.', ['Advanced interactions', 'Dashboard or app UI', 'AI-powered experiences']]
  ];
  return (
    <section id="pricing" className="bg-black py-28">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="mb-16">
          <motion.p variants={fadeIn} className="mb-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/50">Pricing</motion.p>
          <motion.h2 variants={fadeIn} className="font-serif text-6xl italic leading-none text-white sm:text-8xl">Choose a path</motion.h2>
        </motion.div>
        <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="grid gap-4 md:grid-cols-3">
          {plans.map(([name, copy, features], index) => (
            <motion.article 
              key={name} 
              variants={fadeIn} 
              whileHover={{ y: -8, scale: 1.02 }}
              className="liquid-glass flex min-h-[420px] flex-col justify-between p-8 transition-all duration-300 hover:shadow-[0_20px_40px_rgba(255,255,255,0.05)]"
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-white/45">Plan 0{index + 1}</p>
                <h3 className="mt-8 font-serif text-5xl italic text-white">{name}</h3>
                <p className="mt-5 text-base font-light leading-7 text-white/58">{copy}</p>
              </div>
              <ul className="mt-10 space-y-4">
                {features.map((feature, i) => (
                  <motion.li 
                    key={feature} 
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * i }}
                    viewport={{ once: true }}
                    className="flex items-center gap-3 text-sm text-white/72"
                  >
                    <span className="size-1.5 rounded-full bg-white" />
                    {feature}
                  </motion.li>
                ))}
              </ul>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function LeadershipContact() {
  const cards = [
    ['Profile', 'Usman Raza', 'Web Developer & Designer'],
    ['WhatsApp', '+92 325 6957705', 'Direct project inquiries'],
    ['Instagram', '@usmanraza7861122', 'Portfolio updates and messages']
  ];
  return (
    <section id="contact" className="bg-black py-28">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="mb-16">
          <motion.p variants={fadeIn} className="mb-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/50">Contact</motion.p>
          <motion.h2 variants={fadeIn} className="font-serif text-6xl italic leading-none text-white sm:text-8xl">Start the build</motion.h2>
        </motion.div>
        <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="grid gap-4 md:grid-cols-3">
          {cards.map(([eyebrow, title, copy]) => (
            <motion.article 
              key={eyebrow} 
              variants={fadeIn} 
              whileHover={{ scale: 1.03 }}
              className="liquid-glass flex min-h-[260px] flex-col justify-between p-8 transition-transform duration-300 hover:bg-white/[0.03]"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-white/45">{eyebrow}</p>
              <div>
                <h3 className="font-serif text-4xl italic text-white">{title}</h3>
                <p className="mt-4 text-sm font-light leading-7 text-white/58">{copy}</p>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function CtaFooter() {
  const steps = [
    ['STEP 01', 'Share your idea'],
    ['STEP 02', 'Shape the design'],
    ['STEP 03', 'Launch the experience']
  ];
  return (
    <footer className="relative overflow-hidden bg-black pt-28">
      <div className="absolute inset-0 z-0">
        <HlsVideo src={footerVideo} className="h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-black to-transparent" />
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-4">
        <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="max-w-5xl">
          <motion.p variants={fadeIn} className="mb-5 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/50">Usman Raza</motion.p>
          <motion.h2 variants={fadeIn} className="font-serif text-6xl italic leading-[0.92] text-white sm:text-8xl lg:text-9xl">Web Developer & Designer</motion.h2>
        </motion.div>
        <motion.div variants={staggerContainer} initial="initial" whileInView="whileInView" className="mt-16 grid gap-4 md:grid-cols-3">
          {steps.map(([step, label]) => (
            <motion.div 
              key={step} 
              variants={fadeIn} 
              whileHover={{ y: -5 }}
              className="liquid-glass p-7 transition-transform duration-300"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-white/45">{step}</p>
              <p className="mt-12 font-serif text-3xl italic text-white">{label}</p>
            </motion.div>
          ))}
        </motion.div>
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-24 flex flex-col gap-6 border-t border-white/10 py-8 text-sm text-white/50 md:flex-row md:items-center md:justify-between"
        >
          <p>Copyright © 2026 Usman Raza</p>
          <div className="flex gap-6">
            <a href="#home" className="transition hover:text-white">Home</a>
            <a href="#pricing" className="transition hover:text-white">Pricing</a>
            <a href="#contact" className="transition hover:text-white">Contact</a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-black text-white"
    >
      <Navbar />
      <Hero />
      <About />
      <FeaturesChess />
      <Services />
      <Stats />
      <Pricing />
      <LeadershipContact />
      <CtaFooter />
    </motion.div>
  );
}
