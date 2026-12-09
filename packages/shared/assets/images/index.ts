import getStarted1 from "./get-started/get-started-1.jpg";
import getStarted2 from "./get-started/get-started-2.jpg";
import getStarted3 from "./get-started/get-started-3.jpg";
import getStarted4 from "./get-started/get-started-4.jpg";
import getStarted5 from "./get-started/get-started-5.jpg";
import getStarted6 from "./get-started/get-started-6.jpg";

export const images = {
  // "al-elmes": require("./al-elmes-ULHxWq8reao-unsplash.jpg"),
  // "colin-lloyd": require("./colin-lloyd-8H72wMWxj90-unsplash.jpg"),
  // "ian-schneider": require("./ian-schneider-PAykYb-8Er8-unsplash.jpg"),
  // "pietro-de-grandi": require("./pietro-de-grandi-T7K4aEPoGGk-unsplash.jpg"),
  "get-started-1": getStarted1,
  "get-started-2": getStarted2,
  "get-started-3": getStarted3,
  "get-started-4": getStarted4,
  "get-started-5": getStarted5,
  "get-started-6": getStarted6,
};

export type ImageKey = keyof typeof images;
