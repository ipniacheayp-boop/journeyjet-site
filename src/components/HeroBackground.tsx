const HeroBackground = () => (
  <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
    <picture>
      <source type="image/webp" srcSet="/images/hero-flights-hotels-768.webp 768w, /images/hero-flights-hotels-1280.webp 1280w, /images/hero-flights-hotels-1920.webp 1920w" sizes="100vw" />
      <img src="/images/hero-flights-hotels.jpg" alt="" width={1920} height={1080} {...{ fetchpriority: "high" }} loading="eager" decoding="async" className="absolute inset-0 h-full w-full object-cover object-center" />
    </picture>
    <div className="absolute inset-0 bg-foreground/60" />
  </div>
);
export default HeroBackground;
