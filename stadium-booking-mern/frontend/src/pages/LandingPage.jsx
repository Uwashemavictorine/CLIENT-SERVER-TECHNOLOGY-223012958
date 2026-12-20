import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";

const steps = [
  {
    number: "01",
    title: "Find your match",
    description: "Browse upcoming fixtures and choose the game you want to see.",
  },
  {
    number: "02",
    title: "Choose your seat",
    description: "Explore the stadium map and select an available seat.",
  },
  {
    number: "03",
    title: "Show your ticket",
    description: "Keep your ticket QR code handy and have it checked at the gate.",
  },
];

const features = [
  {
    icon: "01",
    title: "Pick the view you want",
    description: "See seat availability by section and row before you book.",
  },
  {
    icon: "02",
    title: "Keep tickets together",
    description: "Find your match tickets and QR codes in one place.",
  },
  {
    icon: "03",
    title: "Get through the gate",
    description: "Gate staff can scan each ticket and confirm entry status.",
  },
];

export default function LandingPage() {
  const { token } = useAuth();

  return (
    <div className="landing-page">
      <section className="landing-hero">
        <div className="landing-hero-copy">
          <span className="hero-kicker"><span className="hero-kicker-dot" /> MADE FOR MATCHDAY</span>
          <h1>Be there for<br /><span>the big moments.</span></h1>
          <p>Find your match, choose your seat, and keep your ticket ready on your phone.</p>
          <div className="landing-actions">
            <Link className="btn btn-large hero-cta" to={token ? "/matches" : "/login"}>
              {token ? "Browse matches" : "Get started"} <span aria-hidden="true">→</span>
            </Link>
            <a className="hero-secondary" href="#how-it-works">See how it works</a>
          </div>
          <div className="hero-note">
            <span className="hero-note-icon" aria-hidden="true">✓</span>
            Up to 4 tickets per fan, per match
          </div>
        </div>

        <div className="ticket-scene" aria-hidden="true">
          <div className="scene-orbit scene-orbit-one" />
          <div className="scene-orbit scene-orbit-two" />
          <div className="ticket-card">
            <div className="ticket-topline">
              <span className="ticket-brand-mark">ST</span>
              <span className="ticket-label">YOUR MATCHDAY PASS</span>
            </div>
            <div className="ticket-event">
              <span className="ticket-overline">ONE GREAT NIGHT</span>
              <strong>YOUR NEXT<br />LIVE MATCH</strong>
              <span className="ticket-event-caption">The crowd. The noise. The moment.</span>
            </div>
            <div className="ticket-divider"><span /><span /></div>
            <div className="ticket-seat-details">
              <div><span>SECTION</span><strong>YOUR PICK</strong></div>
              <div><span>ROW</span><strong>YOUR VIEW</strong></div>
              <div><span>SEAT</span><strong>YOUR SPOT</strong></div>
            </div>
            <div className="ticket-bottom">
              <span>READY WHEN YOU ARE</span>
              <span className="ticket-code" />
            </div>
          </div>
          <div className="scene-caption"><span className="scene-caption-dot" /> YOUR SEAT IS WAITING</div>
        </div>
      </section>

      <section className="landing-section feature-section" aria-labelledby="features-heading">
        <div className="landing-section-heading">
          <span className="eyebrow">EVERYTHING IN ONE PLACE</span>
          <h2 id="features-heading">Matchday, made simple.</h2>
          <p>From choosing a seat to walking through the gate, know what to expect.</p>
        </div>
        <div className="landing-feature-grid">
          {features.map((feature) => (
            <article className="landing-feature" key={feature.title}>
              <span className="feature-number">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section how-section" id="how-it-works" aria-labelledby="how-heading">
        <div className="landing-section-heading">
          <span className="eyebrow">THREE QUICK STEPS</span>
          <h2 id="how-heading">From kickoff plans to your seat.</h2>
          <p>Booking is straightforward. Your ticket stays easy to find.</p>
        </div>
        <div className="landing-steps">
          {steps.map((step) => (
            <article className="landing-step" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-roles" aria-label="Tools for fans and gate staff">
        <article className="landing-role-card fan-role">
          <span className="eyebrow">FOR FANS</span>
          <h2>Your seat. Your matchday.</h2>
          <p>Browse fixtures, pick available seats, and find your ticket QR codes when it is time to go.</p>
          <Link to={token ? "/matches" : "/login"} className="role-link">
            {token ? "Browse matches" : "Join as a fan"} <span aria-hidden="true">→</span>
          </Link>
        </article>
        <article className="landing-role-card staff-role">
          <span className="eyebrow">FOR GATE STAFF</span>
          <h2>Keep matchday moving.</h2>
          <p>Set up matches and seats, validate tickets at the gate, and review sales by section.</p>
          <Link to={token ? "/matches" : "/login"} className="role-link">
            {token ? "Open staff tools" : "Staff sign in"} <span aria-hidden="true">→</span>
          </Link>
        </article>
      </section>

      <section className="landing-bottom-cta">
        <div>
          <span className="eyebrow">THE NEXT MATCH IS YOURS</span>
          <h2>Make some noise in person.</h2>
          <p>Your next live moment starts with a seat.</p>
        </div>
        <Link className="btn btn-large landing-bottom-button" to={token ? "/matches" : "/login"}>
          {token ? "See matches" : "Find your match"} <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
