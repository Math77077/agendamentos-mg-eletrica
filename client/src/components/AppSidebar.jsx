export default function AppSidebar({ children, expanded, onToggle }) {
  return (
    <aside
      className={`admin-sidebar${expanded ? '' : ' admin-sidebar--collapsed'}`}
      aria-label="Navegação principal"
    >
      <button
        className="admin-sidebar__toggle"
        type="button"
        aria-label={expanded ? 'Recolher menu' : 'Expandir menu'}
        aria-expanded={expanded}
        aria-controls="app-sidebar-nav"
        onClick={onToggle}
      >
        <span className="admin-sidebar__menu-line" />
        <span className="admin-sidebar__menu-line" />
        <span className="admin-sidebar__menu-line" />
      </button>
      <nav
        id="app-sidebar-nav"
        className="admin-sidebar__nav"
        aria-label="Navegação principal"
        hidden={!expanded}
      >
        {children}
      </nav>
    </aside>
  );
}
