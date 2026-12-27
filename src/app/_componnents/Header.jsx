"use client";
import { useEffect, useState } from "react";
import "./HeaderMenu.css";
import { useLocale } from "../i18n/LocaleContext";
import LanguageToggle from "./LanguageToggle";

const HeaderMenu = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useLocale();

  const toggleMenu = () => setMenuOpen((prev) => !prev);
  const closeMenu = () => setMenuOpen(false);

  const headerTitle = "Maxime Constantineau";

  // While the menu is open: lock page scroll and let Escape close it.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="top-bar">
        <div className="brand-block">
          <a className="site-title" href="/">
            <span className="site-title-text">{headerTitle}</span>
          </a>
          <span className="site-kicker">{t("header.kicker")}</span>
        </div>

        <nav className="desktop-nav" aria-label="Primary">
          <a href="/">{t("header.nav.accueil")}</a>
          <a href="/#work">{t("header.nav.projets")}</a>
          <a href="/#timeline">{t("header.nav.parcours")}</a>
          <a href="/commander-match">Commander Match</a>
          <a href="/#contact" className="nav-cta">{t("header.nav.contact")}</a>
          <LanguageToggle />
        </nav>

        <div className="mobile-controls">
          <LanguageToggle />
          <button
            type="button"
            className="hamburger-menu"
            onClick={toggleMenu}
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            <span className="bar"></span>
            <span className="bar"></span>
          </button>
        </div>
      </div>

      <div
        id="site-menu"
        className={`menu-container ${menuOpen ? "open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="menu-top">
          <a className="site-title" href="/" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>
            <span className="site-title-text">{headerTitle}</span>
          </a>
          <button
            type="button"
            className="close-button"
            onClick={closeMenu}
            aria-label="Close menu"
            tabIndex={menuOpen ? 0 : -1}
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </div>

        <nav className="menu-links" aria-label="Site navigation">
          <a href="/" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>{t("header.nav.accueil")}</a>
          <a href="/#work" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>{t("header.nav.projets")}</a>
          <a href="/#timeline" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>{t("header.nav.parcours")}</a>
          <a href="/commander-match" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>Commander Match</a>
          <a href="/#contact" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>{t("header.nav.contact")}</a>
        </nav>

        <footer className="menu-footer">
          <div className="menu-socials">
            <a href="https://www.instagram.com/half_alive_artist/" target="_blank" rel="noreferrer" tabIndex={menuOpen ? 0 : -1}>Instagram</a>
            <a href="https://www.linkedin.com/in/max-const" target="_blank" rel="noreferrer" tabIndex={menuOpen ? 0 : -1}>LinkedIn</a>
          </div>
          <p>{t("header.menu.footer1")}</p>
        </footer>
      </div>
    </header>
  );
};

export default HeaderMenu;
