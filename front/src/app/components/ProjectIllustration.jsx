import { Icon } from './UI.jsx';

export default function ProjectIllustration() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="orbit orbit-outer" />
      <div className="orbit orbit-inner" />
      <div className="hero-tile hero-tile-calendar"><Icon name="calendar-blank" /></div>
      <div className="hero-tile hero-tile-tasks">
        <div><i /><span /></div>
        <div><i /><span /></div>
        <div><i /><span /></div>
      </div>
      <div className="hero-tile hero-tile-check"><Icon name="check" /></div>
    </div>
  );
}
