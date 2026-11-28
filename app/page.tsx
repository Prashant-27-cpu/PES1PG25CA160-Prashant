
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <nav className="navbar">
        <h2>Event<span>Sphere</span></h2>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/events">Events</Link>
          <Link href="/login">Login</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <p className="tagline">DISCOVER · CONNECT · CELEBRATE</p>

          <h1>
            Every Event Has
            <br />
            A Story To Tell.
          </h1>

          <p>
            Discover exciting events, explore new experiences
            and reserve your place at the events that matter.
          </p>

          <Link href="/events" className="hero-button">
            Explore Events →
          </Link>
        </div>
      </section>

      <section className="features">
        <h2>Everything You Need</h2>

        <div className="feature-grid">
          <div className="feature-card">
            <h3>🎉 Discover Events</h3>
            <p>Explore upcoming events and find experiences you love.</p>
          </div>

          <div className="feature-card">
            <h3>📝 Easy Registration</h3>
            <p>Register for your favourite events with ease.</p>
          </div>

          <div className="feature-card">
            <h3>⚡ Event Management</h3>
            <p>Administrators can create, update and manage events.</p>
          </div>
        </div>
      </section>

      <footer>
        <h3>EventSphere</h3>
        <p>Discover experiences. Create memories.</p>
        <p>© 2026 EventSphere. All rights reserved.</p>
      </footer>
    </main>
  );
}
