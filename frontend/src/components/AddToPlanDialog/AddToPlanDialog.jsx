import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  createMealPlan,
  getMealPlans,
  toEntryInput,
  updateMealPlan,
} from "../../api/mealPlans.js";
import { DAYS, SLOTS } from "../../config/mealSlots.js";
import { toDateInput } from "../../utils/dates.js";
import "./AddToPlanDialog.css";

// This week's Monday as "YYYY-MM-DD" in the user's own time zone,
// the default start for a new plan
function thisMonday() {
  const date = new Date();
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Pick a plan, day, and meal for one recipe.
// Uses the built-in <dialog> element, which closes with Esc and keeps
// keyboard focus inside while it's open.
// initialPlanId (optional): the plan to start on, e.g. when opened from
// that plan's own suggestions. Otherwise the first plan is selected.
function AddToPlanDialog({ recipe, initialPlanId, onClose }) {
  const dialogRef = useRef(null);
  const [plans, setPlans] = useState(null); // null while loading
  const [loadError, setLoadError] = useState("");
  const [planId, setPlanId] = useState("");
  const [day, setDay] = useState("mon");
  const [slot, setSlot] = useState("dinner");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(null); // modified for project 4:
  // - show confirmation in place of form after an add

  // Creating a plan without leaving the dialog (from the usability study:
  // a participant with no plan got sent away and didn't know what to do next)
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("This week");
  const [newWeek, setNewWeek] = useState(thisMonday);

  // Open as a modal as soon as it appears. StrictMode runs effects twice in
  // development, and showModal() throws if the dialog is already open.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  // Load the user's plans and pick which one to start on
  useEffect(() => {
    let ignore = false;
    getMealPlans()
      .then((data) => {
        if (ignore) return;
        setPlans(data);
        if (data.length === 0) return;
        // Start on the plan the dialog was opened from, if there is one
        const start = data.find((p) => p._id === initialPlanId) ?? data[0];
        setPlanId(start._id);
      })
      .catch((err) => {
        if (!ignore) setLoadError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [initialPlanId]);

  const plan = plans?.find((p) => p._id === planId);
  const existing = plan?.entries.find((e) => e.day === day && e.slot === slot);

  // The new-plan form shows when there are no plans yet, or when the user
  // chose "New plan"
  const showCreate =
    plans !== null && !saved && (plans.length === 0 || creating);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const created = await createMealPlan({
        name: newName.trim(),
        weekStart: newWeek,
        entries: [],
      });
      // Select the new plan, then the usual day and meal form appears
      setPlans((current) => [created, ...current]);
      setPlanId(created._id);
      setCreating(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function cancelCreate() {
    setCreating(false);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      // Replace whatever is in that day and meal with this recipe
      const entries = plan.entries
        .filter((e) => !(e.day === day && e.slot === slot))
        .map(toEntryInput);
      entries.push({ day, slot, recipeId: recipe._id });

      const updated = await updateMealPlan(plan._id, {
        name: plan.name,
        weekStart: toDateInput(plan.weekStart),
        entries,
      });
      setPlans((current) =>
        current.map((p) => (p._id === updated._id ? updated : p)),
      );
      // Swap the form for the confirmation view
      setSaved({
        planName: updated.name, // plan name as saved
        dayName: DAYS.find((d) => d.id === day).name, // day
        slotLabel: SLOTS.find((s) => s.id === slot).label.toLowerCase(), // the meal
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Show the form again so the recipe can go into another day or meal
  // Plan, day and meal keep their last values
  function handleAddAgain() {
    setError(""); // clear any old error
    setSaved(null); // swap the confirmation back to the form
  }

  return (
    <dialog
      ref={dialogRef}
      className="add-to-plan"
      onClose={onClose}
      aria-labelledby="add-to-plan-title"
    >
      <h2 id="add-to-plan-title" className="add-to-plan_title">
        {saved ? `“${recipe.name}” added` : `Add “${recipe.name}” to a plan`}
      </h2>

      {plans === null && !loadError && (
        <p className="add-to-plan_status">Loading your plans…</p>
      )}

      {loadError && (
        <p className="add-to-plan_error" role="alert">
          {loadError}
        </p>
      )}

      {/* New-plan form: when there are no plans, or after "New plan" */}
      {showCreate && (
        <form className="add-to-plan_form" onSubmit={handleCreate}>
          <p className="add-to-plan_status">
            {plans.length === 0
              ? "You don't have a meal plan yet. Create one here, then pick a day and meal."
              : "Create a new plan for this recipe."}
          </p>

          <label htmlFor="new-plan-name">Plan name</label>
          <input
            id="new-plan-name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={100}
            required
            autoFocus
          />

          <label htmlFor="new-plan-week">Week starting</label>
          <input
            id="new-plan-week"
            type="date"
            value={newWeek}
            onChange={(e) => setNewWeek(e.target.value)}
            required
          />

          {error && (
            <p className="add-to-plan_error" role="alert">
              {error}
            </p>
          )}

          <div className="add-to-plan_buttons">
            <button type="submit" disabled={saving}>
              {saving ? "Creating…" : "Create plan"}
            </button>
            {plans.length > 0 && (
              <button type="button" onClick={cancelCreate}>
                Back to my plans
              </button>
            )}
          </div>
        </form>
      )}

      {plan && !saved && !creating && (
        <form className="add-to-plan_form" onSubmit={handleSubmit}>
          <label htmlFor="add-plan">Plan</label>
          <div className="add-to-plan_plan-row">
            <select
              id="add-plan"
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
            >
              {plans.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setCreating(true)}>
              New plan
            </button>
          </div>

          <label htmlFor="add-day">Day</label>
          <select
            id="add-day"
            value={day}
            onChange={(e) => setDay(e.target.value)}
          >
            {DAYS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <label htmlFor="add-slot">Meal</label>
          <select
            id="add-slot"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
          >
            {SLOTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          {existing && existing.recipeId !== recipe._id && (
            <p className="add-to-plan_warning">
              This replaces “{existing.recipeName}”.
            </p>
          )}

          {error && (
            <p className="add-to-plan_error" role="alert">
              {error}
            </p>
          )}

          <div className="add-to-plan_buttons">
            <button type="submit" disabled={saving}>
              {saving ? "Adding…" : "Add to plan"}
            </button>
          </div>
        </form>
      )}

      {/* Confirmation view, shown in place of the form after an add */}
      {saved && (
        <>
          {/* role="status" so screen readers announce the change */}
          <p className="add-to-plan_saved" role="status">
            Added to {saved.dayName} {saved.slotLabel} in “{saved.planName}”.
          </p>
          <div className="add-to-plan_buttons">
            {/* autoFocus: the submit button that had focus is gone, so focus moves here */}
            <button type="button" onClick={handleAddAgain} autoFocus>
              Add to another meal
            </button>
          </div>
        </>
      )}

      <button
        type="button"
        className="add-to-plan_close"
        onClick={() => dialogRef.current.close()}
      >
        {saved ? "Done" : "Cancel"}
      </button>
    </dialog>
  );
}

AddToPlanDialog.propTypes = {
  recipe: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
  }).isRequired,
  initialPlanId: PropTypes.string,
  onClose: PropTypes.func.isRequired,
};

export default AddToPlanDialog;
