import { redirect } from "react-router";

import { COMPARE_PATH } from "../../components/site/SiteChrome";

// Old comparison page. It was replaced by the keyword search vs AI
// search guide; a permanent redirect keeps old links and search
// rankings pointing to the new page.
export const loader = () => redirect(COMPARE_PATH, 301);
