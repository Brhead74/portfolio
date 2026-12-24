'use client';
import { useEffect, useRef, useState } from "react";
import "./HeroVideo.css";
import { heroVideos } from "../heroVideos";
import { localize, useLocale } from "../i18n/LocaleContext";

// 16:9 video frame with a clip switcher. Calls onFail when the file can't
// be loaded so the hero can show the portrait instead.
const HeroVideo = ({ onFail }) => {
  const { t, locale } = useLocale();
  const videoRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  // Reload and play when the clip changes.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.load();
    if (!reduced) el.play().catch(() => {});
  }, [index, reduced]);

  const current = heroVideos[index];

  return (
    <div className="hero-video">
      <div className="hero-video-frame">
        <video
          ref={videoRef}
          className="hero-video-el"
          src={current.src}
          muted
          loop
          playsInline
          autoPlay={!reduced}
          controls={reduced}
          preload="metadata"
          aria-label={t("home.hero.videoLabel")}
          onError={onFail}
        />
      </div>

      <div className="hero-video-tabs" role="group" aria-label={t("home.hero.videoSwitch")}>
        {heroVideos.map((v, i) => (
          <button
            key={v.id}
            type="button"
            className="hero-video-tab"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {localize(v.label, locale)}
          </button>
        ))}
      </div>
    </div>
  );
};

export default HeroVideo;
