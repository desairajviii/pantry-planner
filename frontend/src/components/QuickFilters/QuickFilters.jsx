import PropTypes from "prop-types";
import "./QuickFilters.css";

// Shortcuts for the most-used filters, shown right under the search so
// they're easy to find. (From the usability study: a participant couldn't
// find the vegetarian filter in the side panel.) They change the same
// filter state as FilterPanel, so the two always stay in sync.
const QUICK_FILTERS = [
  { id: "vegetarian", label: "Vegetarian", tag: "vegetarian" },
  { id: "vegan", label: "Vegan", tag: "vegan" },
  { id: "under-30", label: "Under 30 min", maxMinutes: 30 },
];

function isOn(filter, selected) {
  return filter.tag
    ? selected.tags.includes(filter.tag)
    : selected.maxMinutes === filter.maxMinutes;
}

function QuickFilters({ selected, onChange }) {
  function toggle(filter) {
    if (filter.tag) {
      const tags = isOn(filter, selected)
        ? selected.tags.filter((t) => t !== filter.tag)
        : [...selected.tags, filter.tag];
      onChange({ ...selected, tags });
    } else {
      onChange({
        ...selected,
        maxMinutes: isOn(filter, selected) ? null : filter.maxMinutes,
      });
    }
  }

  return (
    <div className="quick-filters" role="group" aria-label="Quick filters">
      {QUICK_FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          className="quick-filters_chip"
          aria-pressed={isOn(filter, selected)}
          onClick={() => toggle(filter)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

QuickFilters.propTypes = {
  selected: PropTypes.shape({
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
    maxMinutes: PropTypes.number,
    maxSteps: PropTypes.number,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
};

export default QuickFilters;
