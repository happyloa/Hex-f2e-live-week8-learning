import { showFlash } from "@/lib/toast";
import { startActions } from "./actions";
import { startCarousels } from "./carousel";
import { startHeader } from "./header";
import { startReveal } from "./reveal";
import { startSearch } from "./search";
import { startCoverTransition } from "./transition";

startHeader();
startSearch();
startActions();
startCarousels();
startReveal();
startCoverTransition();
showFlash();
