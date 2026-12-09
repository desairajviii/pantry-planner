import PropTypes from "prop-types";
import "./RecipeCard.css";

// Diet tags worth showing on the card. They're labeled "tagged" because
// Food.com sets them and they aren't verified.
const BADGE_TAGS = ["vegetarian", "vegan"];

// An icon and label for the recipe's course, so recipes can be told apart
// at a glance without reading every name. (From the usability study: a
// participant wanted pictures. The dataset has no photos, so each course
// gets an icon.) The most specific course is checked first.
const COURSES = [
  { tag: "breakfast", label: "Breakfast", icon: "🥞" },
  { tag: "salads", label: "Salad", icon: "🥗" },
  { tag: "desserts", label: "Dessert", icon: "🍰" },
  { tag: "appetizers", label: "Appetizer", icon: "🫒" },
  { tag: "side-dishes", label: "Side dish", icon: "🥦" },
  { tag: "main-dish", label: "Main dish", icon: "🍛" },
];
const OTHER_COURSE = { label: "Recipe", icon: "🍽️" };

// "1 step", "7 steps"
function plural(count, word) {
  return `${count} ${count === 1 ? word : `${word}s`}`;
}

// One recipe. Used by the recipe browser and by pantry search.
// - variant: "card" (default, for grids) or "row" (one recipe per line)
// - onSelect: opens the recipe's detail view (optional)
// - onAddToPlan: shows an "Add to plan" button (optional)
// - missingIngredients: pantry search passes what the user doesn't have (optional)
function RecipeCard({
  recipe,
  variant = "card",
  onSelect,
  onAddToPlan,
  missingIngredients,
}) {
  const tags = recipe.tags ?? [];
  const badges = tags.filter((tag) => BADGE_TAGS.includes(tag));
  const course = COURSES.find((c) => tags.includes(c.tag)) ?? OTHER_COURSE;
  const ingredientCount = recipe.ingredients?.length ?? 0;

  const meta = [
    course.label,
    `${recipe.minutes} min`,
    plural(ingredientCount, "ingredient"),
    recipe.stepCount !== undefined && plural(recipe.stepCount, "step"),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <article className={`recipe-card recipe-card--${variant}`}>
      {/* Decorative: the course is also written in the text next to it */}
      <span className="recipe-card_icon" aria-hidden="true">
        {course.icon}
      </span>

      <div className="recipe-card_body">
        <h3 className="recipe-card_name">
          {onSelect ? (
            <button
              type="button"
              className="recipe-card_name-button"
              onClick={() => onSelect(recipe._id)}
            >
              {recipe.name}
            </button>
          ) : (
            recipe.name
          )}
        </h3>

        <p className="recipe-card_meta">{meta}</p>

        {badges.length > 0 && (
          <ul className="recipe-card_badges">
            {badges.map((tag) => (
              <li key={tag} className="recipe-card_badge">
                Tagged {tag}
              </li>
            ))}
          </ul>
        )}

        {missingIngredients &&
          (missingIngredients.length === 0 ? (
            <p className="recipe-card_missing recipe-card_missing--none">
              You have everything for this recipe.
            </p>
          ) : (
            <p className="recipe-card_missing">
              Missing: {missingIngredients.join(", ")}
            </p>
          ))}
      </div>

      {onAddToPlan && (
        <button
          type="button"
          className="recipe-card_add"
          onClick={() => onAddToPlan(recipe)}
        >
          Add to plan
        </button>
      )}
    </article>
  );
}

RecipeCard.propTypes = {
  recipe: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    minutes: PropTypes.number.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string),
    ingredients: PropTypes.arrayOf(PropTypes.string),
    stepCount: PropTypes.number,
  }).isRequired,
  variant: PropTypes.oneOf(["card", "row"]),
  onSelect: PropTypes.func,
  onAddToPlan: PropTypes.func,
  missingIngredients: PropTypes.arrayOf(PropTypes.string),
};

export default RecipeCard;
