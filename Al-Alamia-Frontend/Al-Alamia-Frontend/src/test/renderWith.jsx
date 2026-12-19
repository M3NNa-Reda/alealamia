import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import AuthContext from "../context/AuthContext";

export const guest = { isAuthenticated: false, user: null };
export const asRole = (role) => ({ isAuthenticated: true, user: { roles: [role], fullName: "Test User" } });

function Where() {
  const { pathname, search } = useLocation();
  return <div data-testid="where">{pathname + search}</div>;
}

/** Renders `ui` at `path` inside a router and an auth context, plus a probe that shows the current URL. */
export function renderAt(ui, { path = "/", route = "/", auth = guest } = {}) {
  return render(
    <AuthContext.Provider value={{ logout: () => {}, login: () => {}, ...auth }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={ui} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}
