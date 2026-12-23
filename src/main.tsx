import { createRoot } from "react-dom/client";
import Buyer from "./buyer/Buyer";
import "./index.css";

document.title = "ПРОМТОРГ B2B — кабинет дилера";
document.documentElement.lang = "ru";
createRoot(document.getElementById("root")!).render(<Buyer />);
