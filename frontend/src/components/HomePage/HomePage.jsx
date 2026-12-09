import PropTypes from "prop-types";
import "./HomePage.css";

// Landing page anyone can see. It explains how the app fits together, in
// order, so it's clear where each step happens.
// Jharshini is writing the final content for this page.
const STEPS = [
  {
    view: "recipes",
    title: "Find recipes",
    text: "Search 8,000 recipes and filter by diet, cooking time, and more.",
    action: "Browse all recipes",
  },
  {
    view: "plans",
    title: "Plan your week",
    text: "Add recipes to breakfast, lunch, or dinner, and get ideas that reuse what you're already buying.",
    action: "Open meal plans",
  },
  {
    view: "pantry",
    title: "Track your pantry",
    text: "Keep a list of what you have and when it needs to be used.",
    action: "Open your pantry",
  },
  {
    view: "pantry-search",
    title: "Cook from your pantry",
    text: "See recipes you can make with what you already have.",
    action: "Cook from your pantry",
  },
  {
    view: "grocery",
    title: "Make a grocery list",
    text: "Buy only what your recipes need and your pantry doesn't have.",
    action: "Open grocery lists",
  },
];

function HomePage({ isLoggedIn, onNavigate }) {
  return (
    <section className="home" aria-labelledby="home-title">
      <h1 id="home-title" className="home_title">
        Plan meals from what you already have
      </h1>
      <p className="home_intro">
        Pantry Planner helps you cook at home and waste less food.
        {!isLoggedIn &&
          " Browse recipes now, and create a free account when you're ready to plan."}
      </p>

      <ol className="home_steps">
        {STEPS.map((step) => (
          <li key={step.view} className="home_step">
            <h2 className="home_step-title">{step.title}</h2>
            <p className="home_step-text">{step.text}</p>
            <button
              type="button"
              className="home_step-button"
              onClick={() => onNavigate(step.view)}
            >
              {step.action}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

HomePage.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  onNavigate: PropTypes.func.isRequired,
};

export default HomePage;
