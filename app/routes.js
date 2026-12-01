import { route } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

import { LANDING_SECTION_PATHS } from "./routes/_index/sections";

export default [
  ...(await flatRoutes()),
  // askmerce.space/compare, /features, /how-it-works, /install:
  // the home page, opened at that section.
  ...LANDING_SECTION_PATHS.map((path) =>
    route(path, "routes/_index/route.jsx", { id: `landing-${path}` }),
  ),
];
