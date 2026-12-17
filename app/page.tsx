"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, Menu } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

export default function HomePage() {
  const reduceMotion = useReducedMotion();

  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="EVERSION beranda">
          E<span>/</span>V
        </a>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          <a href="#identity">Identitas</a>
          <a href="#manifesto">Manifesto</a>
          <a href="#community">Komunitas</a>
        </nav>
        <a className="header-action" href="/login">
          Member access <ArrowUpRight size={15} />
        </a>
        <a className="mobile-menu" href="#manifesto" aria-label="Lompat ke manifesto">
          <Menu size={22} />
        </a>
      </header>

      <section className="hero" id="identity">
        <div className="hero-index"><span>EST. / OUR GENERATION</span><span>01 — 03</span></div>
        <div className="hero-copy">
          <motion.p
            className="eyebrow"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
          >
            A GENERATION WITH A POINT OF VIEW
          </motion.p>
          <motion.h1
            initial={reduceMotion ? false : { opacity: 0, y: 38 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.08, ease }}
          >
            EVERS<span className="hero-italic">I</span>ON<span className="period">.</span>
          </motion.h1>
          <motion.div
            className="hero-bottom"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.24, ease }}
          >
            <p className="motto">INTUS SOLIDI,<br />FORIS INVICTI.</p>
            <p className="hero-description">
              Solid di dalam. Tak terbendung di luar.<br />
              Bukan sekadar nama, melainkan cara kami melangkah.
            </p>
            <a className="round-link" href="#manifesto" aria-label="Jelajahi EVERSION">
              <ArrowDownRight size={22} />
            </a>
          </motion.div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-ring art-ring-one" />
          <div className="art-ring art-ring-two" />
          <div className="art-slice" />
          <span className="art-vertical">INTUS SOLIDI · FORIS INVICTI ·</span>
          <span className="art-number">EV—01</span>
        </div>
        <div className="hero-foot"><span>BUILT BY MANY. HELD BY ONE.</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <motion.section
        className="manifesto section-pad"
        id="manifesto"
        initial={reduceMotion ? false : { opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.85, ease }}
      >
        <div className="section-kicker"><span>01 / THE PRINCIPLE</span><span>OUR MANIFESTO</span></div>
        <div className="manifesto-grid">
          <h2>Strong at<br />the <em>core.</em><br />Unbound<br />by the <em>edge.</em></h2>
          <div className="manifesto-aside">
            <span className="orange-rule" />
            <p className="manifesto-lead">Kami tumbuh dengan latar yang berbeda, tetapi memilih untuk bergerak dengan satu arah.</p>
            <p className="manifesto-body">EVERSION adalah ruang untuk menyimpan cerita, merawat hubungan, dan membawa nilai yang kami bangun bersama ke mana pun perjalanan berlanjut.</p>
            <span className="manifesto-sign">INTUS SOLIDI, FORIS INVICTI — EVERSION</span>
          </div>
        </div>
      </motion.section>

      <motion.section
        className="community section-pad"
        id="community"
        initial={reduceMotion ? false : { opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.85, ease }}
      >
        <div className="section-kicker"><span>02 / THE COLLECTIVE</span><span>MORE THAN A CLASS</span></div>
        <div className="community-row">
          <div>
            <p className="eyebrow">ONE NAME. MANY STORIES.</p>
            <h2>Made of<br /><em>many.</em></h2>
          </div>
          <div className="community-note">
            <p>Setiap orang membawa cerita sendiri. Di sini, semuanya punya tempat.</p>
            <a href="/login" className="text-link">Masuk ke ruang anggota <ArrowUpRight size={16} /></a>
          </div>
        </div>
        <div className="community-stamp"><span>EVERSION</span><span>EST. TOGETHER</span><span>∞</span></div>
      </motion.section>

      <footer className="site-footer">
        <a className="footer-brand" href="/">EVERSION<span>.</span></a>
        <p>INTUS SOLIDI, FORIS INVICTI</p>
        <span>© {new Date().getFullYear()} EVERSION</span>
      </footer>
    </main>
  );
}