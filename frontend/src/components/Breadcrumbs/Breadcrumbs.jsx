import PropTypes from "prop-types";
import "./Breadcrumbs.css";

// Where the user is, with a way back one step. Earlier steps are buttons;
// the last one is the current page.
// items: [{ label, onSelect }], where only the last item has no onSelect
function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol className="breadcrumbs_list">
        {items.map((item, index) => (
          <li key={`${index}-${item.label}`} className="breadcrumbs_item">
            {index > 0 && (
              <span className="breadcrumbs_separator" aria-hidden="true">
                ›
              </span>
            )}
            {item.onSelect ? (
              <button
                type="button"
                className="breadcrumbs_link"
                onClick={item.onSelect}
              >
                {item.label}
              </button>
            ) : (
              <span className="breadcrumbs_current" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

Breadcrumbs.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      onSelect: PropTypes.func,
    }),
  ).isRequired,
};

export default Breadcrumbs;
