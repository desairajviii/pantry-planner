import { useEffect, useState } from "react";
import { getCurrentUser, logout } from "../../api/auth.js";
import AuthForm from "../AuthForm/AuthForm.jsx";
import NavBar from "../NavBar/NavBar.jsx";
import HomePage from "../HomePage/HomePage.jsx";
import "./App.css";
import RecipeBrowser from "../RecipeBrowser/RecipeBrowser.jsx";
import MealPlanList from "../MealPlanList/MealPlanList.jsx";
import PantryManager from "../PantryManager/PantryManager.jsx";
import PantrySearch from "../PantrySearch/PantrySearch.jsx";
import GroceryListIndex from "../GroceryListIndex/GroceryListIndex.jsx";
import HelpPage from "../HelpPage/HelpPage.jsx";

// The screens in the nav, in order. Guests can open the ones that don't
// require login; the rest send them to log in first.
const VIEWS = [
  { id: "home", label: "Home", requiresLogin: false },
  { id: "recipes", label: "All recipes", requiresLogin: false },
  { id: "plans", label: "Meal plans", requiresLogin: true },
  { id: "pantry", label: "Pantry", requiresLogin: true },
  { id: "pantry-search", label: "Cook from pantry", requiresLogin: true },
  { id: "grocery", label: "Grocery lists", requiresLogin: true },
  { id: "help", label: "How to use", requiresLogin: false },
];

const DEFAULT_TAGLINE = "Plan your week from what you already have.";

function App() {
  // undefined = still checking the session; null = logged out (a guest)
  const [user, setUser] = useState(undefined);
  const [view, setView] = useState("home");
  // Where to go after logging in, and why we asked
  const [afterLogin, setAfterLogin] = useState(null);
  const [loginReason, setLoginReason] = useState(DEFAULT_TAGLINE);
  const [error, setError] = useState("");

  // On first load, check whether the browser already has a login session
  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => {
        setUser(null);
        setError("Couldn't reach the server. Try refreshing the page.");
      });
  }, []);

  function showLogin(nextView, reason) {
    setAfterLogin(nextView);
    setLoginReason(reason);
    setView("login");
  }

  // Guests who open a member-only screen are asked to log in first,
  // then taken straight to that screen
  function navigate(viewId) {
    const target = VIEWS.find((v) => v.id === viewId);
    if (target?.requiresLogin && !user) {
      showLogin(
        viewId,
        `Log in or create a free account to use ${target.label}.`,
      );
      return;
    }
    setView(viewId);
  }

  // For actions that need an account, like Add to plan
  function requireLogin() {
    showLogin(
      view,
      "Log in or create a free account to add recipes to a meal plan.",
    );
  }

  function handleAuthenticated(newUser) {
    setUser(newUser);
    setView(afterLogin ?? "home");
    setAfterLogin(null);
    setLoginReason(DEFAULT_TAGLINE);
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      // Back to the public home page even if the request failed
      setUser(null);
      setView("home");
    }
  }

  function renderView() {
    const isLoggedIn = Boolean(user);

    if (view === "login") {
      return (
        <section className="app_auth" aria-labelledby="auth-title">
          <h1 id="auth-title" className="app_title">
            Pantry Planner
          </h1>
          <p className="app_tagline">{loginReason}</p>
          <AuthForm onAuthenticated={handleAuthenticated} />
        </section>
      );
    }
    if (view === "home") {
      return <HomePage isLoggedIn={isLoggedIn} onNavigate={navigate} />;
    }
    if (view === "recipes") {
      return (
        <RecipeBrowser isLoggedIn={isLoggedIn} onLoginRequired={requireLogin} />
      );
    }
    if (view === "plans") {
      return <MealPlanList />;
    }
    if (view === "pantry") {
      return <PantryManager />;
    }
    if (view === "pantry-search") {
      return <PantrySearch />;
    }
    if (view === "grocery") {
      return <GroceryListIndex />;
    }
    if (view === "help") {
      return <HelpPage />;
    }
    return null;
  }

  if (user === undefined) {
    return (
      <main className="app_main">
        <p className="app_status">Loading…</p>
      </main>
    );
  }

  return (
    <>
      <NavBar
        views={VIEWS}
        currentView={view}
        onNavigate={navigate}
        username={user?.username}
        onLogin={() => showLogin("home", DEFAULT_TAGLINE)}
        onLogout={handleLogout}
      />
      <main className="app_main">
        {error && (
          <p className="app_error" role="alert">
            {error}
          </p>
        )}
        {renderView()}
      </main>
    </>
  );
}

App.propTypes = {};
export default App;
