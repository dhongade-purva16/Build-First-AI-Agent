import { Type } from "@google/genai";

// provide function information (Cryptocurrency)
const cryptoInfo = {
  name: "Cryptocurrency",
  description:
    "we can give you the current price of bitcoin or any other information related to cryptocurrency like bitcoin & ethereum etc.",
  parameters: Type.OBJECT,
  properties: {
    coin: {
      typ,
      description:
        "it will be the name of cryptocurrency like bitcoin , ethereum etc..",
    },
  },
};
