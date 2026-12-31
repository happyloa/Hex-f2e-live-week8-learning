import { showFlash } from "@/lib/toast";
import { startActions } from "./actions";
import { startCarousels } from "./carousel";
import { startHeader } from "./header";
import { startMember } from "./header/member";
import { startReveal } from "./reveal";
import { startSearch } from "./search";
import { startCoverTransition } from "./transition";

startHeader();
startMember();
startSearch();
startActions();
startCarousels();
startReveal();
startCoverTransition();
showFlash();
