export function scrollToSection(sectionId: string, headerEl?: HTMLElement | null) {
  const cleanId = sectionId.replace(/^#/, '');
  if (!cleanId) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const target = document.getElementById(cleanId);
  if (!target) return;

  const getHeaderHeight = () => {
    const el = headerEl || document.querySelector('header');
    return el ? el.getBoundingClientRect().height : 96;
  };

  const computeDesiredTop = () => {
    const headerHeight = getHeaderHeight();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    const rectTop = target.getBoundingClientRect().top;
    return Math.max(0, Math.round(rectTop + scrollTop - headerHeight));
  };

  window.scrollTo({ top: computeDesiredTop(), behavior: 'smooth' });

  // Re-verify alignment after smooth scroll & layout settle (e.g. sticky promo collapse)
  window.setTimeout(() => {
    const headerHeight = getHeaderHeight();
    const currentOffset = target.getBoundingClientRect().top - headerHeight;
    if (Math.abs(currentOffset) > 6) {
      window.scrollTo({ top: computeDesiredTop(), behavior: 'smooth' });
    }
  }, 550);
}
