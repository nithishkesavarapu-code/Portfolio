import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { House, User, CodeXml, Layers, Mail, Briefcase, TerminalSquare, Menu, X } from 'lucide-react';

const navItems = [
  { name: 'Home', icon: House, id: 'home', href: '/home' },
  { name: 'About', icon: User, id: 'about', href: '/about' },
  { name: 'Experience', icon: Briefcase, id: 'experience', href: '/experience' },
  { name: 'Projects', icon: CodeXml, id: 'projects', href: '/projects' },
  { name: 'Skills', icon: Layers, id: 'skills', href: '/skills' },
  { name: 'Coding', icon: TerminalSquare, id: 'coding', href: '/coding' },
  { name: 'Contact', icon: Mail, id: 'contact', href: '/contact' },
];

const Navbar = () => {
  const [active, setActive] = useState('Home');
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [useCollapsed, setUseCollapsed] = useState(false);
  const pillRef = useRef(null);
  const containerRef = useRef(null);
  const checkOverflow = useCallback(() => {
    const threshold = 1024;
    setUseCollapsed(window.innerWidth < threshold);
  }, []);

  useEffect(() => {
    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [checkOverflow]);

  const handleNavClick = useCallback((e, item) => {
    e.preventDefault();
    setActive(item.name);
    setIsOpen(false);
    document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
    if (window.location.pathname !== item.href || window.location.hash) {
      history.replaceState(null, '', item.href);
    }
  }, []);

  useEffect(() => {
    const initialPath = window.location.pathname.replace(/^\/+|\/+$/g, '');
    const initialHash = window.location.hash.replace(/^#/, '');
    const initialTarget = initialPath || initialHash;
    if (initialTarget && initialTarget !== 'home') {
      const targetEl = document.getElementById(initialTarget);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'auto' });
      }
    }

    const updateActiveSection = () => {
      setScrolled(window.scrollY > 20);
      const scrollMid = window.scrollY + window.innerHeight * 0.4;
      let closestItem = navItems[0];
      let closestDist = Infinity;
      navItems.forEach((item) => {
        const el = document.getElementById(item.id);
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const dist = Math.abs(top - scrollMid);
        if (top <= scrollMid + window.innerHeight * 0.15 && dist < closestDist) {
          closestDist = dist;
          closestItem = item;
        }
      });
      setActive(closestItem.name);
      if (window.location.pathname !== closestItem.href || window.location.hash) {
        history.replaceState(null, '', closestItem.href);
      }
    };
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection();
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  useEffect(() => {
    const close = () => setIsOpen(false);
    window.addEventListener('scroll', close);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close);
      window.removeEventListener('resize', close);
    };
  }, []);

  const navBg = scrolled
    ? 'bg-black/70 backdrop-blur-2xl border border-white/10 shadow-[0_0_30px_rgba(34,211,238,0.15)]'
    : 'bg-white/5 backdrop-blur-lg border border-white/10';

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex justify-center"
        style={{ maxWidth: 'calc(100vw - 32px)' }}
      >
        <div ref={containerRef} className={`flex items-center p-1.5 rounded-full transition-all duration-500 ${navBg}`}>

          {!useCollapsed && (
            <>
              {navItems.map((item) => {
                const isActive = active === item.name;
                const isHovered = hoveredNode === item.name;
                const showLabel = isActive || isHovered;
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item)}
                    onMouseEnter={() => setHoveredNode(item.name)}
                    onMouseLeave={() => setHoveredNode(null)}
                    className="relative group px-3 py-2.5 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <div className={`absolute inset-0 rounded-full transition-colors ${isActive ? '' : 'group-hover:bg-white/5'}`} />
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full border border-cyan-400/30 shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <div className="flex items-center gap-2 relative z-10 pointer-events-none">
                      <Icon
                        size={18}
                        className={`transition-colors duration-300 ${isActive ? 'text-cyan-400' : 'text-gray-400 group-hover:text-white'}`}
                        strokeWidth={isActive ? 2.5 : 2}
                      />
                      <AnimatePresence>
                        {showLabel && (
                          <motion.span
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: 'auto', opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className={`text-sm font-medium whitespace-nowrap overflow-hidden ${isActive ? 'text-cyan-400' : 'text-white'}`}
                          >
                            {item.name}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                  </a>
                );
              })}
            </>
          )}

          {useCollapsed && (
            <div className="flex items-center gap-1 px-3 py-1.5">
              <span className="text-sm font-semibold mr-2 text-white">
                {active}
              </span>

              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-full transition-all text-white hover:bg-white/10"
                aria-label="Open menu"
              >
                <AnimatePresence mode="wait">
                  {isOpen
                    ? <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}><X size={22} /></motion.span>
                    : <motion.span key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.18 }}><Menu size={22} /></motion.span>
                  }
                </AnimatePresence>
              </button>
            </div>
          )}
        </div>
      </motion.nav>

      <AnimatePresence>
        {isOpen && useCollapsed && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed inset-0 z-40 flex flex-col pt-28 px-8 pb-10 backdrop-blur-3xl bg-black/70"
          >
            <div className="flex flex-col gap-3 flex-grow justify-center">
              {navItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = active === item.name;
                return (
                  <motion.a
                    key={item.name}
                    href={item.href}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04 }}
                    onClick={(e) => handleNavClick(e, item)}
                    className={`flex items-center gap-5 px-5 py-4 rounded-2xl transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/30'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <Icon size={22} className={isActive ? 'text-cyan-400' : 'text-gray-400'} />
                    <span className={`text-lg font-medium ${isActive ? 'text-cyan-400' : 'text-white'}`}>
                      {item.name}
                    </span>
                  </motion.a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
