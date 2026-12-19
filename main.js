
  // Hero icon dock, reusing the card icons
  document.querySelectorAll('.card').forEach(card => {
    if (card.href && card.querySelector('.icon')) {
      const link = document.createElement('a');
      link.href = card.href;
      link.setAttribute('aria-label', card.querySelector('h3').textContent);
      link.append(card.querySelector('.icon').cloneNode(true));
      document.querySelector('.dock').append(link);
    }

    // Glow follows the pointer
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', e.clientX - r.left + 'px');
      card.style.setProperty('--y', e.clientY - r.top + 'px');
    });
  });

  // Copy the email, for visitors without a mail app set up
  const copy = document.querySelector('.copy');
  const label = copy && copy.textContent;
  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.email);
      copy.textContent = 'Email copied ✓';
    } catch {
      copy.textContent = copy.dataset.email;
    }
    setTimeout(() => (copy.textContent = label), 2500);
  });

  // Sponsor form: builds an email in the visitor's own mail app (no server needed)
  document.querySelector('#inquiry')?.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const subject = `RDOS banner ad inquiry: ${d.get('business')}`;
    const body = `Name: ${d.get('name')}\nBusiness: ${d.get('business')}\n\n${d.get('message')}`;
    location.href = `mailto:rdostudio2026@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    e.target.querySelector('.status').textContent =
      'Check your email app and press send. Nothing opened? Email rdostudio2026@gmail.com directly.';
  });

  // Fade sections in on scroll
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const seen = new IntersectionObserver(entries => entries.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); }
    }));
    document.documentElement.classList.add('js');
    document.querySelectorAll('.card, .feature, .sponsor-box, .inquiry').forEach(el => {
      el.classList.add('reveal');
      el.addEventListener('transitionend', () => el.classList.remove('reveal', 'in'), { once: true });
      seen.observe(el);
    });
  }

  // Advertiser form: builds an email in the visitor's own mail app
  document.querySelector('#advertise')?.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const subject = `Ad inquiry: ${d.get('business')}`;
    const body = [
      `Name: ${d.get('name')}`,
      `Email: ${d.get('email')}`,
      `Business or project: ${d.get('business')}`,
      `Website or social page: ${d.get('link')}`,
      `Duration: ${d.get('duration')}`,
      `Banner image: ${d.get('banner') || 'will send later'}`,
      '',
      d.get('message'),
    ].join('\n');
    location.href = `mailto:rdostudio2026@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    e.target.querySelector('.status').textContent =
      'Check your email app and press send. Nothing opened? Email rdostudio2026@gmail.com directly.';
  });
