import EllipticalDeck from "./components/elliptical_deck";
import { NAV_CARDS } from "./data/nav_cards";

export function App() {
  return <EllipticalDeck cards={NAV_CARDS} />;
}

export default App;
