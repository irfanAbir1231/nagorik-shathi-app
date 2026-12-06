import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HeroSlider } from '@/components/landing/HeroSlider';
import { AppSlider } from '@/components/landing/AppSlider';

/**
 * Landing sliders: controls are named, state is exposed, and anything that
 * auto-moves can be paused (WCAG 2.2.2).
 */

beforeEach(() => {
  // jsdom has neither matchMedia nor element scrolling.
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  Element.prototype.scrollTo = (() => {}) as typeof Element.prototype.scrollTo;
});

const heroSlides = [1, 2, 3].map((n) => ({ src: `/s${n}.webp`, name: `Name ${n}`, place: `Place ${n}`, text: `Story ${n}` }));
const heroLabels = {
  region: 'Stories',
  prev: 'Previous story',
  next: 'Next story',
  pause: 'Pause slideshow',
  play: 'Play slideshow',
  goTo: ['Go to 1', 'Go to 2', 'Go to 3'],
  note: 'Sample photos',
};

describe('HeroSlider', () => {
  it('is a labelled carousel and shows one slide to assistive tech', () => {
    render(<HeroSlider slides={heroSlides} labels={heroLabels} />);
    expect(screen.getByRole('group', { name: 'Stories' })).toHaveAttribute('aria-roledescription', 'carousel');
    const visible = screen.getAllByRole('group', { hidden: false }).filter((g) => g.getAttribute('aria-roledescription') === 'slide');
    expect(visible).toHaveLength(1);
  });

  it('moves with the next/previous buttons and the dots, wrapping at the ends', () => {
    render(<HeroSlider slides={heroSlides} labels={heroLabels} />);
    expect(screen.getByText(/Story 1/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Next story' }));
    expect(screen.getByRole('button', { name: 'Go to 2' })).toHaveAttribute('aria-current', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Previous story' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous story' }));
    expect(screen.getByRole('button', { name: 'Go to 3' })).toHaveAttribute('aria-current', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Go to 1' }));
    expect(screen.getByRole('button', { name: 'Go to 1' })).toHaveAttribute('aria-current', 'true');
  });

  it('offers a pause/play control', () => {
    render(<HeroSlider slides={heroSlides} labels={heroLabels} />);
    // Reduced motion is on in this test, so autoplay is already off and the control offers Play.
    expect(screen.getByRole('button', { name: 'Play slideshow' })).toBeInTheDocument();
  });
});

describe('AppSlider', () => {
  const slides = ['nagorik', 'blood', 'sanket'].map((id) => ({
    id,
    name: `App ${id}`,
    eyebrow: 'eyebrow',
    tagline: '',
    body: `Body ${id}`,
    gradient: 'none',
    stage: <div>stage {id}</div>,
    action: <span>action {id}</span>,
  }));
  const labels = {
    region: 'Our apps',
    prev: 'Previous app',
    next: 'Next app',
    pause: 'Pause app slides',
    play: 'Play app slides',
    goTo: slides.map((s) => `Go to ${s.name}`),
  };

  it('renders every app, with only the current slide reachable', () => {
    const { container } = render(<AppSlider slides={slides} labels={labels} />);
    expect(screen.getByRole('region', { name: 'Our apps' }) ?? container).toBeTruthy();
    const articles = container.querySelectorAll('article');
    expect(articles).toHaveLength(3);
    expect(articles[0]).not.toHaveAttribute('aria-hidden', 'true');
    expect(articles[1]).toHaveAttribute('aria-hidden', 'true');
    expect(articles[2]).toHaveAttribute('aria-hidden', 'true');
  });

  it('changes the current app with the buttons and dots', () => {
    const { container } = render(<AppSlider slides={slides} labels={labels} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next app' }));
    expect(container.querySelectorAll('article')[1]).not.toHaveAttribute('aria-hidden', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Go to App sanket' }));
    expect(screen.getByRole('button', { name: 'Go to App sanket' })).toHaveAttribute('aria-current', 'true');
  });
});

describe('IntroVideo', () => {
  it('requests no video until play is pressed, then plays it with controls', async () => {
    const { IntroVideo } = await import('@/components/landing/IntroVideo');
    const { container } = render(<IntroVideo src="/v.mp4" poster="/p.webp" playLabel="Play the video" title="Intro" />);
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/p.webp');
    fireEvent.click(screen.getByRole('button', { name: 'Play the video' }));
    const video = container.querySelector('video');
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute('src', '/v.mp4');
    expect(video).toHaveAttribute('controls');
    expect(screen.queryByRole('button', { name: 'Play the video' })).not.toBeInTheDocument();
  });
});
